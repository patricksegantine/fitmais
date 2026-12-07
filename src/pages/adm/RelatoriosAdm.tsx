import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  RefreshCw,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PeriodSelector } from '../../components/ui/PeriodSelector';
import {
  AdmReportData,
  DateRange,
  gerarRelatorioAdm,
  getPresetRange,
  PeriodPreset,
} from '../../lib/reports';

const tooltipStyle = {
  backgroundColor: '#1F1F1F',
  border: '1px solid #444444',
  borderRadius: '12px',
  color: '#F4F4F5',
  fontSize: '12px',
};

export function RelatoriosAdm() {
  const [preset, setPreset] = useState<PeriodPreset>('7d');
  const [range, setRange] = useState<DateRange>(() => getPresetRange('7d'));
  const [report, setReport] = useState<AdmReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    gerarRelatorioAdm(range)
      .then(setReport)
      .finally(() => setLoading(false));
  }, [range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-brand-orange" />
            Relatórios Gerenciais (ADM)
          </h1>
          <p className="text-sm text-zinc-400">
            Atendimentos, novos cadastros, reativações e média diária por período.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/adm/relatorios/treinadores">
            <Button variant="indigo">
              <Users className="w-4 h-4" />
              Comparar Treinadores
            </Button>
          </Link>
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
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card highlight="orange" className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-orange/20 text-brand-orange flex items-center justify-center shrink-0">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                  Atendimentos
                </p>
                <p className="text-2xl font-bold text-white">
                  {report.kpis.totalAtendimentos}
                </p>
                <p className="text-xs text-zinc-400">
                  {report.kpis.alunosUnicosAtendidos} alunos únicos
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
                  {report.kpis.mediaDiariaAlunos}
                </p>
                <p className="text-xs text-zinc-400">
                  em {report.kpis.diasFuncionamento} dia(s) aberto(s)
                </p>
              </div>
            </Card>

            <Card className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
                <UserPlus className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                  Novos Alunos
                </p>
                <p className="text-2xl font-bold text-white">
                  {report.kpis.novosAlunos}
                </p>
                <p className="text-xs text-zinc-400">cadastrados no período</p>
              </div>
            </Card>

            <Card className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-300 flex items-center justify-center shrink-0">
                <RefreshCw className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                  Alunos Reativados
                </p>
                <p className="text-2xl font-bold text-white">
                  {report.kpis.alunosReativados}
                </p>
                <p className="text-xs text-zinc-400">retornaram ao status ativo</p>
              </div>
            </Card>
          </div>

          {/* Gráficos Linha 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-5 space-y-4">
              <div>
                <h2 className="font-bold text-white">
                  Atendimentos por Dia (Musculação vs. Bike)
                </h2>
                <p className="text-xs text-zinc-400">
                  Musculação: {report.kpis.atendimentosMusculacao} • Bike:{' '}
                  {report.kpis.atendimentosBike}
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
                      dataKey="musculacao"
                      name="Musculação"
                      stackId="a"
                      fill="#F5681B"
                      radius={[0, 0, 4, 4]}
                    />
                    <Bar
                      dataKey="bike"
                      name="Bike"
                      stackId="a"
                      fill="#585375"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5 space-y-4">
              <div>
                <h2 className="font-bold text-white">
                  Novos Cadastros vs. Alunos Reativados
                </h2>
                <p className="text-xs text-zinc-400">
                  Comparativo diário de aquisição e retorno no período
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
                      dataKey="novos"
                      name="Novos Alunos"
                      fill="#10B981"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="reativados"
                      name="Reativados"
                      fill="#F59E0B"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Gráficos Linha 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-white">Atendimentos por Treinador</h2>
                  <p className="text-xs text-zinc-400">
                    Sessões padrão vs. customizadas na hora
                  </p>
                </div>
                <UserCheck className="w-5 h-5 text-brand-orange" />
              </div>
              {report.porTreinador.length === 0 ? (
                <p className="text-sm text-zinc-400 py-8 text-center">
                  Sem dados de treinadores no período.
                </p>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report.porTreinador} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#3B3B3B" />
                      <XAxis type="number" stroke="#A1A1AA" fontSize={12} allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="nome"
                        stroke="#A1A1AA"
                        fontSize={12}
                        width={110}
                      />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend />
                      <Bar dataKey="padrao" name="Ficha Padrão" stackId="t" fill="#F5681B" />
                      <Bar
                        dataKey="customizados"
                        name="Customizados"
                        stackId="t"
                        fill="#585375"
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            <Card className="p-5 space-y-4">
              <div>
                <h2 className="font-bold text-white">Horários de Maior Movimento</h2>
                <p className="text-xs text-zinc-400">
                  Distribuição de check-ins e aulas de bike por hora do dia
                </p>
              </div>
              {report.picosHorario.length === 0 ? (
                <p className="text-sm text-zinc-400 py-8 text-center">
                  Sem atendimentos registrados neste período.
                </p>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report.picosHorario}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#3B3B3B" />
                      <XAxis dataKey="hora" stroke="#A1A1AA" fontSize={12} />
                      <YAxis stroke="#A1A1AA" fontSize={12} allowDecimals={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar
                        dataKey="atendimentos"
                        name="Atendimentos"
                        fill="#E87232"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
