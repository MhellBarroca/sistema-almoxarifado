'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

function formatarData(dataIso) {
  return new Date(dataIso).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function CardResumo({ titulo, valor, destaque }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-5">
      <p className="text-sm text-neutral-500">{titulo}</p>
      <p className={`mt-1 text-3xl font-medium ${destaque ? 'text-red-600' : 'text-neutral-900'}`}>
        {valor}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const [resumo, setResumo] = useState(null);
  const [atrasados, setAtrasados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  async function carregar() {
    setCarregando(true);
    try {
      const [dadosResumo, dadosAtrasados] = await Promise.all([
        api.buscarResumo(),
        api.listarEmprestimosAtrasados(),
      ]);
      setResumo(dadosResumo);
      setAtrasados(dadosAtrasados);
      setErro(null);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  if (carregando) return <p className="text-neutral-500">Carregando...</p>;

  if (erro) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        Não foi possível carregar o dashboard: {erro}. Verifique se a API está rodando em
        http://localhost:3001.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-medium text-neutral-900">Dashboard</h1>
        <p className="mt-1 text-sm text-neutral-500">Resumo geral da operação do almoxarifado.</p>
      </div>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <CardResumo titulo="Equipamentos" valor={resumo.equipamentos.total} />
        <CardResumo titulo="Disponíveis" valor={resumo.equipamentos.disponiveis} />
        <CardResumo titulo="Emprestados" valor={resumo.equipamentos.emprestados} />
        <CardResumo titulo="Em manutenção" valor={resumo.equipamentos.em_manutencao} />
        <CardResumo titulo="Em atraso" valor={resumo.emprestimos.atrasados} destaque />
      </section>

      <section>
        <h2 className="mb-3 text-base font-medium text-neutral-900">Empréstimos em atraso</h2>
        {atrasados.length === 0 ? (
          <p className="rounded-md border border-neutral-200 bg-white p-4 text-sm text-neutral-500">
            Nenhum empréstimo em atraso no momento.
          </p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-red-200">
            <table className="w-full text-sm">
              <thead className="bg-red-50 text-left text-red-700">
                <tr>
                  <th className="px-4 py-2 font-medium">Equipamento</th>
                  <th className="px-4 py-2 font-medium">Aluno</th>
                  <th className="px-4 py-2 font-medium">Retirada</th>
                  <th className="px-4 py-2 font-medium">Prazo limite</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-100 bg-white">
                {atrasados.map((emp) => (
                  <tr key={emp.id}>
                    <td className="px-4 py-2 text-neutral-900">{emp.equipamento_nome}</td>
                    <td className="px-4 py-2 text-neutral-900">{emp.aluno_nome}</td>
                    <td className="px-4 py-2 text-neutral-500">{formatarData(emp.data_retirada)}</td>
                    <td className="px-4 py-2 font-medium text-red-600">
                      {formatarData(emp.data_limite_devolucao)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
