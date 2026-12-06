import React, { useEffect, useState } from 'react';
import { Dumbbell, Pencil, Plus, Search } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { listarEquipamentos, salvarEquipamento } from '../../lib/api';
import { Equipamento } from '../../types/database';

const GRUPOS = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Bíceps', 'Tríceps', 'Abdômen', 'Cardio'];

const emptyForm = {
  nome: '',
  codigo_aparelho: '',
  grupo_muscular: 'Peito',
  ativo: true,
};

export function CadastroEquipamentos() {
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [busca, setBusca] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [form, setForm] = useState(emptyForm);

  async function load() {
    setEquipamentos(await listarEquipamentos());
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setEditingId(undefined);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(eq: Equipamento) {
    setEditingId(eq.id);
    setForm({
      nome: eq.nome,
      codigo_aparelho: eq.codigo_aparelho ?? '',
      grupo_muscular: eq.grupo_muscular,
      ativo: eq.ativo,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await salvarEquipamento(
      {
        nome: form.nome.trim(),
        codigo_aparelho: form.codigo_aparelho.trim() || null,
        grupo_muscular: form.grupo_muscular,
        ativo: form.ativo,
      },
      editingId
    );
    setModalOpen(false);
    await load();
  }

  const filtrados = equipamentos.filter(
    (e) =>
      e.nome.toLowerCase().includes(busca.toLowerCase()) ||
      e.grupo_muscular.toLowerCase().includes(busca.toLowerCase()) ||
      (e.codigo_aparelho ?? '').toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Catálogo de Equipamentos</h1>
          <p className="text-sm text-zinc-400">
            Aparelhos e exercícios disponíveis para fichas e treinos customizados.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="w-4 h-4" />
          Novo Equipamento
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome, código ou grupo muscular..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-card border border-brand-border text-white placeholder-zinc-500 focus:outline-none focus:border-brand-orange"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtrados.map((eq) => (
          <Card key={eq.id} className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-white truncate">{eq.nome}</p>
                <div className="flex items-center gap-2 mt-1">
                  {eq.codigo_aparelho && (
                    <span className="text-xs font-mono text-zinc-400">
                      {eq.codigo_aparelho}
                    </span>
                  )}
                  <Badge color="indigo">{eq.grupo_muscular}</Badge>
                  {!eq.ativo && <Badge color="red">Inativo</Badge>}
                </div>
              </div>
            </div>

            <Button size="sm" variant="ghost" onClick={() => openEdit(eq)}>
              <Pencil className="w-4 h-4" />
            </Button>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Equipamento' : 'Novo Equipamento'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Nome do Aparelho / Exercício *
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
                Código do Aparelho
              </label>
              <input
                value={form.codigo_aparelho}
                onChange={(e) => setForm({ ...form, codigo_aparelho: e.target.value })}
                placeholder="Ex: EQ-11"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Grupo Muscular
              </label>
              <select
                value={form.grupo_muscular}
                onChange={(e) => setForm({ ...form, grupo_muscular: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              >
                {GRUPOS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.ativo}
              onChange={(e) => setForm({ ...form, ativo: e.target.checked })}
              className="rounded border-brand-border bg-brand-surface text-brand-orange focus:ring-brand-orange"
            />
            Equipamento disponível para uso
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
