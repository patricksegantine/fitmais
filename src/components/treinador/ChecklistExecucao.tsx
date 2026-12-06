import { CheckCircle2, Circle, Minus, Plus } from 'lucide-react';
import { SessaoItemLog } from '../../types/database';

interface Props {
  itens: SessaoItemLog[];
  onToggleConcluido: (item: SessaoItemLog) => void;
  onAjustarCarga: (item: SessaoItemLog, delta: number) => void;
}

export function ChecklistExecucao({
  itens,
  onToggleConcluido,
  onAjustarCarga,
}: Props) {
  if (itens.length === 0) {
    return (
      <div className="p-8 rounded-2xl bg-brand-card border border-brand-border text-center text-zinc-400">
        Nenhum exercício listado nesta sessão. Use &ldquo;Montar Treino Customizado&rdquo;
        para adicionar exercícios agora.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {itens.map((item, idx) => (
        <div
          key={item.id}
          className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            item.concluido
              ? 'bg-emerald-500/10 border-emerald-500/40'
              : 'bg-brand-card border-brand-border'
          }`}
        >
          {/* Área clicável principal para marcar concluído */}
          <button
            type="button"
            onClick={() => onToggleConcluido(item)}
            className="flex items-start sm:items-center gap-4 text-left flex-1 min-h-[48px]"
          >
            <div className="mt-0.5 sm:mt-0 shrink-0">
              {item.concluido ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              ) : (
                <Circle className="w-8 h-8 text-zinc-500" />
              )}
            </div>
            <div>
              <p
                className={`text-base sm:text-lg font-bold ${
                  item.concluido ? 'text-emerald-200 line-through' : 'text-white'
                }`}
              >
                {idx + 1}. {item.equipamento?.nome ?? 'Exercício'}
              </p>
              <p className="text-sm text-zinc-400 mt-0.5">
                {item.series} séries × {item.repeticoes} reps
                {item.equipamento?.codigo_aparelho
                  ? ` • ${item.equipamento.codigo_aparelho}`
                  : ''}
                {item.observacao ? ` • ${item.observacao}` : ''}
              </p>
            </div>
          </button>

          {/* Controle touch-first de carga (- / +) */}
          <div className="flex items-center justify-between sm:justify-end gap-2 bg-brand-surface p-1.5 rounded-xl border border-brand-border shrink-0">
            <button
              type="button"
              onClick={() => onAjustarCarga(item, -2.5)}
              aria-label="Diminuir carga"
              className="min-w-[48px] min-h-[48px] rounded-lg bg-brand-elevated hover:bg-zinc-600 text-white flex items-center justify-center active:scale-95 transition-transform"
            >
              <Minus className="w-5 h-5" />
            </button>
            <div className="px-3 text-center min-w-[76px]">
              <p className="text-lg font-bold text-brand-orange leading-none">
                {item.carga_utilizada_kg}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400 mt-0.5">
                kg
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAjustarCarga(item, 2.5)}
              aria-label="Aumentar carga"
              className="min-w-[48px] min-h-[48px] rounded-lg bg-brand-elevated hover:bg-zinc-600 text-white flex items-center justify-center active:scale-95 transition-transform"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
