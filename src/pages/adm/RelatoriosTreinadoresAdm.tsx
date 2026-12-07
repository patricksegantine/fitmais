import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart3, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PeriodSelector } from '../../components/ui/PeriodSelector';
import {
  DateRange,
  gerarComparativoTreinadores,
  getPresetRange,
  PeriodPreset,
  TrainerCompareReport,
} from '../../lib/reports';

const COLORS = ['#F5681B', '#585375', '#10B981', '#F59E0B', '#38BDF8', '#EC4899'];

const tooltipStyle = {
  backgroundColor: '#1F1F1F',
  border: '1px solid #444444',
  borderRadius: '12px',
  color: '#F4F4F5',
  fontSize: '12px',
};

export function RelatoriosTreinadoresAdm() {
  const [preset, setPreset] = useState<PeriodPreset>('7d');
  const [range, setRange] = useState<DateRange>(() => getPresetRange('7d'));
  const [todosSelecionados, setTodosSelecionados] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [report, setReport] = useState<TrainerCompareReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    gerarComparativoTreinadores(range, todosSelecionados ? undefined : selectedIds)
      .then((res) => {
        setReport(res);
        if (todosSelecionados) {
          setSelectedIds(res.treinadoresDisponiveis.map((t) => t.id));
        }
      })
      .finally(() => setLoading(false));
  }, [range, todosSelecionados, selectedIds.join(',')]);

  function handleToggleTodos(checked: boolean) {
    setTodosSelecionados(checked);
    if (checked && report) {
      setSelectedIds(report.treinadoresDisponiveis.map((t) => t.id));
    } else if (!checked) {
      setSelectedIds([]);
    }
  }

  function handleToggleTreinador(id: string) {
    setTodosSelecionados(false);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const treinadoresSelecionados =
    report?.treinadoresDisponiveis.filter((t) =>
      todosSelecionados ? true : selectedIds.includes(t.id)
    ) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link to="/adm/relatorios">
            <Button variant="secondary" size="md">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
              <Users className="w-7 h-7 text-brand-orange" />
              Comparativo de Treinadores
            </h1>
            <p className="text-sm text-zinc-400">
              Selecione todos (geral) ou marque treinadores específicos para comparar atendimentos.
            </p>
          </div>
        </div>

        <PeriodSelector
          preset={preset}
          range={range}
          onPresetChange={(p, r) => {
            setPreset(p);
            setRange(r);
          }}
          onRangeChange={setRange}
        />
      </div>

      {/* Filtro de Treinadores com Checkboxes */}
      {report && (
        <Card className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Treinadores no Comparativo
            </span>
            <Badge color="orange">
              {treinadoresSelecionados.length} selecionado(s)
            </Badge>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <label
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                todosSelecionados
                  ? 'bg-brand-orange/20 border-brand-orange text-white'
                  : 'bg-brand-surface border-brand-border text-zinc-300'
              }`}
            >
              <input
                type="checkbox"
                checked={todosSelecionados}
                onChange={(e) => handleToggleTodos(e.target.checked)}
                className="rounded border-brand-border bg-brand-card text-brand-orange focus:ring-brand-orange"
              />
              Todos os Treinadores (Geral)
            </label>

            {report.treinadoresDisponiveis.map((t, idx) => {
              const checked = todosSelecionados || selectedIds.includes(t.id);
              return (
                <label
                  key={t.id}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                    checked
                      ? 'bg-brand-surface border-brand-orange/70 text-white'
                      : 'bg-brand-surface border-brand-border text-zinc-400 opacity-70'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleTreinador(t.id)}
                    className="rounded border-brand-border bg-brand-card text-brand-orange focus:ring-brand-orange"
                  />
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  {t.nome}
                </label>
              );
            })}
          </div>
        </Card>
      )}

      {loading || !report ? (
        <div className="h-72 rounded-2xl bg-brand-card border border-brand-border animate-pulse" />
      ) : treinadoresSelecionados.length === 0 ? (
        <Card className="p-8 text-center text-zinc-400">
          Marque pelo menos um treinador acima para visualizar o comparativo.
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Evolução Diária por Treinador */}
            <Card className="p-5 space-y-4">
              <div>
                <h2 className="font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-brand-orange" />
                  Evolução Diária por Treinador
                </h2>
                <p className="text-xs text-zinc-400">
                  Quantidade de atendimentos realizados por dia
                </p>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={report.serieDiaria}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3B3B3B" />
                    <XAxis dataKey="label" stroke="#A1A1AA" fontSize={12} />
                    <YAxis stroke="#A1A1AA" fontSize={12} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    {treinadoresSelecionados.map((t, idx) => (
                      <Line
                        key={t.id}
                        type="monotone"
                        dataKey={t.id}
                        name={t.nome}
                        stroke={COLORS[idx % COLORS.length]}
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Volume Padrão vs Customizado */}
            <Card className="p-5 space-y-4">
              <div>
                <h2 className="font-bold text-white">
                  Comparativo: Padrão vs. Customizados
                </h2>
                <p className="text-xs text-zinc-400">
                  Total de sessões atendidas no período selecionado
                </p>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.resumo}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3B3B3B" />
                    <XAxis dataKey="nome" stroke="#A1A1AA" fontSize={12} />
                    <YAxis stroke="#A1A1AA" fontSize={12} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar dataKey="padrao" name="Ficha Padrão" stackId="s" fill="#F5681B" />
                    <Bar
                      dataKey="customizados"
                      name="Customizados"
                      stackId="s"
                      fill="#585375"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Tabela Comparativa */}
          <Card className="overflow-hidden">
            <div className="px-5 py-4 border-b border-brand-border">
              <h2 className="font-bold text-white">Resumo Comparativo no Período</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-surface text-zinc-400 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Treinador</th>
                    <th className="px-4 py-3">Sessões</th>
                    <th className="px-4 py-3">Alunos Únicos</th>
                    <th className="px-4 py-3">Média Diária</th>
                    <th className="px-4 py-3">Customizados</th>
                    <th className="px-4 py-3">Duração Média</th>
                    <th className="px-4 py-3">Alunos na Bike</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {report.resumo.map((r) => (
                    <tr key={r.treinadorId} className="hover:bg-brand-elevated/40">
                      <td className="px-4 py-3 font-semibold text-white">{r.nome}</td>
                      <td className="px-4 py-3 font-bold text-brand-orange">{r.sessoes}</td>
                      <td className="px-4 py-3 text-zinc-300">{r.alunosUnicos}</td>
                      <td className="px-4 py-3 text-zinc-300">{r.mediaDiaria}/dia</td>
                      <td className="px-4 py-3 text-zinc-300">
                        {r.customizados} ({r.taxaCustomPct}%)
                      </td>
                      <td className="px-4 py-3 text-zinc-300">{r.duracaoMediaMin} min</td>
                      <td className="px-4 py-3 text-zinc-300">{r.aulasBike}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
