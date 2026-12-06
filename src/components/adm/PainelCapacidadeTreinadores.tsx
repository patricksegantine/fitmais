import { AlertTriangle, UserPlus, Users } from 'lucide-react';
import { TreinadorCapacidade } from '../../types/database';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface Props {
  treinadores: TreinadorCapacidade[];
  onCheckinClick: (treinadorId: string) => void;
}

export function PainelCapacidadeTreinadores({ treinadores, onCheckinClick }: Props) {
  if (treinadores.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Users className="w-10 h-10 text-zinc-500 mx-auto mb-3" />
        <p className="text-zinc-300 font-semibold">Nenhum treinador em turno no momento</p>
        <p className="text-sm text-zinc-400 mt-1">
          Ative o turno de um treinador na aba &ldquo;Treinadores&rdquo; para liberar check-ins.
        </p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {treinadores.map(({ treinador, sessoesAtivas, ocupacao, limite, lotado }) => (
        <Card
          key={treinador.id}
          highlight={lotado ? 'danger' : ocupacao > 0 ? 'orange' : 'none'}
          className="p-5 flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-white">{treinador.nome}</h3>
                <p className="text-xs text-zinc-400">Em turno agora</p>
              </div>
              <Badge color={lotado ? 'red' : ocupacao >= 3 ? 'amber' : 'green'}>
                {ocupacao}/{limite} {lotado ? '• LOTADO' : 'vagas'}
              </Badge>
            </div>

            {/* Indicador visual de vagas ● ● ○ ○ */}
            <div className="mt-4 flex items-center gap-2">
              {Array.from({ length: limite }).map((_, idx) => {
                const filled = idx < ocupacao;
                return (
                  <span
                    key={idx}
                    className={`h-3 flex-1 rounded-full transition-colors ${
                      filled
                        ? lotado
                          ? 'bg-red-500'
                          : 'bg-brand-orange'
                        : 'bg-brand-surface border border-brand-border'
                    }`}
                  />
                );
              })}
            </div>

            {/* Lista resumida dos alunos atuais */}
            <div className="mt-4 space-y-2">
              {sessoesAtivas.length === 0 ? (
                <p className="text-xs text-zinc-500 italic py-2">
                  Nenhum aluno alocado no momento.
                </p>
              ) : (
                sessoesAtivas.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {s.aluno?.observacoes_medicas && (
                        <AlertTriangle
                          className="w-4 h-4 text-amber-400 shrink-0"
                          aria-label="Restrição médica"
                        />
                      )}
                      <span className="text-zinc-100 font-medium truncate">
                        {s.aluno?.nome ?? 'Aluno'}
                      </span>
                    </div>
                    <Badge color={s.is_customizado ? 'indigo' : 'orange'}>
                      {s.is_customizado
                        ? 'Custom'
                        : s.divisao
                        ? `Treino ${s.divisao.letra}`
                        : 'Avulso'}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </div>

          <Button
            variant={lotado ? 'secondary' : 'primary'}
            disabled={lotado}
            onClick={() => onCheckinClick(treinador.id)}
            className="w-full"
          >
            <UserPlus className="w-4 h-4" />
            {lotado ? 'Treinador Lotado (4/4)' : 'Check-in Rápido'}
          </Button>
        </Card>
      ))}
    </div>
  );
}
