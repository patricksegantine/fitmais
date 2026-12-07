import {
  AcademiaFeriado,
  AcademiaHorarioDia,
  Aluno,
  AlunoStatusLog,
  BikeHorario,
  BikeReserva,
  Perfil,
  SessaoTreino,
} from '../types/database';
import { useDemoMode } from './api';
import { getDemoDb } from './demoStore';
import { supabase } from './supabase';

export type PeriodPreset = 'hoje' | '7d' | '30d' | 'mes_atual' | 'personalizado';

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export interface DailyPoint {
  date: string;
  label: string;
  musculacao: number;
  bike: number;
  total: number;
  novos: number;
  reativados: number;
}

export interface TrainerStat {
  treinadorId: string;
  nome: string;
  sessoes: number;
  customizados: number;
  padrao: number;
  alunosUnicos: number;
}

export interface HourlyPeakPoint {
  hora: string;
  atendimentos: number;
}

export interface AdmReportData {
  kpis: {
    totalAtendimentos: number;
    atendimentosMusculacao: number;
    atendimentosBike: number;
    alunosUnicosAtendidos: number;
    novosAlunos: number;
    alunosReativados: number;
    mediaDiariaAlunos: number;
    diasFuncionamento: number;
  };
  serieDiaria: DailyPoint[];
  porTreinador: TrainerStat[];
  picosHorario: HourlyPeakPoint[];
}

export interface TreinadorReportData {
  kpis: {
    totalSessoes: number;
    alunosUnicos: number;
    mediaDiaria: number;
    treinosCustomizados: number;
    taxaCustomizacaoPct: number;
    duracaoMediaMin: number;
    aulasBikeMinistradas: number;
  };
  serieDiaria: { date: string; label: string; sessoes: number; customizados: number }[];
  principaisMotivos: { motivo: string; quantidade: number }[];
}

export function getPresetRange(preset: PeriodPreset): DateRange {
  const today = new Date();
  const toYMD = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const endDate = toYMD(today);

  if (preset === 'hoje') {
    return { startDate: endDate, endDate };
  }
  if (preset === '7d') {
    const start = new Date(today);
    start.setDate(start.getDate() - 6);
    return { startDate: toYMD(start), endDate };
  }
  if (preset === '30d') {
    const start = new Date(today);
    start.setDate(start.getDate() - 29);
    return { startDate: toYMD(start), endDate };
  }
  if (preset === 'mes_atual') {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    return { startDate: toYMD(start), endDate };
  }
  return { startDate: endDate, endDate };
}

function enumerateDates(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const curr = new Date(`${startDate}T12:00:00`);
  const end = new Date(`${endDate}T12:00:00`);
  while (curr <= end && dates.length <= 366) {
    dates.push(
      `${curr.getFullYear()}-${String(curr.getMonth() + 1).padStart(2, '0')}-${String(
        curr.getDate()
      ).padStart(2, '0')}`
    );
    curr.setDate(curr.getDate() + 1);
  }
  return dates;
}

function countOpenDays(
  dates: string[],
  horarios: AcademiaHorarioDia[],
  feriados: AcademiaFeriado[]
): number {
  const feriadoSet = new Set(feriados.map((f) => f.data));
  const openMap = new Map(horarios.map((h) => [h.dia_semana, h.aberto]));

  const count = dates.filter((d) => {
    if (feriadoSet.has(d)) return false;
    const dow = new Date(`${d}T12:00:00`).getDay();
    return openMap.get(dow) ?? true;
  }).length;

  return Math.max(1, count);
}

interface RawDataBundle {
  sessoes: SessaoTreino[];
  bikeReservas: BikeReserva[];
  bikeHorarios: BikeHorario[];
  alunos: Aluno[];
  statusLogs: AlunoStatusLog[];
  perfis: Perfil[];
  horariosAcademia: AcademiaHorarioDia[];
  feriados: AcademiaFeriado[];
}

async function fetchRawData(range: DateRange): Promise<RawDataBundle> {
  const startIso = `${range.startDate}T00:00:00`;
  const endIso = `${range.endDate}T23:59:59.999`;

  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    return {
      sessoes: db.sessoes_treino.filter(
        (s) => s.status !== 'cancelado' && s.inicio_em >= startIso && s.inicio_em <= endIso
      ),
      bikeReservas: db.bike_reservas.filter(
        (b) => b.data_aula >= range.startDate && b.data_aula <= range.endDate
      ),
      bikeHorarios: db.bike_horarios,
      alunos: db.alunos,
      statusLogs: db.alunos_status_log.filter(
        (l) => l.created_at >= startIso && l.created_at <= endIso
      ),
      perfis: db.perfis,
      horariosAcademia: db.academia_horarios,
      feriados: db.academia_feriados,
    };
  }

  const [
    { data: sessoes },
    { data: bikeReservas },
    { data: bikeHorarios },
    { data: alunos },
    { data: statusLogs },
    { data: perfis },
    { data: horariosAcademia },
    { data: feriados },
  ] = await Promise.all([
    supabase
      .from('sessoes_treino')
      .select('*')
      .neq('status', 'cancelado')
      .gte('inicio_em', startIso)
      .lte('inicio_em', endIso),
    supabase
      .from('bike_reservas')
      .select('*')
      .gte('data_aula', range.startDate)
      .lte('data_aula', range.endDate),
    supabase.from('bike_horarios').select('*'),
    supabase.from('alunos').select('*'),
    supabase
      .from('alunos_status_log')
      .select('*')
      .gte('created_at', startIso)
      .lte('created_at', endIso),
    supabase.from('perfis').select('*'),
    supabase.from('academia_horarios').select('*'),
    supabase.from('academia_feriados').select('*'),
  ]);

  return {
    sessoes: (sessoes ?? []) as SessaoTreino[],
    bikeReservas: (bikeReservas ?? []) as BikeReserva[],
    bikeHorarios: (bikeHorarios ?? []) as BikeHorario[],
    alunos: (alunos ?? []) as Aluno[],
    statusLogs: (statusLogs ?? []) as AlunoStatusLog[],
    perfis: (perfis ?? []) as Perfil[],
    horariosAcademia: (horariosAcademia ?? []) as AcademiaHorarioDia[],
    feriados: (feriados ?? []) as AcademiaFeriado[],
  };
}

export async function gerarRelatorioAdm(range: DateRange): Promise<AdmReportData> {
  const data = await fetchRawData(range);
  const dates = enumerateDates(range.startDate, range.endDate);
  const diasFuncionamento = countOpenDays(dates, data.horariosAcademia, data.feriados);

  const startIso = `${range.startDate}T00:00:00`;
  const endIso = `${range.endDate}T23:59:59.999`;

  const novosAlunosList = data.alunos.filter(
    (a) => a.created_at >= startIso && a.created_at <= endIso
  );
  const reativadosList = data.statusLogs.filter(
    (l) =>
      l.status_novo === 'ativo' &&
      (l.status_anterior === 'inativo' || l.status_anterior === 'inadimplente')
  );

  const alunosUnicos = new Set([
    ...data.sessoes.map((s) => s.aluno_id),
    ...data.bikeReservas.map((b) => b.aluno_id),
  ]);

  const totalAtendimentos = data.sessoes.length + data.bikeReservas.length;

  // Série diária
  const serieDiaria: DailyPoint[] = dates.map((date) => {
    const musc = data.sessoes.filter((s) => s.inicio_em.slice(0, 10) === date).length;
    const bike = data.bikeReservas.filter((b) => b.data_aula === date).length;
    const novos = novosAlunosList.filter((a) => a.created_at.slice(0, 10) === date).length;
    const reat = reativadosList.filter((l) => l.created_at.slice(0, 10) === date).length;
    const [, m, d] = date.split('-');
    return {
      date,
      label: `${d}/${m}`,
      musculacao: musc,
      bike,
      total: musc + bike,
      novos,
      reativados: reat,
    };
  });

  // Por treinador
  const treinadores = data.perfis.filter((p) => p.role === 'treinador');
  const porTreinador: TrainerStat[] = treinadores
    .map((t) => {
      const tSessoes = data.sessoes.filter((s) => s.treinador_id === t.id);
      const customizados = tSessoes.filter((s) => s.is_customizado).length;
      const unicos = new Set(tSessoes.map((s) => s.aluno_id)).size;
      return {
        treinadorId: t.id,
        nome: t.nome,
        sessoes: tSessoes.length,
        customizados,
        padrao: tSessoes.length - customizados,
        alunosUnicos: unicos,
      };
    })
    .sort((a, b) => b.sessoes - a.sessoes);

  // Picos por hora do dia
  const hourMap = new Map<string, number>();
  for (const s of data.sessoes) {
    const h = `${String(new Date(s.inicio_em).getHours()).padStart(2, '0')}:00`;
    hourMap.set(h, (hourMap.get(h) ?? 0) + 1);
  }
  const bikeHorarioMap = new Map(data.bikeHorarios.map((bh) => [bh.id, bh.horario]));
  for (const b of data.bikeReservas) {
    const horaStr = b.horario_id ? bikeHorarioMap.get(b.horario_id) : null;
    const h = horaStr
      ? `${horaStr.slice(0, 2)}:00`
      : `${String(new Date(b.created_at).getHours()).padStart(2, '0')}:00`;
    hourMap.set(h, (hourMap.get(h) ?? 0) + 1);
  }

  const picosHorario: HourlyPeakPoint[] = Array.from(hourMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([hora, atendimentos]) => ({ hora, atendimentos }));

  return {
    kpis: {
      totalAtendimentos,
      atendimentosMusculacao: data.sessoes.length,
      atendimentosBike: data.bikeReservas.length,
      alunosUnicosAtendidos: alunosUnicos.size,
      novosAlunos: novosAlunosList.length,
      alunosReativados: reativadosList.length,
      mediaDiariaAlunos: Number((totalAtendimentos / diasFuncionamento).toFixed(1)),
      diasFuncionamento,
    },
    serieDiaria,
    porTreinador,
    picosHorario,
  };
}

export async function gerarRelatorioTreinador(
  treinadorId: string,
  range: DateRange
): Promise<TreinadorReportData> {
  const data = await fetchRawData(range);
  const dates = enumerateDates(range.startDate, range.endDate);
  const diasFuncionamento = countOpenDays(dates, data.horariosAcademia, data.feriados);

  const minhasSessoes = data.sessoes.filter((s) => s.treinador_id === treinadorId);
  const meusHorariosBike = new Set(
    data.bikeHorarios.filter((h) => h.treinador_id === treinadorId).map((h) => h.id)
  );
  const meusAlunosBike = data.bikeReservas.filter(
    (b) => b.horario_id && meusHorariosBike.has(b.horario_id)
  );

  const alunosUnicos = new Set([
    ...minhasSessoes.map((s) => s.aluno_id),
    ...meusAlunosBike.map((b) => b.aluno_id),
  ]).size;

  const customizadas = minhasSessoes.filter((s) => s.is_customizado);

  // Duração média das sessões finalizadas
  const finalizadas = minhasSessoes.filter((s) => s.fim_em);
  const duracaoMediaMin =
    finalizadas.length > 0
      ? Math.round(
          finalizadas.reduce((acc, s) => {
            const diff =
              (new Date(s.fim_em!).getTime() - new Date(s.inicio_em).getTime()) / 60000;
            return acc + Math.max(1, diff);
          }, 0) / finalizadas.length
        )
      : 0;

  const serieDiaria = dates.map((date) => {
    const doDia = minhasSessoes.filter((s) => s.inicio_em.slice(0, 10) === date);
    const [, m, d] = date.split('-');
    return {
      date,
      label: `${d}/${m}`,
      sessoes: doDia.length,
      customizados: doDia.filter((s) => s.is_customizado).length,
    };
  });

  const motivosMap = new Map<string, number>();
  for (const s of customizadas) {
    const m = s.motivo_customizacao?.trim() || 'Não informado';
    motivosMap.set(m, (motivosMap.get(m) ?? 0) + 1);
  }
  const principaisMotivos = Array.from(motivosMap.entries())
    .map(([motivo, quantidade]) => ({ motivo, quantidade }))
    .sort((a, b) => b.quantidade - a.quantidade)
    .slice(0, 5);

  return {
    kpis: {
      totalSessoes: minhasSessoes.length,
      alunosUnicos,
      mediaDiaria: Number((minhasSessoes.length / diasFuncionamento).toFixed(1)),
      treinosCustomizados: customizadas.length,
      taxaCustomizacaoPct:
        minhasSessoes.length > 0
          ? Math.round((customizadas.length / minhasSessoes.length) * 100)
          : 0,
      duracaoMediaMin,
      aulasBikeMinistradas: meusAlunosBike.length,
    },
    serieDiaria,
    principaisMotivos,
  };
}

export interface TrainerCompareSummary {
  treinadorId: string;
  nome: string;
  sessoes: number;
  padrao: number;
  customizados: number;
  taxaCustomPct: number;
  alunosUnicos: number;
  mediaDiaria: number;
  duracaoMediaMin: number;
  aulasBike: number;
}

export interface TrainerCompareReport {
  treinadoresDisponiveis: { id: string; nome: string; em_turno: boolean }[];
  resumo: TrainerCompareSummary[];
  serieDiaria: Record<string, string | number>[];
}

export async function gerarComparativoTreinadores(
  range: DateRange,
  selectedIds?: string[]
): Promise<TrainerCompareReport> {
  const data = await fetchRawData(range);
  const dates = enumerateDates(range.startDate, range.endDate);
  const diasFuncionamento = countOpenDays(dates, data.horariosAcademia, data.feriados);

  const treinadores = data.perfis
    .filter((p) => p.role === 'treinador')
    .sort((a, b) => a.nome.localeCompare(b.nome));

  const ativosIds =
    selectedIds && selectedIds.length > 0
      ? new Set(selectedIds)
      : new Set(treinadores.map((t) => t.id));

  const selecionados = treinadores.filter((t) => ativosIds.has(t.id));

  const resumo: TrainerCompareSummary[] = selecionados.map((t) => {
    const tSessoes = data.sessoes.filter((s) => s.treinador_id === t.id);
    const customizados = tSessoes.filter((s) => s.is_customizado).length;
    const finalizadas = tSessoes.filter((s) => s.fim_em);
    const duracaoMediaMin =
      finalizadas.length > 0
        ? Math.round(
            finalizadas.reduce((acc, s) => {
              const diff =
                (new Date(s.fim_em!).getTime() - new Date(s.inicio_em).getTime()) / 60000;
              return acc + Math.max(1, diff);
            }, 0) / finalizadas.length
          )
        : 0;

    const meusHorariosBike = new Set(
      data.bikeHorarios.filter((h) => h.treinador_id === t.id).map((h) => h.id)
    );
    const aulasBike = data.bikeReservas.filter(
      (b) => b.horario_id && meusHorariosBike.has(b.horario_id)
    ).length;

    return {
      treinadorId: t.id,
      nome: t.nome,
      sessoes: tSessoes.length,
      padrao: tSessoes.length - customizados,
      customizados,
      taxaCustomPct:
        tSessoes.length > 0 ? Math.round((customizados / tSessoes.length) * 100) : 0,
      alunosUnicos: new Set(tSessoes.map((s) => s.aluno_id)).size,
      mediaDiaria: Number((tSessoes.length / diasFuncionamento).toFixed(1)),
      duracaoMediaMin,
      aulasBike,
    };
  });

  const serieDiaria = dates.map((date) => {
    const [, m, d] = date.split('-');
    const point: Record<string, string | number> = {
      date,
      label: `${d}/${m}`,
    };
    for (const t of selecionados) {
      point[t.id] = data.sessoes.filter(
        (s) => s.treinador_id === t.id && s.inicio_em.slice(0, 10) === date
      ).length;
    }
    return point;
  });

  return {
    treinadoresDisponiveis: treinadores.map((t) => ({
      id: t.id,
      nome: t.nome,
      em_turno: t.em_turno,
    })),
    resumo,
    serieDiaria,
  };
}
