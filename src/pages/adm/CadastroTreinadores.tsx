import React, { useEffect, useState } from 'react';
import { Plus, Power, UserCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import {
  criarPerfilDemo,
  listarPerfis,
  toggleAtivoPerfil,
  toggleTurnoTreinador,
  useDemoMode,
} from '../../lib/api';
import { Perfil } from '../../types/database';

export function CadastroTreinadores() {
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [nome, setNome] = useState('');
  const [error, setError] = useState<string | null>(null);
  const isDemo = useDemoMode();

  async function load() {
    const list = await listarPerfis();
    setPerfis(list.filter((p) => p.role === 'treinador'));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleToggleTurno(p: Perfil) {
    await toggleTurnoTreinador(p.id, !p.em_turno);
    await load();
  }

  async function handleToggleAtivo(p: Perfil) {
    await toggleAtivoPerfil(p.id, !p.ativo);
    await load();
  }

  async function handleAddDemo(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await criarPerfilDemo(nome.trim(), 'treinador');
      setNome('');
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar treinador');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Treinadores</h1>
          <p className="text-sm text-zinc-400">
            Controle quem está em turno no salão para receber alunos no check-in.
          </p>
        </div>

        {isDemo && (
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Adicionar Treinador (Demo)
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {perfis.map((p) => (
          <Card
            key={p.id}
            highlight={p.em_turno && p.ativo ? 'orange' : 'none'}
            className="p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-indigo/60 text-indigo-200 flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white">{p.nome}</h3>
                  <p className="text-xs text-zinc-400">Treinador</p>
                </div>
              </div>
              <Badge color={p.em_turno ? 'green' : 'neutral'}>
                {p.em_turno ? 'Em Turno' : 'Fora de Turno'}
              </Badge>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-brand-border">
              <Button
                variant={p.em_turno ? 'secondary' : 'primary'}
                size="sm"
                className="flex-1"
                onClick={() => handleToggleTurno(p)}
              >
                <Power className="w-3.5 h-3.5" />
                {p.em_turno ? 'Encerrar Turno' : 'Iniciar Turno'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleToggleAtivo(p)}
              >
                {p.ativo ? 'Desativar' : 'Reativar'}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Novo Treinador (Demo)"
        maxWidth="md"
      >
        <form onSubmit={handleAddDemo} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Nome do Treinador
            </label>
            <input
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Juliana Martins"
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <div className="flex justify-end gap-2">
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
