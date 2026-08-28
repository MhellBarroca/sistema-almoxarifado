'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function AlunosPage() {
  const [alunos, setAlunos] = useState([]);
  const [form, setForm] = useState({ nome: '', matricula: '', email: '' });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    setCarregando(true);
    const dados = await api.listarAlunos();
    setAlunos(dados);
    setCarregando(false);
  }

  useEffect(() => { carregar(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    try {
      await api.criarAluno(form);
      setForm({ nome: '', matricula: '', email: '' });
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-medium text-neutral-900">Alunos</h1>
        <p className="mt-1 text-sm text-neutral-500">Cadastro dos alunos que podem retirar equipamentos.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-lg border border-neutral-200 bg-white p-5 sm:grid-cols-4">
        <input
          required
          placeholder="Nome"
          value={form.nome}
          onChange={(e) => setForm({ ...form, nome: e.target.value })}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          required
          placeholder="Matrícula"
          value={form.matricula}
          onChange={(e) => setForm({ ...form, matricula: e.target.value })}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <input
          type="email"
          placeholder="Email (opcional)"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={salvando}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50 sm:col-span-4 sm:w-fit"
        >
          {salvando ? 'Salvando...' : 'Cadastrar aluno'}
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
                <th className="px-4 py-2 font-medium">Matrícula</th>
                <th className="px-4 py-2 font-medium">Email</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 bg-white">
              {alunos.map((aluno) => (
                <tr key={aluno.id}>
                  <td className="px-4 py-2 text-neutral-900">{aluno.nome}</td>
                  <td className="px-4 py-2 text-neutral-500">{aluno.matricula}</td>
                  <td className="px-4 py-2 text-neutral-500">{aluno.email || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
