const pool = require('../db/pool');

const STATUS_VALIDOS = ['disponivel', 'emprestado', 'manutencao'];

// GET /api/equipamentos - lista todos, qualquer status
async function listar(req, res) {
  const [rows] = await pool.query('SELECT * FROM equipamentos ORDER BY nome');
  res.json(rows);
}

// GET /api/equipamentos/disponiveis - só os que estão livres agora
async function listarDisponiveis(req, res) {
  const [rows] = await pool.query(
    "SELECT * FROM equipamentos WHERE status = 'disponivel' ORDER BY nome"
  );
  res.json(rows);
}

// GET /api/equipamentos/:id
async function buscarPorId(req, res) {
  const [rows] = await pool.query('SELECT * FROM equipamentos WHERE id = ?', [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ erro: 'Equipamento não encontrado.' });
  }
  res.json(rows[0]);
}

// POST /api/equipamentos - cadastra novo (nasce disponível)
async function criar(req, res) {
  const { nome, numero_patrimonio, tipo } = req.body;

  if (!nome || !numero_patrimonio) {
    return res.status(400).json({ erro: 'Os campos "nome" e "numero_patrimonio" são obrigatórios.' });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO equipamentos (nome, numero_patrimonio, tipo, status) VALUES (?, ?, ?, 'disponivel')",
      [nome, numero_patrimonio, tipo || null]
    );
    const [rows] = await pool.query('SELECT * FROM equipamentos WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um equipamento com esse número de patrimônio.' });
    }
    throw err;
  }
}

// PUT /api/equipamentos/:id
async function atualizar(req, res) {
  const { nome, numero_patrimonio, tipo } = req.body;
  const { id } = req.params;

  const [existe] = await pool.query('SELECT id FROM equipamentos WHERE id = ?', [id]);
  if (existe.length === 0) {
    return res.status(404).json({ erro: 'Equipamento não encontrado.' });
  }

  await pool.query(
    'UPDATE equipamentos SET nome = ?, numero_patrimonio = ?, tipo = ? WHERE id = ?',
    [nome, numero_patrimonio, tipo || null, id]
  );
  const [rows] = await pool.query('SELECT * FROM equipamentos WHERE id = ?', [id]);
  res.json(rows[0]);
}

// PATCH /api/equipamentos/:id/status - manda pra manutenção ou volta
async function alterarStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({
      erro: `Status inválido. Use um de: ${STATUS_VALIDOS.join(', ')}.`,
    });
  }
  if (status === 'emprestado') {
    return res.status(400).json({
      erro: 'O status "emprestado" só pode ser definido através do fluxo de empréstimo.',
    });
  }

  const [existe] = await pool.query('SELECT id FROM equipamentos WHERE id = ?', [id]);
  if (existe.length === 0) {
    return res.status(404).json({ erro: 'Equipamento não encontrado.' });
  }

  await pool.query('UPDATE equipamentos SET status = ? WHERE id = ?', [status, id]);
  const [rows] = await pool.query('SELECT * FROM equipamentos WHERE id = ?', [id]);
  res.json(rows[0]);
}

// DELETE /api/equipamentos/:id
async function remover(req, res) {
  const { id } = req.params;
  const [result] = await pool.query('DELETE FROM equipamentos WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ erro: 'Equipamento não encontrado.' });
  }
  res.status(204).send();
}

module.exports = { listar, listarDisponiveis, buscarPorId, criar, atualizar, alterarStatus, remover };