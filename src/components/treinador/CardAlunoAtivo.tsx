import { AlertTriangle, ChevronRight, Clock, Sparkles } from 'lucide-react';
import { SessaoTreino } from '../../types/database';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

interface Props {
  sessao: SessaoTreino;
  onOpen: (sessaoId: string) => void;
}

export function CardAlunoAtivo({ sessao, onOpen }: Props) {
  const total = sessao.itens?.length ?? 0;
  const concluidos = sessao.itens?.filter((i) => i.concluido).length ?? 0;
  const pct = total > 0 ? Math.round((concluidos / total) * 100) : 0;
  const elapsedMin = Math.max(
    0,
    Math.floor((Date.now() - new Date(sessao.inicio_em).getTime()) / 60000)
  );
  const temRestricao = Boolean(sessao.aluno?.observacoes_medicas);

  return (
    <Card
      highlight={temRestricao ? 'danger' : sessao.is_customizado ? 'indigo' : 'orange'}
      onClick={() => onOpen(sessao.id)}
      className="p-6 cursor-pointer hover:bg-brand-elevated/60 active:scale-[0.99] transition-all flex flex-col justify-between gap-5 min-h-[230px]"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight">
              {sessao.aluno?.nome ?? 'Aluno'}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {sessao.is_customizado ? (
                <Badge color="indigo">
                  <Sparkles className="w-3.5 h-3.5" />
                  Customizado
                </Badge>
              ) : (
                <Badge color="orange">
                  {sessao.divisao ? `Treino ${sessao.divisao.letra}` : 'Sem ficha'}
                </Badge>
              )}

              <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400">
                <Clock className="w-3.5 h-3.5" />
                {elapsedMin} min
              </span>
            </div>
          </div>

          <div className="w-11 h-11 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-center text-zinc-300 shrink-0">
            <ChevronRight className="w-6 h-6" />
          </div>
        </div>

        {temRestricao && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-red-200 font-medium line-clamp-2">
              {sessao.aluno?.observacoes_medicas}
            </p>
          </div>
        )}
      </div>

      {/* Progresso */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-zinc-400">Progresso do Treino</span>
          <span className="text-white">
            {concluidos}/{total} ({pct}%)
          </span>
        </div>
        <div className="h-3 w-full rounded-full bg-brand-surface overflow-hidden border border-brand-border">
          <div
            className={`h-full transition-all duration-300 ${
              pct === 100 ? 'bg-emerald-500' : 'bg-brand-orange'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </Card>
  );
}
