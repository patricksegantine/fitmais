import { useEffect, useState } from 'react';
import { Calendar, Sparkles } from 'lucide-react';
import { listarHistoricoAluno } from '../../lib/api';
import { SessaoTreino } from '../../types/database';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';

interface Props {
  open: boolean;
  onClose: () => void;
  alunoId: string;
  alunoNome: string;
  limit?: number;
}

export function ModalHistoricoAluno({ open, onClose, alunoId, alunoNome, limit }: Props) {
  const [historico, setHistorico] = useState<SessaoTreino[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    listarHistoricoAluno(alunoId, limit)
      .then(setHistorico)
      .finally(() => setLoading(false));
  }, [open, alunoId, limit]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Histórico de ${alunoNome}`}
      subtitle={
        limit
          ? `Últimas ${limit} sessões finalizadas`
          : `Histórico completo (${historico.length} sessões finalizadas)`
      }
      maxWidth="xl"
    >
      {loading ? (
        <p className="text-sm text-zinc-400 py-6 text-center">Carregando histórico...</p>
      ) : historico.length === 0 ? (
        <p className="text-sm text-zinc-400 py-6 text-center">
          Nenhuma sessão finalizada registrada para este aluno ainda.
        </p>
      ) : (
        <div className="space-y-3">
          {historico.map((s) => (
            <div
              key={s.id}
              className="p-4 rounded-xl bg-brand-surface border border-brand-border space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-zinc-400" />
                  <span className="text-sm font-semibold text-white">
                    {new Date(s.inicio_em).toLocaleDateString('pt-BR')}
                  </span>
                  <span className="text-xs text-zinc-400">
                    • Treinador: {s.treinador?.nome ?? '—'}
                  </span>
                </div>

                {s.is_customizado ? (
                  <Badge color="indigo">
                    <Sparkles className="w-3 h-3" />
                    Customizado
                  </Badge>
                ) : (
                  <Badge color="orange">
                    {s.divisao ? `Treino ${s.divisao.letra}` : 'Padrão'}
                  </Badge>
                )}
              </div>

              {s.is_customizado && s.motivo_customizacao && (
                <p className="text-xs text-indigo-300">
                  Motivo: {s.motivo_customizacao}
                </p>
              )}

              {s.itens && s.itens.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {s.itens.map((i) => (
                    <span
                      key={i.id}
                      className="text-xs px-2.5 py-1 rounded-lg bg-brand-card border border-brand-border text-zinc-300"
                    >
                      {i.equipamento?.nome ?? 'Exercício'}: {i.carga_utilizada_kg}kg
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
