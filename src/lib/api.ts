import {
  AcademiaFeriado,
  AcademiaHorarioDia,
  Aluno,
  BikeHorario,
  BikeReserva,
  Equipamento,
  Ficha,
  FichaDivisao,
  FichaItem,
  Perfil,
  SessaoItemLog,
  SessaoTreino,
  UltimaSessaoResumo,
} from '../types/database';
import {
  clearDemoEmailToken,
  DEMO_EVENT,
  getDemoDb,
  getDemoEmailToken,
  newId,
  saveDemoDb,
  saveDemoEmailToken,
} from './demoStore';
import { isSupabaseConfigured, supabase } from './supabase';

export function useDemoMode(): boolean {
  return !isSupabaseConfigured;
}

export function subscribeRealtime(onChange: () => void): () => void {
  const handleDemo = () => onChange();
  const handleStorage = (e: StorageEvent) => {
    if (e.key === 'fitmais_demo_db_v1') onChange();
  };
  window.addEventListener(DEMO_EVENT, handleDemo);
  window.addEventListener('storage', handleStorage);

  const client = supabase;
  if (!client) {
    return () => {
      window.removeEventListener(DEMO_EVENT, handleDemo);
      window.removeEventListener('storage', handleStorage);
    };
  }

  const channel = client
    .channel('fitmais-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'sessoes_treino' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'sessao_itens_log' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'perfis' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'academia_config' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'academia_horarios' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'academia_feriados' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bike_horarios' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bike_reservas' }, onChange)
    .subscribe();

  return () => {
    window.removeEventListener(DEMO_EVENT, handleDemo);
    window.removeEventListener('storage', handleStorage);
    client.removeChannel(channel);
  };
}

// ============================================================================
// PERFIS / TREINADORES
// ============================================================================

export async function listarPerfis(): Promise<Perfil[]> {
  if (useDemoMode() || !supabase) {
    return getDemoDb().perfis.slice().sort((a, b) => a.nome.localeCompare(b.nome));
  }
  const { data, error } = await supabase.from('perfis').select('*').order('nome');
  if (error) throw error;
  return data ?? [];
}

export async function toggleTurnoTreinador(id: string, em_turno: boolean): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.perfis = db.perfis.map((p) => (p.id === id ? { ...p, em_turno } : p));
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('perfis').update({ em_turno }).eq('id', id);
  if (error) throw error;
}

export async function toggleAtivoPerfil(id: string, ativo: boolean): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.perfis = db.perfis.map((p) => (p.id === id ? { ...p, ativo } : p));
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('perfis').update({ ativo }).eq('id', id);
  if (error) throw error;
}

export async function criarPerfilDemo(nome: string, role: Perfil['role']): Promise<Perfil> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const novo: Perfil = {
      id: newId(),
      nome,
      role,
      ativo: true,
      em_turno: true,
      created_at: new Date().toISOString(),
    };
    db.perfis.push(novo);
    saveDemoDb(db);
    return novo;
  }
  throw new Error('No Supabase, novos usuários devem ser criados via Auth (convite ou painel Supabase).');
}

// ============================================================================
// ALUNOS
// ============================================================================

export async function listarAlunos(): Promise<Aluno[]> {
  if (useDemoMode() || !supabase) {
    return getDemoDb().alunos.slice().sort((a, b) => a.nome.localeCompare(b.nome));
  }
  const { data, error } = await supabase.from('alunos').select('*').order('nome');
  if (error) throw error;
  return data ?? [];
}

export async function salvarAluno(
  payload: Omit<Aluno, 'id' | 'created_at'>,
  id?: string
): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    if (id) {
      const anterior = db.alunos.find((a) => a.id === id);
      if (anterior && anterior.status !== payload.status) {
        db.alunos_status_log.push({
          id: newId(),
          aluno_id: id,
          status_anterior: anterior.status,
          status_novo: payload.status,
          created_at: new Date().toISOString(),
        });
      }
      db.alunos = db.alunos.map((a) => (a.id === id ? { ...a, ...payload } : a));
    } else {
      db.alunos.push({ id: newId(), created_at: new Date().toISOString(), ...payload });
    }
    saveDemoDb(db);
    return;
  }
  if (id) {
    const { error } = await supabase.from('alunos').update(payload).eq('id', id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('alunos').insert(payload);
    if (error) throw error;
  }
}

export async function removerAluno(id: string): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.alunos = db.alunos.filter((a) => a.id !== id);
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('alunos').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================================
// EQUIPAMENTOS
// ============================================================================

export async function listarEquipamentos(): Promise<Equipamento[]> {
  if (useDemoMode() || !supabase) {
    return getDemoDb().equipamentos.slice().sort((a, b) => a.nome.localeCompare(b.nome));
  }
  const { data, error } = await supabase.from('equipamentos').select('*').order('nome');
  if (error) throw error;
  return data ?? [];
}

export async function salvarEquipamento(
  payload: Omit<Equipamento, 'id' | 'created_at'>,
  id?: string
): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    if (id) {
      db.equipamentos = db.equipamentos.map((e) => (e.id === id ? { ...e, ...payload } : e));
    } else {
      db.equipamentos.push({ id: newId(), created_at: new Date().toISOString(), ...payload });
    }
    saveDemoDb(db);
    return;
  }
  if (id) {
    const { error } = await supabase.from('equipamentos').update(payload).eq('id', id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('equipamentos').insert(payload);
    if (error) throw error;
  }
}

// ============================================================================
// FICHAS, DIVISÕES E ITENS
// ============================================================================

export interface FichaCompleta {
  ficha: Ficha;
  divisoes: (FichaDivisao & { itens: FichaItem[] })[];
}

export async function buscarFichaAtivaAluno(alunoId: string): Promise<FichaCompleta | null> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const ficha = db.fichas.find((f) => f.aluno_id === alunoId && f.ativa);
    if (!ficha) return null;
    const divisoes = db.ficha_divisoes
      .filter((d) => d.ficha_id === ficha.id)
      .sort((a, b) => a.ordem - b.ordem)
      .map((d) => ({
        ...d,
        itens: db.ficha_itens
          .filter((i) => i.divisao_id === d.id)
          .sort((a, b) => a.ordem - b.ordem)
          .map((i) => ({
            ...i,
            equipamento: db.equipamentos.find((eq) => eq.id === i.equipamento_id),
          })),
      }));
    return { ficha, divisoes };
  }

  const { data: ficha, error: fErr } = await supabase
    .from('fichas')
    .select('*')
    .eq('aluno_id', alunoId)
    .eq('ativa', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (fErr) throw fErr;
  if (!ficha) return null;

  const { data: divisoes, error: dErr } = await supabase
    .from('ficha_divisoes')
    .select('*')
    .eq('ficha_id', ficha.id)
    .order('ordem');
  if (dErr) throw dErr;

  const divIds = (divisoes ?? []).map((d) => d.id);
  let itens: FichaItem[] = [];
  if (divIds.length > 0) {
    const { data: itensData, error: iErr } = await supabase
      .from('ficha_itens')
      .select('*, equipamento:equipamentos(*)')
      .in('divisao_id', divIds)
      .order('ordem');
    if (iErr) throw iErr;
    itens = (itensData ?? []) as FichaItem[];
  }

  return {
    ficha,
    divisoes: (divisoes ?? []).map((d) => ({
      ...d,
      itens: itens.filter((i) => i.divisao_id === d.id),
    })),
  };
}

export interface ProgressoFicha {
  semanaAtual: number;
  duracaoSemanas: number;
  vencida: boolean;
  ultimaSemana: boolean;
}

export function calcularProgressoFicha(ficha: Pick<Ficha, 'data_inicio' | 'duracao_semanas' | 'created_at'>): ProgressoFicha {
  const inicioStr = ficha.data_inicio || ficha.created_at.slice(0, 10);
  const inicio = new Date(`${inicioStr}T00:00:00`);
  const hoje = new Date();
  const dias = Math.max(0, Math.floor((hoje.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)));
  const duracaoSemanas = ficha.duracao_semanas || 6;
  const semanaAtual = Math.floor(dias / 7) + 1;
  return {
    semanaAtual,
    duracaoSemanas,
    vencida: semanaAtual > duracaoSemanas,
    ultimaSemana: semanaAtual === duracaoSemanas,
  };
}

export async function criarFichaParaAluno(
  alunoId: string,
  objetivo: string,
  dataInicio?: string,
  duracaoSemanas = 6
): Promise<Ficha> {
  const inicio = dataInicio || new Date().toISOString().slice(0, 10);
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.fichas = db.fichas.map((f) => (f.aluno_id === alunoId ? { ...f, ativa: false } : f));
    const nova: Ficha = {
      id: newId(),
      aluno_id: alunoId,
      objetivo,
      ativa: true,
      data_inicio: inicio,
      duracao_semanas: duracaoSemanas,
      created_at: new Date().toISOString(),
    };
    db.fichas.push(nova);
    saveDemoDb(db);
    return nova;
  }

  await supabase.from('fichas').update({ ativa: false }).eq('aluno_id', alunoId);
  const { data, error } = await supabase
    .from('fichas')
    .insert({
      aluno_id: alunoId,
      objetivo,
      ativa: true,
      data_inicio: inicio,
      duracao_semanas: duracaoSemanas,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function adicionarDivisao(
  fichaId: string,
  letra: string,
  descricao: string
): Promise<FichaDivisao> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const existing = db.ficha_divisoes.filter((d) => d.ficha_id === fichaId);
    const nova: FichaDivisao = {
      id: newId(),
      ficha_id: fichaId,
      letra: letra.toUpperCase(),
      descricao,
      ordem: existing.length + 1,
    };
    db.ficha_divisoes.push(nova);
    saveDemoDb(db);
    return nova;
  }

  const { count } = await supabase
    .from('ficha_divisoes')
    .select('*', { count: 'exact', head: true })
    .eq('ficha_id', fichaId);

  const { data, error } = await supabase
    .from('ficha_divisoes')
    .insert({
      ficha_id: fichaId,
      letra: letra.toUpperCase(),
      descricao,
      ordem: (count ?? 0) + 1,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function adicionarItemFicha(
  divisaoId: string,
  item: Omit<FichaItem, 'id' | 'divisao_id' | 'ordem' | 'equipamento'>
): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const existing = db.ficha_itens.filter((i) => i.divisao_id === divisaoId);
    db.ficha_itens.push({
      id: newId(),
      divisao_id: divisaoId,
      ordem: existing.length + 1,
      ...item,
    });
    saveDemoDb(db);
    return;
  }

  const { count } = await supabase
    .from('ficha_itens')
    .select('*', { count: 'exact', head: true })
    .eq('divisao_id', divisaoId);

  const { error } = await supabase.from('ficha_itens').insert({
    divisao_id: divisaoId,
    ordem: (count ?? 0) + 1,
    ...item,
  });
  if (error) throw error;
}

export async function removerItemFicha(itemId: string): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.ficha_itens = db.ficha_itens.filter((i) => i.id !== itemId);
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('ficha_itens').delete().eq('id', itemId);
  if (error) throw error;
}

export async function duplicarFichaDeAluno(
  origemAlunoId: string,
  destinoAlunoId: string
): Promise<void> {
  const origem = await buscarFichaAtivaAluno(origemAlunoId);
  if (!origem) throw new Error('O aluno de origem não possui ficha ativa.');

  const novaFicha = await criarFichaParaAluno(
    destinoAlunoId,
    origem.ficha.objetivo ?? 'Ficha duplicada'
  );

  for (const div of origem.divisoes) {
    const novaDiv = await adicionarDivisao(novaFicha.id, div.letra, div.descricao ?? '');
    for (const item of div.itens) {
      await adicionarItemFicha(novaDiv.id, {
        equipamento_id: item.equipamento_id,
        series: item.series,
        repeticoes: item.repeticoes,
        carga_kg: item.carga_kg,
        observacao: item.observacao,
      });
    }
  }
}

// ============================================================================
// SUGESTÃO AUTOMÁTICA DE DIVISÃO + SESSÕES + CHECK-IN
// ============================================================================

export async function sugerirProximaDivisao(alunoId: string): Promise<{
  ficha: FichaCompleta | null;
  proximaDivisao: (FichaDivisao & { itens: FichaItem[] }) | null;
}> {
  const ficha = await buscarFichaAtivaAluno(alunoId);
  if (!ficha || ficha.divisoes.length === 0) {
    return { ficha, proximaDivisao: null };
  }

  let ultimaDivisaoId: string | null = null;
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const ultima = db.sessoes_treino
      .filter((s) => s.aluno_id === alunoId && s.status === 'finalizado' && s.divisao_id)
      .sort((a, b) => new Date(b.fim_em ?? b.inicio_em).getTime() - new Date(a.fim_em ?? a.inicio_em).getTime())[0];
    ultimaDivisaoId = ultima?.divisao_id ?? null;
  } else {
    const { data } = await supabase
      .from('sessoes_treino')
      .select('divisao_id')
      .eq('aluno_id', alunoId)
      .eq('status', 'finalizado')
      .not('divisao_id', 'is', null)
      .order('fim_em', { ascending: false })
      .limit(1)
      .maybeSingle();
    ultimaDivisaoId = data?.divisao_id ?? null;
  }

  if (!ultimaDivisaoId) {
    return { ficha, proximaDivisao: ficha.divisoes[0] };
  }

  const idx = ficha.divisoes.findIndex((d) => d.id === ultimaDivisaoId);
  const nextIdx = idx === -1 ? 0 : (idx + 1) % ficha.divisoes.length;
  return { ficha, proximaDivisao: ficha.divisoes[nextIdx] };
}

export async function listarSessoesAtivas(): Promise<SessaoTreino[]> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    return db.sessoes_treino
      .filter((s) => s.status === 'ativo')
      .sort((a, b) => new Date(a.inicio_em).getTime() - new Date(b.inicio_em).getTime())
      .map((s) => ({
        ...s,
        aluno: db.alunos.find((a) => a.id === s.aluno_id),
        treinador: db.perfis.find((p) => p.id === s.treinador_id),
        divisao: db.ficha_divisoes.find((d) => d.id === s.divisao_id),
        itens: db.sessao_itens_log
          .filter((i) => i.sessao_id === s.id)
          .sort((a, b) => a.ordem - b.ordem)
          .map((i) => ({
            ...i,
            equipamento: db.equipamentos.find((eq) => eq.id === i.equipamento_id),
          })),
      }));
  }

  const { data, error } = await supabase
    .from('sessoes_treino')
    .select(`
      *,
      aluno:alunos(*),
      treinador:perfis(*),
      divisao:ficha_divisoes(*),
      itens:sessao_itens_log(*, equipamento:equipamentos(*))
    `)
    .eq('status', 'ativo')
    .order('inicio_em', { ascending: true });

  if (error) throw error;
  return (data ?? []).map((s) => ({
    ...s,
    itens: (s.itens ?? []).sort((a: SessaoItemLog, b: SessaoItemLog) => a.ordem - b.ordem),
  })) as SessaoTreino[];
}

export async function buscarSessaoPorId(sessaoId: string): Promise<SessaoTreino | null> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const s = db.sessoes_treino.find((item) => item.id === sessaoId);
    if (!s) return null;
    return {
      ...s,
      aluno: db.alunos.find((a) => a.id === s.aluno_id),
      treinador: db.perfis.find((p) => p.id === s.treinador_id),
      divisao: db.ficha_divisoes.find((d) => d.id === s.divisao_id),
      itens: db.sessao_itens_log
        .filter((i) => i.sessao_id === s.id)
        .sort((a, b) => a.ordem - b.ordem)
        .map((i) => ({
          ...i,
          equipamento: db.equipamentos.find((eq) => eq.id === i.equipamento_id),
        })),
    };
  }

  const { data, error } = await supabase
    .from('sessoes_treino')
    .select(`
      *,
      aluno:alunos(*),
      treinador:perfis(*),
      divisao:ficha_divisoes(*),
      itens:sessao_itens_log(*, equipamento:equipamentos(*))
    `)
    .eq('id', sessaoId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return {
    ...data,
    itens: (data.itens ?? []).sort((a: SessaoItemLog, b: SessaoItemLog) => a.ordem - b.ordem),
  } as SessaoTreino;
}

export function horarioDisponivelAPartirDeAgora(horario: string, dataAula?: string): boolean {
  const agora = new Date();
  const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(
    agora.getDate()
  ).padStart(2, '0')}`;
  const dataRef = dataAula || hoje;
  if (dataRef > hoje) return true;
  if (dataRef < hoje) return false;

  const horaAtual = `${String(agora.getHours()).padStart(2, '0')}:${String(
    agora.getMinutes()
  ).padStart(2, '0')}`;
  return horario >= horaAtual;
}

export async function realizarCheckin(params: {
  alunoId: string;
  treinadorId: string | null;
  divisaoId: string | null;
  incluirBike?: boolean;
  bikeHorarioId?: string | null;
  somenteBike?: boolean;
}): Promise<SessaoTreino | null> {
  const { alunoId, treinadorId, divisaoId, incluirBike, bikeHorarioId, somenteBike } = params;

  if (somenteBike) {
    if (!bikeHorarioId) {
      throw new Error('Selecione o horário da aula de bike.');
    }
    const agora = new Date();
    const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(
      agora.getDate()
    ).padStart(2, '0')}`;
    await reservarBike(alunoId, bikeHorarioId, hoje);
    return null;
  }

  if (!treinadorId) {
    throw new Error('Selecione um treinador para o check-in de musculação.');
  }

  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const ativosTreinador = db.sessoes_treino.filter(
      (s) => s.treinador_id === treinadorId && s.status === 'ativo'
    );
    if (ativosTreinador.length >= 4) {
      throw new Error('LIMITE_EXCEDIDO: Este treinador já atingiu o limite máximo de 4 alunos simultâneos.');
    }

    const alunoJaAtivo = db.sessoes_treino.some(
      (s) => s.aluno_id === alunoId && s.status === 'ativo'
    );
    if (alunoJaAtivo) {
      throw new Error('Este aluno já está em uma sessão de treino ativa.');
    }

    const novaSessao: SessaoTreino = {
      id: newId(),
      aluno_id: alunoId,
      treinador_id: treinadorId,
      divisao_id: divisaoId,
      is_customizado: false,
      motivo_customizacao: null,
      status: 'ativo',
      inicio_em: new Date().toISOString(),
      fim_em: null,
    };
    db.sessoes_treino.push(novaSessao);

    if (divisaoId) {
      const itensDiv = db.ficha_itens
        .filter((i) => i.divisao_id === divisaoId)
        .sort((a, b) => a.ordem - b.ordem);
      for (const item of itensDiv) {
        db.sessao_itens_log.push({
          id: newId(),
          sessao_id: novaSessao.id,
          ficha_item_id: item.id,
          equipamento_id: item.equipamento_id,
          ordem: item.ordem,
          series: item.series,
          repeticoes: item.repeticoes,
          carga_utilizada_kg: item.carga_kg,
          observacao: item.observacao,
          concluido: false,
          concluido_em: null,
        });
      }
    }

    if (incluirBike && bikeHorarioId) {
      const hoje = new Date().toISOString().slice(0, 10);
      const bikesAtivas = db.bike_reservas.filter(
        (b) => b.status === 'ativo' && b.data_aula === hoje && b.horario_id === bikeHorarioId
      );
      if (bikesAtivas.length >= db.capacidade_bikes) {
        throw new Error(`LIMITE_BIKES: Todas as ${db.capacidade_bikes} bikes deste horário já estão ocupadas.`);
      }
      const jaNaBike = bikesAtivas.some((b) => b.aluno_id === alunoId);
      if (!jaNaBike) {
        db.bike_reservas.push({
          id: newId(),
          aluno_id: alunoId,
          sessao_treino_id: novaSessao.id,
          horario_id: bikeHorarioId,
          data_aula: hoje,
          status: 'ativo',
          created_at: new Date().toISOString(),
          finalizado_em: null,
        });
      }
    }

    saveDemoDb(db);
    return novaSessao;
  }

  // Supabase: trigger no Postgres garante limite de 4 alunos
  const { data: sessao, error } = await supabase
    .from('sessoes_treino')
    .insert({
      aluno_id: alunoId,
      treinador_id: treinadorId,
      divisao_id: divisaoId,
      is_customizado: false,
      status: 'ativo',
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  if (divisaoId) {
    const { data: itensFicha } = await supabase
      .from('ficha_itens')
      .select('*')
      .eq('divisao_id', divisaoId)
      .order('ordem');

    if (itensFicha && itensFicha.length > 0) {
      const logs = itensFicha.map((item) => ({
        sessao_id: sessao.id,
        ficha_item_id: item.id,
        equipamento_id: item.equipamento_id,
        ordem: item.ordem,
        series: item.series,
        repeticoes: item.repeticoes,
        carga_utilizada_kg: item.carga_kg,
        observacao: item.observacao,
        concluido: false,
      }));
      const { error: logErr } = await supabase.from('sessao_itens_log').insert(logs);
      if (logErr) throw logErr;
    }
  }

  if (incluirBike && bikeHorarioId) {
    const hoje = new Date().toISOString().slice(0, 10);
    await reservarBike(alunoId, bikeHorarioId, hoje, sessao.id);
  }

  return sessao;
}

export async function atualizarItemSessao(
  itemId: string,
  changes: Partial<Pick<SessaoItemLog, 'concluido' | 'carga_utilizada_kg'>>
): Promise<void> {
  const payload = {
    ...changes,
    ...(changes.concluido !== undefined
      ? { concluido_em: changes.concluido ? new Date().toISOString() : null }
      : {}),
  };

  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.sessao_itens_log = db.sessao_itens_log.map((i) =>
      i.id === itemId ? { ...i, ...payload } : i
    );
    saveDemoDb(db);
    return;
  }

  const { error } = await supabase.from('sessao_itens_log').update(payload).eq('id', itemId);
  if (error) throw error;
}

export interface CustomItemInput {
  equipamento_id: string;
  series: number;
  repeticoes: string;
  carga_utilizada_kg: number;
  observacao?: string;
}

export async function aplicarTreinoCustomizado(params: {
  sessaoId: string;
  alunoId: string;
  motivo: string;
  itens: CustomItemInput[];
  salvarComoNovaDivisao?: { letra: string; descricao: string };
}): Promise<void> {
  const { sessaoId, alunoId, motivo, itens, salvarComoNovaDivisao } = params;

  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    // Substitui itens da sessão atual
    db.sessao_itens_log = db.sessao_itens_log.filter((i) => i.sessao_id !== sessaoId);
    itens.forEach((item, index) => {
      db.sessao_itens_log.push({
        id: newId(),
        sessao_id: sessaoId,
        ficha_item_id: null,
        equipamento_id: item.equipamento_id,
        ordem: index + 1,
        series: item.series,
        repeticoes: item.repeticoes,
        carga_utilizada_kg: item.carga_utilizada_kg,
        observacao: item.observacao ?? null,
        concluido: false,
        concluido_em: null,
      });
    });

    let novaDivisaoId: string | null = null;
    if (salvarComoNovaDivisao) {
      let ficha = db.fichas.find((f) => f.aluno_id === alunoId && f.ativa);
      if (!ficha) {
        ficha = {
          id: newId(),
          aluno_id: alunoId,
          objetivo: 'Ficha atualizada pelo treinador',
          ativa: true,
          data_inicio: new Date().toISOString().slice(0, 10),
          duracao_semanas: 6,
          created_at: new Date().toISOString(),
        };
        db.fichas.push(ficha);
      }
      const existingDivs = db.ficha_divisoes.filter((d) => d.ficha_id === ficha!.id);
      const novaDiv: FichaDivisao = {
        id: newId(),
        ficha_id: ficha.id,
        letra: salvarComoNovaDivisao.letra.toUpperCase(),
        descricao: salvarComoNovaDivisao.descricao,
        ordem: existingDivs.length + 1,
      };
      db.ficha_divisoes.push(novaDiv);
      novaDivisaoId = novaDiv.id;

      itens.forEach((item, index) => {
        db.ficha_itens.push({
          id: newId(),
          divisao_id: novaDiv.id,
          equipamento_id: item.equipamento_id,
          ordem: index + 1,
          series: item.series,
          repeticoes: item.repeticoes,
          carga_kg: item.carga_utilizada_kg,
          observacao: item.observacao ?? null,
        });
      });
    }

    db.sessoes_treino = db.sessoes_treino.map((s) =>
      s.id === sessaoId
        ? {
            ...s,
            is_customizado: true,
            motivo_customizacao: motivo,
            divisao_id: novaDivisaoId ?? s.divisao_id,
          }
        : s
    );

    saveDemoDb(db);
    return;
  }

  // Supabase
  await supabase.from('sessao_itens_log').delete().eq('sessao_id', sessaoId);

  const logs = itens.map((item, idx) => ({
    sessao_id: sessaoId,
    ficha_item_id: null,
    equipamento_id: item.equipamento_id,
    ordem: idx + 1,
    series: item.series,
    repeticoes: item.repeticoes,
    carga_utilizada_kg: item.carga_utilizada_kg,
    observacao: item.observacao ?? null,
    concluido: false,
  }));

  const { error: logErr } = await supabase.from('sessao_itens_log').insert(logs);
  if (logErr) throw logErr;

  let novaDivisaoId: string | undefined;
  if (salvarComoNovaDivisao) {
    let ficha = (await buscarFichaAtivaAluno(alunoId))?.ficha;
    if (!ficha) {
      ficha = await criarFichaParaAluno(alunoId, 'Ficha atualizada pelo treinador');
    }
    const novaDiv = await adicionarDivisao(
      ficha.id,
      salvarComoNovaDivisao.letra,
      salvarComoNovaDivisao.descricao
    );
    novaDivisaoId = novaDiv.id;
    for (const item of itens) {
      await adicionarItemFicha(novaDiv.id, {
        equipamento_id: item.equipamento_id,
        series: item.series,
        repeticoes: item.repeticoes,
        carga_kg: item.carga_utilizada_kg,
        observacao: item.observacao ?? null,
      });
    }
  }

  const { error: sessErr } = await supabase
    .from('sessoes_treino')
    .update({
      is_customizado: true,
      motivo_customizacao: motivo,
      ...(novaDivisaoId ? { divisao_id: novaDivisaoId } : {}),
    })
    .eq('id', sessaoId);
  if (sessErr) throw sessErr;
}

export async function finalizarSessao(sessaoId: string): Promise<void> {
  const fim_em = new Date().toISOString();
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.sessoes_treino = db.sessoes_treino.map((s) =>
      s.id === sessaoId ? { ...s, status: 'finalizado', fim_em } : s
    );
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase
    .from('sessoes_treino')
    .update({ status: 'finalizado', fim_em })
    .eq('id', sessaoId);
  if (error) throw error;
}

export async function listarHistoricoAluno(
  alunoId: string,
  limit?: number
): Promise<SessaoTreino[]> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const lista = db.sessoes_treino
      .filter((s) => s.aluno_id === alunoId && s.status === 'finalizado')
      .sort((a, b) => new Date(b.inicio_em).getTime() - new Date(a.inicio_em).getTime());
    const sliced = limit ? lista.slice(0, limit) : lista;
    return sliced.map((s) => ({
      ...s,
      treinador: db.perfis.find((p) => p.id === s.treinador_id),
      divisao: db.ficha_divisoes.find((d) => d.id === s.divisao_id),
      itens: db.sessao_itens_log
        .filter((i) => i.sessao_id === s.id)
        .sort((a, b) => a.ordem - b.ordem)
        .map((i) => ({
          ...i,
          equipamento: db.equipamentos.find((eq) => eq.id === i.equipamento_id),
        })),
    }));
  }

  let query = supabase
    .from('sessoes_treino')
    .select(`
      *,
      treinador:perfis(*),
      divisao:ficha_divisoes(*),
      itens:sessao_itens_log(*, equipamento:equipamentos(*))
    `)
    .eq('aluno_id', alunoId)
    .eq('status', 'finalizado')
    .order('inicio_em', { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) throw error;
  return (data ?? []) as SessaoTreino[];
}

// ============================================================================
// ÚLTIMA SESSÃO POR ALUNO (Para exibir no Cadastro de Alunos)
// ============================================================================

export async function listarUltimasSessoesPorAluno(): Promise<Record<string, UltimaSessaoResumo>> {
  const map: Record<string, UltimaSessaoResumo> = {};

  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const finalizadas = db.sessoes_treino
      .filter((s) => s.status === 'finalizado')
      .sort((a, b) => new Date(b.fim_em ?? b.inicio_em).getTime() - new Date(a.fim_em ?? a.inicio_em).getTime());

    for (const s of finalizadas) {
      if (map[s.aluno_id]) continue;
      const div = db.ficha_divisoes.find((d) => d.id === s.divisao_id);
      map[s.aluno_id] = {
        aluno_id: s.aluno_id,
        data: s.fim_em ?? s.inicio_em,
        label: s.is_customizado ? 'Customizado' : div ? `Treino ${div.letra}` : 'Avulso',
        is_customizado: s.is_customizado,
      };
    }
    return map;
  }

  const { data, error } = await supabase
    .from('sessoes_treino')
    .select('aluno_id, inicio_em, fim_em, is_customizado, divisao:ficha_divisoes(letra)')
    .eq('status', 'finalizado')
    .order('fim_em', { ascending: false });

  if (error) throw error;
  for (const row of data ?? []) {
    const r = row as unknown as {
      aluno_id: string;
      inicio_em: string;
      fim_em: string | null;
      is_customizado: boolean;
      divisao: { letra: string } | null;
    };
    if (map[r.aluno_id]) continue;
    map[r.aluno_id] = {
      aluno_id: r.aluno_id,
      data: r.fim_em ?? r.inicio_em,
      label: r.is_customizado ? 'Customizado' : r.divisao ? `Treino ${r.divisao.letra}` : 'Avulso',
      is_customizado: r.is_customizado,
    };
  }
  return map;
}

// ============================================================================
// CONFIGURAÇÕES GERAIS (HORÁRIOS, FERIADOS E GRADE DE BIKE)
// ============================================================================

export async function listarHorariosAcademia(): Promise<AcademiaHorarioDia[]> {
  if (useDemoMode() || !supabase) {
    return getDemoDb().academia_horarios.slice().sort((a, b) => a.dia_semana - b.dia_semana);
  }
  const { data, error } = await supabase
    .from('academia_horarios')
    .select('*')
    .order('dia_semana');
  if (error) throw error;
  return (data ?? []) as AcademiaHorarioDia[];
}

export async function salvarHorarioAcademia(horario: AcademiaHorarioDia): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.academia_horarios = db.academia_horarios.map((h) =>
      h.dia_semana === horario.dia_semana ? horario : h
    );
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('academia_horarios').upsert(horario);
  if (error) throw error;
}

export async function listarFeriados(): Promise<AcademiaFeriado[]> {
  if (useDemoMode() || !supabase) {
    return getDemoDb()
      .academia_feriados.slice()
      .sort((a, b) => a.data.localeCompare(b.data));
  }
  const { data, error } = await supabase
    .from('academia_feriados')
    .select('*')
    .order('data');
  if (error) throw error;
  return (data ?? []) as AcademiaFeriado[];
}

export async function adicionarFeriado(data: string, descricao: string): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    if (db.academia_feriados.some((f) => f.data === data)) {
      throw new Error('Já existe um feriado cadastrado nesta data.');
    }
    db.academia_feriados.push({ id: newId(), data, descricao });
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('academia_feriados').insert({ data, descricao });
  if (error) throw new Error(error.message);
}

export async function removerFeriado(id: string): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.academia_feriados = db.academia_feriados.filter((f) => f.id !== id);
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('academia_feriados').delete().eq('id', id);
  if (error) throw error;
}

export async function listarHorariosBike(apenasAtivos = false): Promise<BikeHorario[]> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const list = db.bike_horarios
      .slice()
      .sort((a, b) => a.horario.localeCompare(b.horario))
      .map((h) => ({
        ...h,
        treinador: db.perfis.find((p) => p.id === h.treinador_id),
      }));
    return apenasAtivos ? list.filter((h) => h.ativo) : list;
  }
  let query = supabase
    .from('bike_horarios')
    .select('*, treinador:perfis(*)')
    .order('horario');
  if (apenasAtivos) query = query.eq('ativo', true);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as BikeHorario[];
}

export async function adicionarHorarioBike(
  horario: string,
  titulo: string,
  treinadorId?: string | null
): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.bike_horarios.push({
      id: newId(),
      horario,
      titulo: titulo.trim() || 'Aula de Bike',
      treinador_id: treinadorId || null,
      ativo: true,
      ordem: db.bike_horarios.length + 1,
    });
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('bike_horarios').insert({
    horario,
    titulo: titulo.trim() || 'Aula de Bike',
    treinador_id: treinadorId || null,
    ativo: true,
  });
  if (error) throw error;
}

export async function atualizarTreinadorHorarioBike(
  id: string,
  treinadorId: string | null
): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.bike_horarios = db.bike_horarios.map((h) =>
      h.id === id ? { ...h, treinador_id: treinadorId || null } : h
    );
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase
    .from('bike_horarios')
    .update({ treinador_id: treinadorId || null })
    .eq('id', id);
  if (error) throw error;
}

export async function toggleHorarioBike(id: string, ativo: boolean): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.bike_horarios = db.bike_horarios.map((h) => (h.id === id ? { ...h, ativo } : h));
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('bike_horarios').update({ ativo }).eq('id', id);
  if (error) throw error;
}

export async function removerHorarioBike(id: string): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.bike_horarios = db.bike_horarios.filter((h) => h.id !== id);
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('bike_horarios').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================================
// SESSÃO DE BIKE / AGENDA DO DIA (CAPACIDADE CONFIGURÁVEL + RESERVAS)
// ============================================================================

export interface StatusBike {
  capacidade: number;
  horarios: BikeHorario[];
  reservasAtivas: BikeReserva[];
  feriadoHoje: AcademiaFeriado | null;
  funcionamentoHoje: AcademiaHorarioDia | null;
}

export async function obterStatusBike(dataAula?: string): Promise<StatusBike> {
  const dataRef = dataAula || new Date().toISOString().slice(0, 10);
  const diaSemana = new Date(`${dataRef}T12:00:00`).getDay();

  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    return {
      capacidade: db.capacidade_bikes,
      horarios: db.bike_horarios
        .filter((h) => h.ativo)
        .sort((a, b) => a.horario.localeCompare(b.horario))
        .map((h) => ({
          ...h,
          treinador: db.perfis.find((p) => p.id === h.treinador_id),
        })),
      reservasAtivas: db.bike_reservas
        .filter((b) => b.status === 'ativo' && b.data_aula === dataRef)
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        .map((b) => ({
          ...b,
          aluno: db.alunos.find((a) => a.id === b.aluno_id),
          horario: db.bike_horarios.find((h) => h.id === b.horario_id),
        })),
      feriadoHoje: db.academia_feriados.find((f) => f.data === dataRef) ?? null,
      funcionamentoHoje:
        db.academia_horarios.find((h) => h.dia_semana === diaSemana) ?? null,
    };
  }

  const [
    { data: cfg },
    { data: horarios },
    { data: reservas, error },
    { data: feriado },
    { data: funcDia },
  ] = await Promise.all([
    supabase.from('academia_config').select('capacidade_bikes').eq('id', 1).maybeSingle(),
    supabase
      .from('bike_horarios')
      .select('*, treinador:perfis(*)')
      .eq('ativo', true)
      .order('horario'),
    supabase
      .from('bike_reservas')
      .select('*, aluno:alunos(*), horario:bike_horarios(*)')
      .eq('status', 'ativo')
      .eq('data_aula', dataRef)
      .order('created_at', { ascending: true }),
    supabase.from('academia_feriados').select('*').eq('data', dataRef).maybeSingle(),
    supabase.from('academia_horarios').select('*').eq('dia_semana', diaSemana).maybeSingle(),
  ]);

  if (error) throw error;
  return {
    capacidade: cfg?.capacidade_bikes ?? 15,
    horarios: (horarios ?? []) as BikeHorario[],
    reservasAtivas: (reservas ?? []) as BikeReserva[],
    feriadoHoje: (feriado as AcademiaFeriado | null) ?? null,
    funcionamentoHoje: (funcDia as AcademiaHorarioDia | null) ?? null,
  };
}

export async function atualizarCapacidadeBikes(capacidade: number): Promise<void> {
  const cap = Math.max(1, Math.floor(capacidade));
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.capacidade_bikes = cap;
    saveDemoDb(db);
    return;
  }

  const { error } = await supabase
    .from('academia_config')
    .upsert({ id: 1, capacidade_bikes: cap, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function reservarBike(
  alunoId: string,
  horarioId: string,
  dataAula?: string,
  sessaoTreinoId?: string
): Promise<void> {
  const dataRef = dataAula || new Date().toISOString().slice(0, 10);

  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const ativasNoHorario = db.bike_reservas.filter(
      (b) => b.status === 'ativo' && b.data_aula === dataRef && b.horario_id === horarioId
    );
    if (ativasNoHorario.length >= db.capacidade_bikes) {
      throw new Error(`LIMITE_BIKES: Todas as ${db.capacidade_bikes} bikes deste horário já estão ocupadas.`);
    }
    if (ativasNoHorario.some((b) => b.aluno_id === alunoId)) {
      throw new Error('Este aluno já está inscrito neste horário de bike.');
    }
    db.bike_reservas.push({
      id: newId(),
      aluno_id: alunoId,
      sessao_treino_id: sessaoTreinoId ?? null,
      horario_id: horarioId,
      data_aula: dataRef,
      status: 'ativo',
      created_at: new Date().toISOString(),
      finalizado_em: null,
    });
    saveDemoDb(db);
    return;
  }

  const { data: existente } = await supabase
    .from('bike_reservas')
    .select('id')
    .eq('aluno_id', alunoId)
    .eq('horario_id', horarioId)
    .eq('data_aula', dataRef)
    .eq('status', 'ativo')
    .maybeSingle();

  if (existente) {
    throw new Error('Este aluno já está inscrito neste horário de bike.');
  }

  const { error } = await supabase.from('bike_reservas').insert({
    aluno_id: alunoId,
    horario_id: horarioId,
    data_aula: dataRef,
    sessao_treino_id: sessaoTreinoId ?? null,
    status: 'ativo',
  });
  if (error) throw new Error(error.message);
}

export async function liberarBike(reservaId: string): Promise<void> {
  const agora = new Date().toISOString();
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.bike_reservas = db.bike_reservas.map((b) =>
      b.id === reservaId ? { ...b, status: 'finalizado', finalizado_em: agora } : b
    );
    saveDemoDb(db);
    return;
  }

  const { error } = await supabase
    .from('bike_reservas')
    .update({ status: 'finalizado', finalizado_em: agora })
    .eq('id', reservaId);
  if (error) throw error;
}

export async function encerrarSessaoBike(horarioId?: string, dataAula?: string): Promise<void> {
  const agora = new Date().toISOString();
  const dataRef = dataAula || agora.slice(0, 10);

  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.bike_reservas = db.bike_reservas.map((b) =>
      b.status === 'ativo' &&
      b.data_aula === dataRef &&
      (!horarioId || b.horario_id === horarioId)
        ? { ...b, status: 'finalizado', finalizado_em: agora }
        : b
    );
    saveDemoDb(db);
    return;
  }

  let query = supabase
    .from('bike_reservas')
    .update({ status: 'finalizado', finalizado_em: agora })
    .eq('status', 'ativo')
    .eq('data_aula', dataRef);

  if (horarioId) {
    query = query.eq('horario_id', horarioId);
  }

  const { error } = await query;
  if (error) throw error;
}

export async function listarHistoricoBikeAluno(
  alunoId: string,
  limit?: number
): Promise<BikeReserva[]> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const lista = db.bike_reservas
      .filter((b) => b.aluno_id === alunoId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map((b) => ({
        ...b,
        horario: db.bike_horarios.find((h) => h.id === b.horario_id),
      }));
    return limit ? lista.slice(0, limit) : lista;
  }

  let query = supabase
    .from('bike_reservas')
    .select('*, horario:bike_horarios(*)')
    .eq('aluno_id', alunoId)
    .order('created_at', { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as BikeReserva[];
}

// ============================================================================
// SEGURANÇA, CADASTRO DE USUÁRIOS E RESET DE SENHA (EDGE FUNCTIONS + TWILIO)
// ============================================================================

export async function criarUsuarioComEmail(params: {
  nome: string;
  email: string;
  telefone?: string | null;
  role: Perfil['role'];
}): Promise<{ ok: boolean; message: string }> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    const novo: Perfil = {
      id: newId(),
      nome: params.nome.trim(),
      email: params.email.trim().toLowerCase(),
      telefone: params.telefone?.trim() || null,
      role: params.role,
      ativo: true,
      em_turno: params.role === 'treinador',
      created_at: new Date().toISOString(),
    };
    db.perfis.push(novo);
    saveDemoDb(db);
    return {
      ok: true,
      message: `Usuário criado no Modo Demo. Em produção, o e-mail com link de senha é enviado para ${novo.email} via Twilio SendGrid.`,
    };
  }

  const { data, error } = await supabase.functions.invoke('admin-create-user', {
    body: params,
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);
  return {
    ok: true,
    message: `Usuário cadastrado! E-mail de definição de senha enviado para ${params.email}.`,
  };
}

export async function atualizarPerfilAdmin(
  id: string,
  payload: {
    nome: string;
    telefone: string | null;
    role: Perfil['role'];
    ativo: boolean;
  }
): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.perfis = db.perfis.map((p) => (p.id === id ? { ...p, ...payload } : p));
    saveDemoDb(db);
    return;
  }

  const { error } = await supabase.from('perfis').update(payload).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function solicitarResetSenha(email: string): Promise<string> {
  if (useDemoMode() || !supabase) {
    return 'Modo Demo: em produção, um link válido por 15 minutos é enviado para este e-mail via Twilio SendGrid.';
  }
  const { data, error } = await supabase.functions.invoke('password-reset', {
    body: { action: 'request', email },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);
  return (
    data?.message ||
    'Se o e-mail estiver cadastrado e ativo, enviaremos o link de redefinição em instantes.'
  );
}

export async function adminResetarSenhaUsuario(userId: string): Promise<string> {
  if (useDemoMode() || !supabase) {
    return 'Modo Demo: em produção, um link de reset (válido por 15 min) é disparado para o usuário via Twilio SendGrid.';
  }
  const { data, error } = await supabase.functions.invoke('password-reset', {
    body: { action: 'admin_request', userId },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);
  return data?.message || 'Link de redefinição enviado por e-mail.';
}

export async function confirmarResetSenha(
  token: string,
  newPassword: string
): Promise<string> {
  if (useDemoMode() || !supabase) {
    return 'Senha validada e redefinida com sucesso (simulação Modo Demo).';
  }
  const { data, error } = await supabase.functions.invoke('password-reset', {
    body: { action: 'confirm', token, newPassword },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);
  return data?.message || 'Senha redefinida com sucesso!';
}

export async function alterarPropriaSenha(newPassword: string): Promise<void> {
  if (useDemoMode() || !supabase) {
    return;
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}

// ============================================================================
// PERFIL DO USUÁRIO (NOME, FOTO E TROCA DE E-MAIL POR TOKEN)
// ============================================================================

export async function atualizarNomePerfil(userId: string, nome: string): Promise<void> {
  const cleanName = nome.trim();
  if (!cleanName) throw new Error('Informe um nome de exibição.');

  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.perfis = db.perfis.map((p) => (p.id === userId ? { ...p, nome: cleanName } : p));
    saveDemoDb(db);
    return;
  }

  const { error } = await supabase
    .from('perfis')
    .update({ nome: cleanName })
    .eq('id', userId);
  if (error) throw new Error(error.message);
}

export async function uploadAvatarPerfil(userId: string, file: File): Promise<string> {
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('A imagem deve ter no máximo 2 MB.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecione um arquivo de imagem válido (PNG, JPG ou WEBP).');
  }

  if (useDemoMode() || !supabase) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Falha ao ler imagem.'));
      reader.readAsDataURL(file);
    });
    const db = getDemoDb();
    db.perfis = db.perfis.map((p) =>
      p.id === userId ? { ...p, avatar_url: dataUrl } : p
    );
    saveDemoDb(db);
    return dataUrl;
  }

  const ext = file.name.split('.').pop() || 'jpg';
  const filePath = `${userId}/avatar-${Date.now()}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, { upsert: true });
  if (uploadErr) throw new Error(uploadErr.message);

  const { data: pub } = supabase.storage.from('avatars').getPublicUrl(filePath);
  const avatarUrl = pub.publicUrl;

  const { error: updErr } = await supabase
    .from('perfis')
    .update({ avatar_url: avatarUrl })
    .eq('id', userId);
  if (updErr) throw new Error(updErr.message);

  return avatarUrl;
}

export async function removerAvatarPerfil(userId: string): Promise<void> {
  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    db.perfis = db.perfis.map((p) =>
      p.id === userId ? { ...p, avatar_url: null } : p
    );
    saveDemoDb(db);
    return;
  }

  const { error } = await supabase
    .from('perfis')
    .update({ avatar_url: null })
    .eq('id', userId);
  if (error) throw new Error(error.message);
}

export async function solicitarTrocaEmail(
  userId: string,
  newEmail: string
): Promise<{ message: string; demoCode?: string }> {
  const cleanEmail = newEmail.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Informe um e-mail válido.');
  }

  if (useDemoMode() || !supabase) {
    const db = getDemoDb();
    if (db.perfis.some((p) => p.email?.toLowerCase() === cleanEmail && p.id !== userId)) {
      throw new Error('Este e-mail já está em uso por outro usuário.');
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    saveDemoEmailToken({ userId, newEmail: cleanEmail, code });
    return {
      message: `Código de verificação gerado no Modo Demo para ${cleanEmail}.`,
      demoCode: code,
    };
  }

  const { data, error } = await supabase.functions.invoke('email-change', {
    body: { action: 'request', newEmail: cleanEmail },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);
  return {
    message: data?.message || `Código de verificação enviado para ${cleanEmail}.`,
  };
}

export async function confirmarTrocaEmail(code: string): Promise<string> {
  const cleanCode = code.trim();
  if (!cleanCode) throw new Error('Informe o código de verificação.');

  if (useDemoMode() || !supabase) {
    const stored = getDemoEmailToken();
    if (!stored) throw new Error('Nenhuma solicitação de troca de e-mail encontrada.');
    if (Date.now() > stored.expiresAt) {
      clearDemoEmailToken();
      throw new Error('Código expirado. Solicite um novo.');
    }
    if (stored.code !== cleanCode) {
      throw new Error('Código inválido.');
    }
    const db = getDemoDb();
    db.perfis = db.perfis.map((p) =>
      p.id === stored.userId ? { ...p, email: stored.newEmail } : p
    );
    saveDemoDb(db);
    clearDemoEmailToken();
    return 'E-mail alterado e validado com sucesso!';
  }

  const { data, error } = await supabase.functions.invoke('email-change', {
    body: { action: 'confirm', code: cleanCode },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);
  return data?.message || 'E-mail alterado e validado com sucesso!';
}
