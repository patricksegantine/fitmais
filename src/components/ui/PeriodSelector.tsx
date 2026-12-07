import { Calendar } from 'lucide-react';
import { DateRange, getPresetRange, PeriodPreset } from '../../lib/reports';

interface Props {
  preset: PeriodPreset;
  range: DateRange;
  onPresetChange: (preset: PeriodPreset, range: DateRange) => void;
  onRangeChange: (range: DateRange) => void;
}

const PRESETS: { id: PeriodPreset; label: string }[] = [
  { id: 'hoje', label: 'Hoje' },
  { id: '7d', label: '7 dias' },
  { id: '30d', label: '30 dias' },
  { id: 'mes_atual', label: 'Mês atual' },
  { id: 'personalizado', label: 'Personalizado' },
];

export function PeriodSelector({
  preset,
  range,
  onPresetChange,
  onRangeChange,
}: Props) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() =>
              onPresetChange(
                p.id,
                p.id === 'personalizado' ? range : getPresetRange(p.id)
              )
            }
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              preset === p.id
                ? 'bg-brand-orange text-white border-brand-orange'
                : 'bg-brand-card text-zinc-300 border-brand-border hover:border-zinc-500'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {preset === 'personalizado' && (
        <div className="flex items-center gap-2 bg-brand-card border border-brand-border rounded-xl px-3 py-1.5">
          <Calendar className="w-4 h-4 text-brand-orange shrink-0" />
          <input
            type="date"
            value={range.startDate}
            onChange={(e) =>
              onRangeChange({ ...range, startDate: e.target.value })
            }
            className="bg-transparent text-xs text-white focus:outline-none"
          />
          <span className="text-xs text-zinc-500">até</span>
          <input
            type="date"
            value={range.endDate}
            onChange={(e) =>
              onRangeChange({ ...range, endDate: e.target.value })
            }
            className="bg-transparent text-xs text-white focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
