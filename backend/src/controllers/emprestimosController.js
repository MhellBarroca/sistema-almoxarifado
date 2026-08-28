const pool = require('../db/pool');

// Query base reaproveitada em várias funções: já traz o nome do aluno
// e do equipamento juntos (JOIN), pra não precisar de consultas separadas.
const QUERY_BASE = `
  SELECT
    e.id, e.data_retirada, e.data_limite_devolucao, e.data_devolucao, e.status, e.observacao,
    a.id   AS aluno_id, a.nome AS aluno_nome, a.matricula AS aluno_matricula,
    eq.id  AS equipamento_id, eq.nome AS equipamento_nome, eq.numero_patrimonio
  FROM emprestimos e
  JOIN alunos a        ON a.id  = e.aluno_id
  JOIN equipamentos eq ON eq.id = e.equipamento_id
`;

// GET /api/emprestimos - histórico completo
async function listar(req, res) {
  const [rows] = await pool.query(`${QUERY_BASE} ORDER BY e.data_retirada DESC`);
  res.json(rows);
}

// GET /api/emprestimos/ativos - só os que ainda não foram devolvidos
async function listarAtivos(req, res) {
  const [rows] = await pool.query(
    `${QUERY_BASE} WHERE e.status = 'ativo' ORDER BY e.data_limite_devolucao ASC`
  );
  res.json(rows);
}

// GET /api/emprestimos/atrasados - ativos com prazo já vencido
async function listarAtrasados(req, res) {
  const [rows] = await pool.query(
    `${QUERY_BASE}
     WHERE e.status = 'ativo' AND e.data_limite_devolucao < NOW()
     ORDER BY e.data_limite_devolucao ASC`
  );
  res.json(rows);
}

// GET /api/emprestimos/:id
async function buscarPorId(req, res) {
  const [rows] = await pool.query(`${QUERY_BASE} WHERE e.id = ?`, [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ erro: 'Empréstimo não encontrado.' });
  }
  res.json(rows[0]);
}

// POST /api/emprestimos - contém as regras críticas de negócio
async function criar(req, res) {
  const { aluno_id, equipamento_id, data_limite_devolucao } = req.body;

  if (!aluno_id || !equipamento_id || !data_limite_devolucao) {
    return res.status(400).json({
      erro: 'Os campos "aluno_id", "equipamento_id" e "data_limite_devolucao" são obrigatórios.',
    });
  }

  // Regra: a data limite de devolução não pode estar no passado
  if (new Date(data_limite_devolucao) <= new Date()) {
    return res.status(400).json({
      erro: 'A data limite de devolução precisa ser no futuro.',
    });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // FOR UPDATE trava essa linha do equipamento até a transação terminar,
    // evitando que duas requisições simultâneas passem pela checagem juntas.
    const [equipamentos] = await connection.query(
      'SELECT id, status FROM equipamentos WHERE id = ? FOR UPDATE',
      [equipamento_id]
    );

    if (equipamentos.length === 0) {
      await connection.rollback();
      return res.status(404).json({ erro: 'Equipamento não encontrado.' });
    }

    if (equipamentos[0].status !== 'disponivel') {
      await connection.rollback();
      return res.status(409).json({
        erro: `Este equipamento não está disponível para empréstimo (status atual: "${equipamentos[0].status}").`,
      });
    }

    const [alunos] = await connection.query('SELECT id FROM alunos WHERE id = ?', [aluno_id]);
    if (alunos.length === 0) {
      await connection.rollback();
      return res.status(404).json({ erro: 'Aluno não encontrado.' });
    }

    // Regra: um aluno não pode ter mais de um empréstimo ativo ao mesmo tempo
    // (isso também cobre "aluno com item atrasado não pode pegar outro",
    // já que um empréstimo atrasado continua com status = 'ativo').
    const [emprestimosAtivosDoAluno] = await connection.query(
      "SELECT id FROM emprestimos WHERE aluno_id = ? AND status = 'ativo' FOR UPDATE",
      [aluno_id]
    );
    if (emprestimosAtivosDoAluno.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        erro: 'Este aluno já possui um empréstimo ativo e precisa devolvê-lo antes de pegar outro item.',
      });
    }

    const [result] = await connection.query(
      `INSERT INTO emprestimos (aluno_id, equipamento_id, data_retirada, data_limite_devolucao, status)
       VALUES (?, ?, NOW(), ?, 'ativo')`,
      [aluno_id, equipamento_id, data_limite_devolucao]
    );

    await connection.query(
      "UPDATE equipamentos SET status = 'emprestado' WHERE id = ?",
      [equipamento_id]
    );

    await connection.commit();

    const [rows] = await pool.query(`${QUERY_BASE} WHERE e.id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

// PUT /api/emprestimos/:id/devolucao
// Body opcional: { "com_defeito": true, "observacao": "texto" }
async function registrarDevolucao(req, res) {
  const { id } = req.params;
  const { com_defeito, observacao } = req.body || {};

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [emprestimos] = await connection.query(
      'SELECT id, equipamento_id, status FROM emprestimos WHERE id = ? FOR UPDATE',
      [id]
    );

    if (emprestimos.length === 0) {
      await connection.rollback();
      return res.status(404).json({ erro: 'Empréstimo não encontrado.' });
    }
    if (emprestimos[0].status === 'devolvido') {
      await connection.rollback();
      return res.status(409).json({ erro: 'Este empréstimo já foi devolvido anteriormente.' });
    }

    // Nunca fazemos DELETE aqui - só atualizamos, preservando o histórico.
    await connection.query(
      "UPDATE emprestimos SET data_devolucao = NOW(), status = 'devolvido', observacao = ? WHERE id = ?",
      [observacao || null, id]
    );

    // Se voltou com defeito, vai para manutenção em vez de ficar disponível.
    const novoStatusEquipamento = com_defeito ? 'manutencao' : 'disponivel';
    await connection.query(
      'UPDATE equipamentos SET status = ? WHERE id = ?',
      [novoStatusEquipamento, emprestimos[0].equipamento_id]
    );

    await connection.commit();

    const [rows] = await pool.query(`${QUERY_BASE} WHERE e.id = ?`, [id]);
    res.json(rows[0]);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = { listar, listarAtivos, listarAtrasados, buscarPorId, criar, registrarDevolucao };