import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bike,
  Clock,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '../../components/ui/Card';
import { PeriodSelector } from '../../components/ui/PeriodSelector';
import { useAuth } from '../../contexts/AuthContext';
import {
  DateRange,
  gerarRelatorioTreinador,
  getPresetRange,
  PeriodPreset,
  TreinadorReportData,
} from '../../lib/reports';

const tooltipStyle = {
  backgroundColor: '#1F1F1F',
  border: '1px solid #444444',
  borderRadius: '12px',
  color: '#F4F4F5',
  fontSize: '12px',
};

export function RelatoriosTreinador() {
  const { perfil } = useAuth();
  const [preset, setPreset] = useState<PeriodPreset>('7d');
  const [range, setRange] = useState<DateRange>(() => getPresetRange('7d'));
  const [report, setReport] = useState<TreinadorReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!perfil) return;
    setLoading(true);
    gerarRelatorioTreinador(perfil.id, range)
      .then(setReport)
      .finally(() => setLoading(false));
  }, [perfil, range]);

  const pieData = report
    ? [
        {
          name: 'Ficha Padrão',
          value: Math.max(0, report.kpis.totalSessoes - report.kpis.treinosCustomizados),
        },
        { name: 'Customizados', value: report.kpis.treinosCustomizados },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-brand-orange" />
            Meus Relatórios
          </h1>
          <p className="text-sm text-zinc-400">
            Acompanhe seus atendimentos, média diária e treinos customizados.
          </p>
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

      {loading || !report ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl bg-brand-card border border-brand-border animate-pulse"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card highlight="orange" className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-orange/20 text-brand-orange flex items-center justify-center shrink-0">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                  Alunos Atendidos
                </p>
                <p className="text-2xl font-bold text-white">
                  {report.kpis.totalSessoes}
                </p>
                <p className="text-xs text-zinc-400">
                  {report.kpis.alunosUnicos} aluno(s) único(s)
                </p>
              </div>
            </Card>

            <Card className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-indigo/60 text-indigo-200 flex items-center justify-center shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                  Média Diária
                </p>
                <p className="text-2xl font-bold text-white">
                  {report.kpis.mediaDiaria}
                </p>
                <p className="text-xs text-zinc-400">alunos/dia útil</p>
              </div>
            </Card>

            <Card className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                  Customizados
                </p>
                <p className="text-2xl font-bold text-white">
                  {report.kpis.treinosCustomizados}
                </p>
                <p className="text-xs text-zinc-400">
                  {report.kpis.taxaCustomizacaoPct}% das sessões
                </p>
              </div>
            </Card>

            <Card className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                  Duração Média
                </p>
                <p className="text-2xl font-bold text-white">
                  {report.kpis.duracaoMediaMin} min
                </p>
                <p className="text-xs text-zinc-400 flex items-center gap-1">
                  <Bike className="w-3 h-3 text-brand-orange" />
                  {report.kpis.aulasBikeMinistradas} alunos na bike
                </p>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 p-5 space-y-4">
              <div>
                <h2 className="font-bold text-white">Meus Atendimentos por Dia</h2>
                <p className="text-xs text-zinc-400">
                  Total de sessões de musculação e adaptações no período
                </p>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.serieDiaria}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3B3B3B" />
                    <XAxis dataKey="label" stroke="#A1A1AA" fontSize={12} />
                    <YAxis stroke="#A1A1AA" fontSize={12} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar
                      dataKey="sessoes"
                      name="Total de Sessões"
                      fill="#F5681B"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="customizados"
                      name="Customizados"
                      fill="#585375"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5 space-y-4">
              <div>
                <h2 className="font-bold text-white">Padrão vs. Customizado</h2>
                <p className="text-xs text-zinc-400">Proporção no período</p>
              </div>

              {report.kpis.totalSessoes === 0 ? (
                <p className="text-sm text-zinc-400 py-8 text-center">
                  Nenhuma sessão neste período.
                </p>
              ) : (
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={3}
                      >
                        <Cell fill="#F5681B" />
                        <Cell fill="#585375" />
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {report.principaisMotivos.length > 0 && (
                <div className="pt-2 border-t border-brand-border space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Principais Motivos de Customização
                  </p>
                  {report.principaisMotivos.map((m) => (
                    <div
                      key={m.motivo}
                      className="flex items-center justify-between text-xs text-zinc-300"
                    >
                      <span className="truncate">{m.motivo}</span>
                      <span className="font-bold text-brand-orange">{m.quantidade}x</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
