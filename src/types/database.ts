export type UserRole = 'admin' | 'recepcao' | 'treinador';
export type AlunoStatus = 'ativo' | 'inativo' | 'inadimplente';
export type SessaoStatus = 'ativo' | 'finalizado' | 'cancelado';

export interface Perfil {
  id: string;
  nome: string;
  email?: string | null;
  telefone?: string | null;
  avatar_url?: string | null;
  role: UserRole;
  ativo: boolean;
  em_turno: boolean;
  created_at: string;
}

export interface Aluno {
  id: string;
  nome: string;
  cpf: string | null;
  telefone: string | null;
  observacoes_medicas: string | null;
  status: AlunoStatus;
  created_at: string;
}

export interface Equipamento {
  id: string;
  nome: string;
  codigo_aparelho: string | null;
  grupo_muscular: string;
  ativo: boolean;
  created_at: string;
}

export interface Ficha {
  id: string;
  aluno_id: string;
  objetivo: string | null;
  ativa: boolean;
  data_inicio: string;
  duracao_semanas: number;
  created_at: string;
}

export interface FichaDivisao {
  id: string;
  ficha_id: string;
  letra: string;
  descricao: string | null;
  ordem: number;
}

export interface FichaItem {
  id: string;
  divisao_id: string;
  equipamento_id: string;
  ordem: number;
  series: number;
  repeticoes: string;
  carga_kg: number;
  observacao: string | null;
  equipamento?: Equipamento;
}

export interface SessaoTreino {
  id: string;
  aluno_id: string;
  treinador_id: string;
  divisao_id: string | null;
  is_customizado: boolean;
  motivo_customizacao: string | null;
  status: SessaoStatus;
  inicio_em: string;
  fim_em: string | null;
  // Relações populadas na UI
  aluno?: Aluno;
  treinador?: Perfil;
  divisao?: FichaDivisao;
  itens?: SessaoItemLog[];
}

export interface SessaoItemLog {
  id: string;
  sessao_id: string;
  ficha_item_id: string | null;
  equipamento_id: string;
  ordem: number;
  series: number;
  repeticoes: string;
  carga_utilizada_kg: number;
  observacao: string | null;
  concluido: boolean;
  concluido_em: string | null;
  equipamento?: Equipamento;
}

export interface TreinadorCapacidade {
  treinador: Perfil;
  sessoesAtivas: SessaoTreino[];
  ocupacao: number;
  limite: number;
  lotado: boolean;
}

export interface BikeHorario {
  id: string;
  horario: string;
  titulo: string;
  treinador_id: string | null;
  ativo: boolean;
  ordem: number;
  treinador?: Perfil;
}

export interface BikeReserva {
  id: string;
  aluno_id: string;
  sessao_treino_id: string | null;
  horario_id: string | null;
  data_aula: string;
  status: 'ativo' | 'finalizado';
  created_at: string;
  finalizado_em: string | null;
  aluno?: Aluno;
  horario?: BikeHorario;
}

export interface AcademiaHorarioDia {
  dia_semana: number; // 0 = Domingo .. 6 = Sábado
  aberto: boolean;
  hora_abertura: string;
  hora_fechamento: string;
}

export interface AcademiaFeriado {
  id: string;
  data: string; // YYYY-MM-DD
  descricao: string;
}

export interface AlunoStatusLog {
  id: string;
  aluno_id: string;
  status_anterior: AlunoStatus | null;
  status_novo: AlunoStatus;
  created_at: string;
}

export interface UltimaSessaoResumo {
  aluno_id: string;
  data: string;
  label: string;
  is_customizado: boolean;
}

