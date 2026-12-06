import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { duplicarFichaDeAluno } from '../../lib/api';
import { Aluno } from '../../types/database';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface Props {
  open: boolean;
  onClose: () => void;
  alunos: Aluno[];
  destinoAlunoId: string;
  onSuccess: () => void;
}

export function MontadorFichaModal({
  open,
  onClose,
  alunos,
  destinoAlunoId,
  onSuccess,
}: Props) {
  const [origemId, setOrigemId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const candidatos = alunos.filter((a) => a.id !== destinoAlunoId);

  async function handleDuplicate(e: React.FormEvent) {
    e.preventDefault();
    if (!origemId) return;
    setError(null);
    setLoading(true);
    try {
      await duplicarFichaDeAluno(origemId, destinoAlunoId);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao duplicar ficha');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Duplicar Ficha de Outro Aluno"
      subtitle="Copia todas as divisões e exercícios da ficha ativa do aluno selecionado."
      maxWidth="md"
    >
      <form onSubmit={handleDuplicate} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Aluno de Origem (Modelo)
          </label>
          <select
            required
            value={origemId}
            onChange={(e) => setOrigemId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
          >
            <option value="">Selecione...</option>
            {candidatos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nome}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading || !origemId}>
            <Copy className="w-4 h-4" />
            {loading ? 'Duplicando...' : 'Duplicar Ficha'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
