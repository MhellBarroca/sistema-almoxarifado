'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

const STATUS_LABEL = {
  disponivel: { texto: 'Disponível', classe: 'bg-green-100 text-green-700' },
  emprestado: { texto: 'Emprestado', classe: 'bg-amber-100 text-amber-700' },
  manutencao: { texto: 'Manutenção', classe: 'bg-neutral-200 text-neutral-700' },
};

function Badge({ status }) {
  const info = STATUS_LABEL[status] || { texto: status, classe: 'bg-neutral-100 text-neutral-700' };
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${info.classe}`}>
      {info.texto}
    </span>
  );
}

export default function EquipamentosPage() {
  const [equipamentos, setEquipamentos] = useState([]);
  const [form, setForm] = useState({ nome: '', numero_patrimonio: '', tipo: '' });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    setCarregando(true);
    const dados = await api.listarEquipamentos();
    setEquipamentos(dados);
    setCarregando(false);
  }

  useEffect(() => { carregar(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    try {
      await api.criarEquipamento(form);
      setForm({ nome: '', numero_patrimonio: '', tipo: '' });
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  async function alternarManutencao(equipamento) {
    const novoStatus = equipamento.status === 'manutencao' ? 'disponivel' : 'manutencao';
    try {
      await api.alterarStatusEquipamento(equipamento.id, novoStatus);
      await carregar();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-medium text-neutral-900">Equipamentos</h1>
        <p className="mt-1 text-sm text-neutral-500">Catálogo de notebooks, multímetros e kits de robótica.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-lg border border-neutral-200 bg-white p-5 sm:grid-cols-4">
        <input
          required
          placeholder="Nome do equipamento"
          value={form.nome}
          onChange={(e) => setForm({ ...form, nome: e.target.value })}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          required
          placeholder="Número de patrimônio"
          value={form.numero_patrimonio}
          onChange={(e) => setForm({ ...form, numero_patrimonio: e.target.value })}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <input
          placeholder="Tipo (ex: notebook)"
          value={form.tipo}
          onChange={(e) => setForm({ ...form, tipo: e.target.value })}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={salvando}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50 sm:col-span-4 sm:w-fit"
        >
          {salvando ? 'Salvando...' : 'Cadastrar equipamento'}
        </button>
        {erro && <p className="text-sm text-red-600 sm:col-span-4">{erro}</p>}
      </form>

      {carregando ? (
        <p className="text-sm text-neutral-500">Carregando...</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-neutral-600">
              <tr>
                <th className="px-4 py-2 font-medium">Nome</th>
                <th className="px-4 py-2 font-medium">Patrimônio</th>
                <th className="px-4 py-2 font-medium">Tipo</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 bg-white">
              {equipamentos.map((eq) => (
                <tr key={eq.id}>
                  <td className="px-4 py-2 text-neutral-900">{eq.nome}</td>
                  <td className="px-4 py-2 text-neutral-500">{eq.numero_patrimonio}</td>
                  <td className="px-4 py-2 text-neutral-500">{eq.tipo || '-'}</td>
                  <td className="px-4 py-2"><Badge status={eq.status} /></td>
                  <td className="px-4 py-2 text-right">
                    {eq.status !== 'emprestado' && (
                      <button
                        onClick={() => alternarManutencao(eq)}
                        className="text-xs text-neutral-600 hover:underline"
                      >
                        {eq.status === 'manutencao' ? 'Marcar disponível' : 'Enviar p/ manutenção'}
                      </button>
                    )}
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
