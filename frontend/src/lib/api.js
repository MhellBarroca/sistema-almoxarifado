const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.erro || 'Erro inesperado ao comunicar com a API.');
  }
  return data;
}

export const api = {
  listarAlunos: () => request('/alunos'),
  criarAluno: (dados) => request('/alunos', { method: 'POST', body: JSON.stringify(dados) }),

  listarEquipamentos: () => request('/equipamentos'),
  listarEquipamentosDisponiveis: () => request('/equipamentos/disponiveis'),
  criarEquipamento: (dados) => request('/equipamentos', { method: 'POST', body: JSON.stringify(dados) }),
  alterarStatusEquipamento: (id, status) =>
    request(`/equipamentos/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  listarEmprestimosAtivos: () => request('/emprestimos/ativos'),
  listarEmprestimosAtrasados: () => request('/emprestimos/atrasados'),
  criarEmprestimo: (dados) => request('/emprestimos', { method: 'POST', body: JSON.stringify(dados) }),
  registrarDevolucao: (id, dados) =>
    request(`/emprestimos/${id}/devolucao`, { method: 'PUT', body: JSON.stringify(dados || {}) }),

  buscarResumo: () => request('/dashboard/resumo'),
};
