const pool = require('../db/pool');

// GET /api/alunos - lista todos os alunos
async function listar(req, res) {
  const [rows] = await pool.query('SELECT * FROM alunos ORDER BY nome');
  res.json(rows);
}

// GET /api/alunos/:id - busca um aluno específico
async function buscarPorId(req, res) {
  const [rows] = await pool.query('SELECT * FROM alunos WHERE id = ?', [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ erro: 'Aluno não encontrado.' });
  }
  res.json(rows[0]);
}

// POST /api/alunos - cadastra um novo aluno
async function criar(req, res) {
  const { nome, matricula, email } = req.body;

  if (!nome || !matricula) {
    return res.status(400).json({ erro: 'Os campos "nome" e "matricula" são obrigatórios.' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO alunos (nome, matricula, email) VALUES (?, ?, ?)',
      [nome, matricula, email || null]
    );
    const [rows] = await pool.query('SELECT * FROM alunos WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um aluno cadastrado com essa matrícula.' });
    }
    throw err;
  }
}

// PUT /api/alunos/:id - atualiza dados de um aluno
async function atualizar(req, res) {
  const { nome, matricula, email } = req.body;
  const { id } = req.params;

  const [existe] = await pool.query('SELECT id FROM alunos WHERE id = ?', [id]);
  if (existe.length === 0) {
    return res.status(404).json({ erro: 'Aluno não encontrado.' });
  }

  await pool.query(
    'UPDATE alunos SET nome = ?, matricula = ?, email = ? WHERE id = ?',
    [nome, matricula, email || null, id]
  );
  const [rows] = await pool.query('SELECT * FROM alunos WHERE id = ?', [id]);
  res.json(rows[0]);
}

// DELETE /api/alunos/:id - remove um aluno (se não tiver empréstimo ativo)
async function remover(req, res) {
  const { id } = req.params;

  const [emprestimosAtivos] = await pool.query(
    "SELECT id FROM emprestimos WHERE aluno_id = ? AND status = 'ativo'",
    [id]
  );
  if (emprestimosAtivos.length > 0) {
    return res.status(409).json({
      erro: 'Este aluno possui empréstimo(s) ativo(s) e não pode ser removido.',
    });
  }

  const [result] = await pool.query('DELETE FROM alunos WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ erro: 'Aluno não encontrado.' });
  }
  res.status(204).send();
}

module.exports = { listar, buscarPorId, criar, atualizar, remover };