import {
  AcademiaFeriado,
  AcademiaHorarioDia,
  Aluno,
  AlunoStatusLog,
  BikeHorario,
  BikeReserva,
  Equipamento,
  Ficha,
  FichaDivisao,
  FichaItem,
  Perfil,
  SessaoItemLog,
  SessaoTreino,
} from '../types/database';

export interface DemoDatabase {
  perfis: Perfil[];
  alunos: Aluno[];
  alunos_status_log: AlunoStatusLog[];
  equipamentos: Equipamento[];
  fichas: Ficha[];
  ficha_divisoes: FichaDivisao[];
  ficha_itens: FichaItem[];
  sessoes_treino: SessaoTreino[];
  sessao_itens_log: SessaoItemLog[];
  capacidade_bikes: number;
  bike_horarios: BikeHorario[];
  bike_reservas: BikeReserva[];
  academia_horarios: AcademiaHorarioDia[];
  academia_feriados: AcademiaFeriado[];
}

const STORAGE_KEY = 'fitmais_demo_db_v1';
export const DEMO_EVENT = 'fitmais:demo-db-updated';

const now = new Date().toISOString();
const twentyMinAgo = new Date(Date.now() - 20 * 60 * 1000).toISOString();
const twelveMinAgo = new Date(Date.now() - 12 * 60 * 1000).toISOString();
const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();
const twoWeeksAgoDate = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const fiveWeeksAgoDate = new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const sevenWeeksAgoDate = new Date(Date.now() - 49 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const INITIAL_DEMO_DB: DemoDatabase = {
  perfis: [
    { id: '11111111-1111-1111-1111-111111111100', nome: 'Recepção Central', email: 'admin@fitmais.com', telefone: '(11) 3333-0000', role: 'admin', ativo: true, em_turno: true, created_at: now },
    { id: '11111111-1111-1111-1111-111111111101', nome: 'Carlos Silva', email: 'carlos@fitmais.com', telefone: '(11) 99999-1111', role: 'treinador', ativo: true, em_turno: true, created_at: now },
    { id: '11111111-1111-1111-1111-111111111102', nome: 'Marina Costa', email: 'marina@fitmais.com', telefone: '(11) 99999-2222', role: 'treinador', ativo: true, em_turno: true, created_at: now },
    { id: '11111111-1111-1111-1111-111111111103', nome: 'Rafael Mendes', email: 'rafael@fitmais.com', telefone: '(11) 99999-3333', role: 'treinador', ativo: true, em_turno: false, created_at: now },
  ],
  equipamentos: [
    { id: '22222222-2222-2222-2222-222222222201', nome: 'Supino Reto Barra', codigo_aparelho: 'EQ-01', grupo_muscular: 'Peito', ativo: true, created_at: now },
    { id: '22222222-2222-2222-2222-222222222202', nome: 'Crucifixo Máquina (Peck Deck)', codigo_aparelho: 'EQ-02', grupo_muscular: 'Peito', ativo: true, created_at: now },
    { id: '22222222-2222-2222-2222-222222222203', nome: 'Puxada Frontal Polia', codigo_aparelho: 'EQ-03', grupo_muscular: 'Costas', ativo: true, created_at: now },
    { id: '22222222-2222-2222-2222-222222222204', nome: 'Remada Baixa Triângulo', codigo_aparelho: 'EQ-04', grupo_muscular: 'Costas', ativo: true, created_at: now },
    { id: '22222222-2222-2222-2222-222222222205', nome: 'Leg Press 45°', codigo_aparelho: 'EQ-05', grupo_muscular: 'Pernas', ativo: true, created_at: now },
    { id: '22222222-2222-2222-2222-222222222206', nome: 'Cadeira Extensora', codigo_aparelho: 'EQ-06', grupo_muscular: 'Pernas', ativo: true, created_at: now },
    { id: '22222222-2222-2222-2222-222222222207', nome: 'Mesa Flexora', codigo_aparelho: 'EQ-07', grupo_muscular: 'Pernas', ativo: true, created_at: now },
    { id: '22222222-2222-2222-2222-222222222208', nome: 'Desenvolvimento Halteres', codigo_aparelho: 'EQ-08', grupo_muscular: 'Ombros', ativo: true, created_at: now },
    { id: '22222222-2222-2222-2222-222222222209', nome: 'Rosca Direta Barra W', codigo_aparelho: 'EQ-09', grupo_muscular: 'Bíceps', ativo: true, created_at: now },
    { id: '22222222-2222-2222-2222-222222222210', nome: 'Tríceps Corda Polia', codigo_aparelho: 'EQ-10', grupo_muscular: 'Tríceps', ativo: true, created_at: now },
  ],
  alunos: [
    {
      id: '33333333-3333-3333-3333-333333333301',
      nome: 'João Pedro Almeida',
      cpf: '111.222.333-44',
      telefone: '(11) 99123-4567',
      observacoes_medicas: 'Condromalácia patelar no joelho direito — evitar sobrecarga excessiva no Leg Press.',
      status: 'ativo',
      created_at: now,
    },
    { id: '33333333-3333-3333-3333-333333333302', nome: 'Fernanda Oliveira', cpf: '222.333.444-55', telefone: '(11) 98765-4321', observacoes_medicas: null, status: 'ativo', created_at: now },
    { id: '33333333-3333-3333-3333-333333333303', nome: 'Lucas Ferreira', cpf: '333.444.555-66', telefone: '(11) 97654-3210', observacoes_medicas: null, status: 'ativo', created_at: now },
    { id: '33333333-3333-3333-3333-333333333304', nome: 'Beatriz Santos', cpf: '444.555.666-77', telefone: '(11) 96543-2109', observacoes_medicas: null, status: 'ativo', created_at: now },
    { id: '33333333-3333-3333-3333-333333333305', nome: 'Gabriel Souza', cpf: '555.666.777-88', telefone: '(11) 95432-1098', observacoes_medicas: null, status: 'ativo', created_at: now },
  ],
  fichas: [
    { id: '44444444-4444-4444-4444-444444444401', aluno_id: '33333333-3333-3333-3333-333333333301', objetivo: 'Hipertrofia com proteção articular', ativa: true, data_inicio: twoWeeksAgoDate, duracao_semanas: 6, created_at: now },
    { id: '44444444-4444-4444-4444-444444444402', aluno_id: '33333333-3333-3333-3333-333333333302', objetivo: 'Condicionamento e tônus muscular', ativa: true, data_inicio: fiveWeeksAgoDate, duracao_semanas: 6, created_at: now },
    { id: '44444444-4444-4444-4444-444444444403', aluno_id: '33333333-3333-3333-3333-333333333303', objetivo: 'Hipertrofia Geral ABC', ativa: true, data_inicio: sevenWeeksAgoDate, duracao_semanas: 6, created_at: now },
  ],
  ficha_divisoes: [
    { id: '55555555-5555-5555-5555-555555555501', ficha_id: '44444444-4444-4444-4444-444444444401', letra: 'A', descricao: 'Peito, Ombro e Tríceps', ordem: 1 },
    { id: '55555555-5555-5555-5555-555555555502', ficha_id: '44444444-4444-4444-4444-444444444401', letra: 'B', descricao: 'Costas, Bíceps e Pernas', ordem: 2 },
    { id: '55555555-5555-5555-5555-555555555503', ficha_id: '44444444-4444-4444-4444-444444444402', letra: 'A', descricao: 'Superiores Completo', ordem: 1 },
    { id: '55555555-5555-5555-5555-555555555504', ficha_id: '44444444-4444-4444-4444-444444444402', letra: 'B', descricao: 'Inferiores Foco Posterior', ordem: 2 },
    { id: '55555555-5555-5555-5555-555555555505', ficha_id: '44444444-4444-4444-4444-444444444403', letra: 'A', descricao: 'Peito e Tríceps', ordem: 1 },
    { id: '55555555-5555-5555-5555-555555555506', ficha_id: '44444444-4444-4444-4444-444444444403', letra: 'B', descricao: 'Costas e Bíceps', ordem: 2 },
    { id: '55555555-5555-5555-5555-555555555507', ficha_id: '44444444-4444-4444-4444-444444444403', letra: 'C', descricao: 'Pernas e Ombros', ordem: 3 },
  ],
  ficha_itens: [
    { id: '66666666-6666-6666-6666-666666666601', divisao_id: '55555555-5555-5555-5555-555555555501', equipamento_id: '22222222-2222-2222-2222-222222222201', ordem: 1, series: 4, repeticoes: '10-12', carga_kg: 40, observacao: 'Cadência controlada' },
    { id: '66666666-6666-6666-6666-666666666602', divisao_id: '55555555-5555-5555-5555-555555555501', equipamento_id: '22222222-2222-2222-2222-222222222202', ordem: 2, series: 3, repeticoes: '12', carga_kg: 35, observacao: null },
    { id: '66666666-6666-6666-6666-666666666603', divisao_id: '55555555-5555-5555-5555-555555555501', equipamento_id: '22222222-2222-2222-2222-222222222208', ordem: 3, series: 3, repeticoes: '12', carga_kg: 14, observacao: null },
    { id: '66666666-6666-6666-6666-666666666604', divisao_id: '55555555-5555-5555-5555-555555555501', equipamento_id: '22222222-2222-2222-2222-222222222210', ordem: 4, series: 3, repeticoes: '15', carga_kg: 25, observacao: null },
    { id: '66666666-6666-6666-6666-666666666605', divisao_id: '55555555-5555-5555-5555-555555555502', equipamento_id: '22222222-2222-2222-2222-222222222203', ordem: 1, series: 4, repeticoes: '10-12', carga_kg: 45, observacao: null },
    { id: '66666666-6666-6666-6666-666666666606', divisao_id: '55555555-5555-5555-5555-555555555502', equipamento_id: '22222222-2222-2222-2222-222222222204', ordem: 2, series: 3, repeticoes: '12', carga_kg: 40, observacao: null },
    { id: '66666666-6666-6666-6666-666666666607', divisao_id: '55555555-5555-5555-5555-555555555502', equipamento_id: '22222222-2222-2222-2222-222222222206', ordem: 3, series: 3, repeticoes: '15', carga_kg: 30, observacao: 'Amplitude reduzida por orientação' },
    { id: '66666666-6666-6666-6666-666666666608', divisao_id: '55555555-5555-5555-5555-555555555503', equipamento_id: '22222222-2222-2222-2222-222222222203', ordem: 1, series: 3, repeticoes: '12', carga_kg: 30, observacao: null },
    { id: '66666666-6666-6666-6666-666666666609', divisao_id: '55555555-5555-5555-5555-555555555504', equipamento_id: '22222222-2222-2222-2222-222222222205', ordem: 1, series: 4, repeticoes: '12', carga_kg: 90, observacao: null },
    { id: '66666666-6666-6666-6666-666666666610', divisao_id: '55555555-5555-5555-5555-555555555505', equipamento_id: '22222222-2222-2222-2222-222222222201', ordem: 1, series: 4, repeticoes: '10', carga_kg: 50, observacao: null },
    { id: '66666666-6666-6666-6666-666666666611', divisao_id: '55555555-5555-5555-5555-555555555506', equipamento_id: '22222222-2222-2222-2222-222222222203', ordem: 1, series: 4, repeticoes: '10', carga_kg: 55, observacao: null },
    { id: '66666666-6666-6666-6666-666666666612', divisao_id: '55555555-5555-5555-5555-555555555507', equipamento_id: '22222222-2222-2222-2222-222222222205', ordem: 1, series: 4, repeticoes: '12', carga_kg: 120, observacao: null },
  ],
  sessoes_treino: [
    // Sessão finalizada anterior para testar rotação automática A -> B
    {
      id: '77777777-7777-7777-7777-777777777700',
      aluno_id: '33333333-3333-3333-3333-333333333303',
      treinador_id: '11111111-1111-1111-1111-111111111101',
      divisao_id: '55555555-5555-5555-5555-555555555505',
      is_customizado: false,
      motivo_customizacao: null,
      status: 'finalizado',
      inicio_em: twoDaysAgo,
      fim_em: twoDaysAgo,
    },
    // Duas sessões ativas para o treinador Carlos Silva demonstrar o painel 2x2 logo ao abrir
    {
      id: '77777777-7777-7777-7777-777777777701',
      aluno_id: '33333333-3333-3333-3333-333333333301',
      treinador_id: '11111111-1111-1111-1111-111111111101',
      divisao_id: '55555555-5555-5555-5555-555555555501',
      is_customizado: false,
      motivo_customizacao: null,
      status: 'ativo',
      inicio_em: twentyMinAgo,
      fim_em: null,
    },
    {
      id: '77777777-7777-7777-7777-777777777702',
      aluno_id: '33333333-3333-3333-3333-333333333302',
      treinador_id: '11111111-1111-1111-1111-111111111101',
      divisao_id: '55555555-5555-5555-5555-555555555504',
      is_customizado: false,
      motivo_customizacao: null,
      status: 'ativo',
      inicio_em: twelveMinAgo,
      fim_em: null,
    },
  ],
  sessao_itens_log: [
    {
      id: '88888888-8888-8888-8888-888888888801',
      sessao_id: '77777777-7777-7777-7777-777777777701',
      ficha_item_id: '66666666-6666-6666-6666-666666666601',
      equipamento_id: '22222222-2222-2222-2222-222222222201',
      ordem: 1,
      series: 4,
      repeticoes: '10-12',
      carga_utilizada_kg: 40,
      observacao: 'Cadência controlada',
      concluido: true,
      concluido_em: twelveMinAgo,
    },
    {
      id: '88888888-8888-8888-8888-888888888802',
      sessao_id: '77777777-7777-7777-7777-777777777701',
      ficha_item_id: '66666666-6666-6666-6666-666666666602',
      equipamento_id: '22222222-2222-2222-2222-222222222202',
      ordem: 2,
      series: 3,
      repeticoes: '12',
      carga_utilizada_kg: 35,
      observacao: null,
      concluido: false,
      concluido_em: null,
    },
    {
      id: '88888888-8888-8888-8888-888888888803',
      sessao_id: '77777777-7777-7777-7777-777777777701',
      ficha_item_id: '66666666-6666-6666-6666-666666666603',
      equipamento_id: '22222222-2222-2222-2222-222222222208',
      ordem: 3,
      series: 3,
      repeticoes: '12',
      carga_utilizada_kg: 14,
      observacao: null,
      concluido: false,
      concluido_em: null,
    },
    {
      id: '88888888-8888-8888-8888-888888888804',
      sessao_id: '77777777-7777-7777-7777-777777777701',
      ficha_item_id: '66666666-6666-6666-6666-666666666604',
      equipamento_id: '22222222-2222-2222-2222-222222222210',
      ordem: 4,
      series: 3,
      repeticoes: '15',
      carga_utilizada_kg: 25,
      observacao: null,
      concluido: false,
      concluido_em: null,
    },
    {
      id: '88888888-8888-8888-8888-888888888805',
      sessao_id: '77777777-7777-7777-7777-777777777702',
      ficha_item_id: '66666666-6666-6666-6666-666666666609',
      equipamento_id: '22222222-2222-2222-2222-222222222205',
      ordem: 1,
      series: 4,
      repeticoes: '12',
      carga_utilizada_kg: 90,
      observacao: null,
      concluido: false,
      concluido_em: null,
    },
  ],
  capacidade_bikes: 12,
  bike_horarios: [
    { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb01', horario: '06:00', titulo: 'Bike Manhã', treinador_id: '11111111-1111-1111-1111-111111111101', ativo: true, ordem: 1 },
    { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb02', horario: '07:30', titulo: 'Bike Express', treinador_id: '11111111-1111-1111-1111-111111111102', ativo: true, ordem: 2 },
    { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb03', horario: '18:00', titulo: 'Bike Noite 1', treinador_id: '11111111-1111-1111-1111-111111111101', ativo: true, ordem: 3 },
    { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb04', horario: '19:30', titulo: 'Bike Noite 2', treinador_id: '11111111-1111-1111-1111-111111111102', ativo: true, ordem: 4 },
  ],
  bike_reservas: [
    {
      id: '99999999-9999-9999-9999-999999999901',
      aluno_id: '33333333-3333-3333-3333-333333333302',
      sessao_treino_id: '77777777-7777-7777-7777-777777777702',
      horario_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb03',
      data_aula: new Date().toISOString().slice(0, 10),
      status: 'ativo',
      created_at: twelveMinAgo,
      finalizado_em: null,
    },
    {
      id: '99999999-9999-9999-9999-999999999902',
      aluno_id: '33333333-3333-3333-3333-333333333301',
      sessao_treino_id: null,
      horario_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb01',
      data_aula: twoDaysAgo.slice(0, 10),
      status: 'finalizado',
      created_at: twoDaysAgo,
      finalizado_em: twoDaysAgo,
    },
    {
      id: '99999999-9999-9999-9999-999999999903',
      aluno_id: '33333333-3333-3333-3333-333333333303',
      sessao_treino_id: '77777777-7777-7777-7777-777777777700',
      horario_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb03',
      data_aula: twoDaysAgo.slice(0, 10),
      status: 'finalizado',
      created_at: twoDaysAgo,
      finalizado_em: twoDaysAgo,
    },
  ],
  academia_horarios: [
    { dia_semana: 0, aberto: false, hora_abertura: '08:00', hora_fechamento: '11:00' },
    { dia_semana: 1, aberto: true, hora_abertura: '05:00', hora_fechamento: '21:00' },
    { dia_semana: 2, aberto: true, hora_abertura: '05:00', hora_fechamento: '21:00' },
    { dia_semana: 3, aberto: true, hora_abertura: '05:00', hora_fechamento: '21:00' },
    { dia_semana: 4, aberto: true, hora_abertura: '05:00', hora_fechamento: '21:00' },
    { dia_semana: 5, aberto: true, hora_abertura: '05:00', hora_fechamento: '21:00' },
    { dia_semana: 6, aberto: true, hora_abertura: '08:00', hora_fechamento: '11:00' },
  ],
  academia_feriados: [
    { id: 'ffffffff-ffff-ffff-ffff-ffffffffffff', data: '2026-12-08', descricao: 'Feriado Municipal' },
  ],
  alunos_status_log: [
    {
      id: 'aaaa1111-1111-1111-1111-111111111101',
      aluno_id: '33333333-3333-3333-3333-333333333304',
      status_anterior: 'inativo',
      status_novo: 'ativo',
      created_at: threeDaysAgo,
    },
    {
      id: 'aaaa1111-1111-1111-1111-111111111102',
      aluno_id: '33333333-3333-3333-3333-333333333305',
      status_anterior: 'inadimplente',
      status_novo: 'ativo',
      created_at: fiveDaysAgo,
    },
  ],
};

export function getDemoDb(): DemoDatabase {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DB));
    return structuredClone(INITIAL_DEMO_DB);
  }
  try {
    const parsed = JSON.parse(raw) as DemoDatabase;
    return {
      ...INITIAL_DEMO_DB,
      ...parsed,
      fichas: (parsed.fichas ?? INITIAL_DEMO_DB.fichas).map((f) => ({
        ...f,
        data_inicio: f.data_inicio ?? f.created_at.slice(0, 10),
        duracao_semanas: f.duracao_semanas ?? 6,
      })),
      capacidade_bikes: parsed.capacidade_bikes ?? INITIAL_DEMO_DB.capacidade_bikes,
      bike_horarios: (parsed.bike_horarios ?? INITIAL_DEMO_DB.bike_horarios).map((h) => ({
        ...h,
        treinador_id: h.treinador_id ?? null,
      })),
      bike_reservas: (parsed.bike_reservas ?? INITIAL_DEMO_DB.bike_reservas).map((b) => ({
        ...b,
        horario_id: b.horario_id ?? INITIAL_DEMO_DB.bike_horarios[2].id,
        data_aula: b.data_aula ?? b.created_at.slice(0, 10),
      })),
      academia_horarios: parsed.academia_horarios ?? INITIAL_DEMO_DB.academia_horarios,
      academia_feriados: parsed.academia_feriados ?? INITIAL_DEMO_DB.academia_feriados,
      alunos_status_log: parsed.alunos_status_log ?? INITIAL_DEMO_DB.alunos_status_log,
    };
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DB));
    return structuredClone(INITIAL_DEMO_DB);
  }
}

export function saveDemoDb(db: DemoDatabase): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  window.dispatchEvent(new CustomEvent(DEMO_EVENT));
}

export function resetDemoDb(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DB));
  window.dispatchEvent(new CustomEvent(DEMO_EVENT));
}

const EMAIL_TOKEN_KEY = 'fitmais_demo_email_token';

export function saveDemoEmailToken(data: { userId: string; newEmail: string; code: string }) {
  localStorage.setItem(
    EMAIL_TOKEN_KEY,
    JSON.stringify({ ...data, expiresAt: Date.now() + 15 * 60 * 1000 })
  );
}

export function getDemoEmailToken(): {
  userId: string;
  newEmail: string;
  code: string;
  expiresAt: number;
} | null {
  const raw = localStorage.getItem(EMAIL_TOKEN_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearDemoEmailToken() {
  localStorage.removeItem(EMAIL_TOKEN_KEY);
}

export function newId(): string {
  return crypto.randomUUID();
}
