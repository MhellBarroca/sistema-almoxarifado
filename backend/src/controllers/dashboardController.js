const pool = require('../db/pool');

// GET /api/dashboard/resumo
async function resumo(req, res) {
  const [[contagemEquipamentos]] = await pool.query(`
    SELECT
      COUNT(*) AS total,
      SUM(status = 'disponivel') AS disponiveis,
      SUM(status = 'emprestado') AS emprestados,
      SUM(status = 'manutencao') AS em_manutencao
    FROM equipamentos
  `);

  const [[contagemEmprestimos]] = await pool.query(`
    SELECT
      SUM(status = 'ativo') AS ativos,
      SUM(status = 'ativo' AND data_limite_devolucao < NOW()) AS atrasados
    FROM emprestimos
  `);

  res.json({
    equipamentos: {
      total: Number(contagemEquipamentos.total),
      disponiveis: Number(contagemEquipamentos.disponiveis),
      emprestados: Number(contagemEquipamentos.emprestados),
      em_manutencao: Number(contagemEquipamentos.em_manutencao),
    },
    emprestimos: {
      ativos: Number(contagemEmprestimos.ativos) || 0,
      atrasados: Number(contagemEmprestimos.atrasados) || 0,
    },
  });
}

module.exports = { resumo };