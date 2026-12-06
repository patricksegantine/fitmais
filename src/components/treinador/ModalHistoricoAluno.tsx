import { useEffect, useState } from 'react';
import { Bike, Calendar, Dumbbell, Sparkles } from 'lucide-react';
import { listarHistoricoAluno, listarHistoricoBikeAluno } from '../../lib/api';
import { BikeReserva, SessaoTreino } from '../../types/database';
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
  const [tab, setTab] = useState<'musculacao' | 'bike'>('musculacao');
  const [historico, setHistorico] = useState<SessaoTreino[]>([]);
  const [historicoBike, setHistoricoBike] = useState<BikeReserva[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;
    setTab('musculacao');
    setLoading(true);
    Promise.all([
      listarHistoricoAluno(alunoId, limit),
      listarHistoricoBikeAluno(alunoId, limit),
    ])
      .then(([musc, bike]) => {
        setHistorico(musc);
        setHistoricoBike(bike);
      })
      .finally(() => setLoading(false));
  }, [open, alunoId, limit]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Histórico de ${alunoNome}`}
      subtitle={
        limit
          ? `Últimas ${limit} sessões por modalidade`
          : 'Histórico completo separado por modalidade'
      }
      maxWidth="xl"
    >
      <div className="space-y-4">
        {/* Abas separando Musculação e Aulas de Bike */}
        <div className="flex gap-2 border-b border-brand-border pb-3">
          <button
            type="button"
            onClick={() => setTab('musculacao')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border flex items-center gap-2 transition-colors ${
              tab === 'musculacao'
                ? 'bg-brand-orange text-white border-brand-orange'
                : 'bg-brand-surface text-zinc-300 border-brand-border hover:border-zinc-500'
            }`}
          >
            <Dumbbell className="w-4 h-4" />
            Musculação ({historico.length})
          </button>

          <button
            type="button"
            onClick={() => setTab('bike')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border flex items-center gap-2 transition-colors ${
              tab === 'bike'
                ? 'bg-brand-orange text-white border-brand-orange'
                : 'bg-brand-surface text-zinc-300 border-brand-border hover:border-zinc-500'
            }`}
          >
            <Bike className="w-4 h-4" />
            Aulas de Bike ({historicoBike.length})
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-zinc-400 py-6 text-center">Carregando histórico...</p>
        ) : tab === 'musculacao' ? (
          historico.length === 0 ? (
            <p className="text-sm text-zinc-400 py-6 text-center">
              Nenhuma sessão de musculação finalizada registrada para este aluno ainda.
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
          )
        ) : historicoBike.length === 0 ? (
          <p className="text-sm text-zinc-400 py-6 text-center">
            Nenhuma participação em aula de bike registrada para este aluno ainda.
          </p>
        ) : (
          <div className="space-y-3">
            {historicoBike.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-orange/20 text-brand-orange flex items-center justify-center shrink-0">
                    <Bike className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="text-sm font-semibold text-white">
                        {new Date(b.created_at).toLocaleDateString('pt-BR')}
                      </span>
                      <span className="text-xs text-zinc-400">
                        às{' '}
                        {new Date(b.created_at).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {b.sessao_treino_id
                        ? 'Vinculada ao check-in de musculação'
                        : 'Participação avulsa na aula de bike'}
                    </p>
                  </div>
                </div>

                <Badge color={b.status === 'ativo' ? 'orange' : 'green'}>
                  {b.status === 'ativo' ? 'Em aula' : 'Concluída'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
