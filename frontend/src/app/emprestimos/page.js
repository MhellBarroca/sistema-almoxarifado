'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

function formatarData(dataIso) {
  return new Date(dataIso).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function estaAtrasado(emp) {
  return emp.status === 'ativo' && new Date(emp.data_limite_devolucao) < new Date();
}

export default function EmprestimosPage() {
  const [emprestimosAtivos, setEmprestimosAtivos] = useState([]);
  const [alunos, setAlunos] = useState([]);
  const [equipamentosDisponiveis, setEquipamentosDisponiveis] = useState([]);
  const [form, setForm] = useState({ aluno_id: '', equipamento_id: '', data_limite_devolucao: '' });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    setCarregando(true);
    const [ativos, listaAlunos, disponiveis] = await Promise.all([
      api.listarEmprestimosAtivos(),
      api.listarAlunos(),
      api.listarEquipamentosDisponiveis(),
    ]);
    setEmprestimosAtivos(ativos);
    setAlunos(listaAlunos);
    setEquipamentosDisponiveis(disponiveis);
    setCarregando(false);
  }

  useEffect(() => { carregar(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    try {
      await api.criarEmprestimo({
        aluno_id: Number(form.aluno_id),
        equipamento_id: Number(form.equipamento_id),
        data_limite_devolucao: form.data_limite_devolucao,
      });
      setForm({ aluno_id: '', equipamento_id: '', data_limite_devolucao: '' });
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  async function handleDevolucao(id) {
    try {
      await api.registrarDevolucao(id);
      await carregar();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-medium text-neutral-900">Empréstimos</h1>
        <p className="mt-1 text-sm text-neutral-500">Registre a saída e a devolução de equipamentos.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-lg border border-neutral-200 bg-white p-5 sm:grid-cols-4">
        <select
          required
          value={form.aluno_id}
          onChange={(e) => setForm({ ...form, aluno_id: e.target.value })}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="">Selecione o aluno</option>
          {alunos.map((aluno) => (
            <option key={aluno.id} value={aluno.id}>
              {aluno.nome} ({aluno.matricula})
            </option>
          ))}
        </select>

        <select
          required
          value={form.equipamento_id}
          onChange={(e) => setForm({ ...form, equipamento_id: e.target.value })}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="">Selecione o equipamento</option>
          {equipamentosDisponiveis.map((eq) => (
            <option key={eq.id} value={eq.id}>
              {eq.nome} ({eq.numero_patrimonio})
            </option>
          ))}
        </select>

        <input
          required
          type="datetime-local"
          value={form.data_limite_devolucao}
          onChange={(e) => setForm({ ...form, data_limite_devolucao: e.target.value })}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />

        <button
          type="submit"
          disabled={salvando || equipamentosDisponiveis.length === 0}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {salvando ? 'Registrando...' : 'Registrar saída'}
        </button>

        {equipamentosDisponiveis.length === 0 && (
          <p className="text-sm text-neutral-500 sm:col-span-4">
            Não há equipamentos disponíveis no momento.
          </p>
        )}
        {erro && <p className="text-sm text-red-600 sm:col-span-4">{erro}</p>}
      </form>

      {carregando ? (
        <p className="text-sm text-neutral-500">Carregando...</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-neutral-600">
              <tr>
                <th className="px-4 py-2 font-medium">Equipamento</th>
                <th className="px-4 py-2 font-medium">Aluno</th>
                <th className="px-4 py-2 font-medium">Retirada</th>
                <th className="px-4 py-2 font-medium">Prazo limite</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 bg-white">
              {emprestimosAtivos.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-neutral-500">
                    Nenhum empréstimo ativo no momento.
                  </td>
                </tr>
              )}
              {emprestimosAtivos.map((emp) => (
                <tr key={emp.id} className={estaAtrasado(emp) ? 'bg-red-50' : ''}>
                  <td className="px-4 py-2 text-neutral-900">{emp.equipamento_nome}</td>
                  <td className="px-4 py-2 text-neutral-900">{emp.aluno_nome}</td>
                  <td className="px-4 py-2 text-neutral-500">{formatarData(emp.data_retirada)}</td>
                  <td className={`px-4 py-2 ${estaAtrasado(emp) ? 'font-medium text-red-600' : 'text-neutral-500'}`}>
                    {formatarData(emp.data_limite_devolucao)}
                    {estaAtrasado(emp) && ' (atrasado)'}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <button
                      onClick={() => handleDevolucao(emp.id)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Registrar devolução
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
