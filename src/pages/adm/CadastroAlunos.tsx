import React, { useEffect, useState } from 'react';
import { AlertTriangle, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { listarAlunos, removerAluno, salvarAluno } from '../../lib/api';
import { Aluno, AlunoStatus } from '../../types/database';

const emptyForm = {
  nome: '',
  cpf: '',
  telefone: '',
  observacoes_medicas: '',
  status: 'ativo' as AlunoStatus,
};

export function CadastroAlunos() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [busca, setBusca] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  async function load() {
    setAlunos(await listarAlunos());
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setEditingId(undefined);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(a: Aluno) {
    setEditingId(a.id);
    setForm({
      nome: a.nome,
      cpf: a.cpf ?? '',
      telefone: a.telefone ?? '',
      observacoes_medicas: a.observacoes_medicas ?? '',
      status: a.status,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await salvarAluno(
        {
          nome: form.nome.trim(),
          cpf: form.cpf.trim() || null,
          telefone: form.telefone.trim() || null,
          observacoes_medicas: form.observacoes_medicas.trim() || null,
          status: form.status,
        },
        editingId
      );
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Deseja realmente remover este aluno?')) return;
    await removerAluno(id);
    await load();
  }

  const filtrados = alunos.filter((a) =>
    a.nome.toLowerCase().includes(busca.toLowerCase()) ||
    (a.cpf ?? '').includes(busca)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Cadastro de Alunos</h1>
          <p className="text-sm text-zinc-400">
            Gerencie alunos e destaque restrições médicas para alerta automático no tablet.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="w-4 h-4" />
          Novo Aluno
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome ou CPF..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-card border border-brand-border text-white placeholder-zinc-500 focus:outline-none focus:border-brand-orange"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-surface text-zinc-400 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Telefone / CPF</th>
                <th className="px-4 py-3">Observações Médicas</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filtrados.map((a) => (
                <tr key={a.id} className="hover:bg-brand-elevated/40">
                  <td className="px-4 py-3 font-semibold text-white">{a.nome}</td>
                  <td className="px-4 py-3 text-zinc-300">
                    <div>{a.telefone || '—'}</div>
                    <div className="text-xs text-zinc-500">{a.cpf || ''}</div>
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    {a.observacoes_medicas ? (
                      <div className="inline-flex items-start gap-1.5 text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1 text-xs">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{a.observacoes_medicas}</span>
                      </div>
                    ) : (
                      <span className="text-zinc-500 text-xs">Nenhuma restrição</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      color={
                        a.status === 'ativo'
                          ? 'green'
                          : a.status === 'inadimplente'
                          ? 'amber'
                          : 'red'
                      }
                    >
                      {a.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(a)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(a.id)}>
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">
                    Nenhum aluno encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Aluno' : 'Novo Aluno'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Nome Completo *
            </label>
            <input
              required
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                CPF
              </label>
              <input
                value={form.cpf}
                onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                placeholder="000.000.000-00"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Telefone
              </label>
              <input
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                placeholder="(11) 99999-9999"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as AlunoStatus })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            >
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
              <option value="inadimplente">Inadimplente</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1.5">
              Observações Médicas / Restrições (Gera alerta para o treinador)
            </label>
            <textarea
              rows={3}
              value={form.observacoes_medicas}
              onChange={(e) => setForm({ ...form, observacoes_medicas: e.target.value })}
              placeholder="Ex: Hérnia de disco lombar, condromalácia..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-amber-500/40 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar Aluno'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
