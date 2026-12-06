-- FitMais MVP — Schema Inicial + Trigger de Limite + RLS + Realtime

-- Extensões
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Perfis de Usuários (vinculado ao auth.users)
CREATE TABLE public.perfis (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'recepcao', 'treinador')),
  ativo BOOLEAN NOT NULL DEFAULT true,
  em_turno BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Alunos
CREATE TABLE public.alunos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  cpf TEXT UNIQUE,
  telefone TEXT,
  observacoes_medicas TEXT,
  status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo', 'inadimplente')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Catálogo de Equipamentos / Exercícios
CREATE TABLE public.equipamentos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  codigo_aparelho TEXT,
  grupo_muscular TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Fichas de Treino (Plano geral do aluno)
CREATE TABLE public.fichas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  aluno_id UUID NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  objetivo TEXT,
  ativa BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Divisões da Ficha (Treino A, B, C, etc.)
CREATE TABLE public.ficha_divisoes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ficha_id UUID NOT NULL REFERENCES public.fichas(id) ON DELETE CASCADE,
  letra TEXT NOT NULL, -- Ex: 'A', 'B', 'C', 'D'
  descricao TEXT,      -- Ex: 'Peito e Tríceps'
  ordem INT NOT NULL DEFAULT 1
);

-- 6. Itens Prescritos na Divisão
CREATE TABLE public.ficha_itens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  divisao_id UUID NOT NULL REFERENCES public.ficha_divisoes(id) ON DELETE CASCADE,
  equipamento_id UUID NOT NULL REFERENCES public.equipamentos(id),
  ordem INT NOT NULL DEFAULT 1,
  series INT NOT NULL DEFAULT 3,
  repeticoes TEXT NOT NULL DEFAULT '12',
  carga_kg NUMERIC(6,2) DEFAULT 0,
  observacao TEXT
);

-- 7. Sessões de Treino (Controle em Tempo Real + Histórico)
CREATE TABLE public.sessoes_treino (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  aluno_id UUID NOT NULL REFERENCES public.alunos(id),
  treinador_id UUID NOT NULL REFERENCES public.perfis(id),
  divisao_id UUID REFERENCES public.ficha_divisoes(id), -- NULL se for 100% customizado na hora
  is_customizado BOOLEAN NOT NULL DEFAULT false,
  motivo_customizacao TEXT,
  status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'finalizado', 'cancelado')),
  inicio_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fim_em TIMESTAMPTZ
);

-- 8. Logs de Execução dos Equipamentos no Dia (Suporta Ficha Padrão e Treino Customizado)
CREATE TABLE public.sessao_itens_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sessao_id UUID NOT NULL REFERENCES public.sessoes_treino(id) ON DELETE CASCADE,
  ficha_item_id UUID REFERENCES public.ficha_itens(id), -- NULL quando adicionado na hora pelo treinador
  equipamento_id UUID NOT NULL REFERENCES public.equipamentos(id),
  ordem INT NOT NULL DEFAULT 1,
  series INT NOT NULL DEFAULT 3,
  repeticoes TEXT NOT NULL DEFAULT '12',
  carga_utilizada_kg NUMERIC(6,2) DEFAULT 0,
  observacao TEXT,
  concluido BOOLEAN NOT NULL DEFAULT false,
  concluido_em TIMESTAMPTZ
);

-- TRIGGER: Garantir máximo de 4 alunos ativos simultaneamente por treinador
CREATE OR REPLACE FUNCTION public.check_limite_alunos_treinador()
RETURNS TRIGGER AS $$
DECLARE
  total_ativos INT;
BEGIN
  IF NEW.status = 'ativo' THEN
    SELECT COUNT(*) INTO total_ativos
    FROM public.sessoes_treino
    WHERE treinador_id = NEW.treinador_id
      AND status = 'ativo'
      AND id <> COALESCE(NEW.id, uuid_nil());

    IF total_ativos >= 4 THEN
      RAISE EXCEPTION 'LIMITE_EXCEDIDO: Este treinador já atingiu o limite máximo de 4 alunos simultâneos.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_limite_alunos_treinador
BEFORE INSERT OR UPDATE ON public.sessoes_treino
FOR EACH ROW
EXECUTE FUNCTION public.check_limite_alunos_treinador();

-- Habilitar Realtime nas tabelas operacionais
ALTER PUBLICATION supabase_realtime ADD TABLE public.sessoes_treino;
ALTER PUBLICATION supabase_realtime ADD TABLE public.sessao_itens_log;
ALTER PUBLICATION supabase_realtime ADD TABLE public.perfis;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_adm_ou_recepcao()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.perfis
    WHERE id = auth.uid()
      AND role IN ('admin', 'recepcao')
      AND ativo = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

ALTER TABLE public.perfis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fichas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ficha_divisoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ficha_itens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessoes_treino ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessao_itens_log ENABLE ROW LEVEL SECURITY;

-- Perfis
CREATE POLICY "perfis_select_auth" ON public.perfis
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "perfis_update_self_or_adm" ON public.perfis
  FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.is_adm_ou_recepcao());
CREATE POLICY "perfis_insert_adm" ON public.perfis
  FOR INSERT TO authenticated
  WITH CHECK (public.is_adm_ou_recepcao());

-- Alunos
CREATE POLICY "alunos_select_auth" ON public.alunos
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "alunos_manage_adm" ON public.alunos
  FOR ALL TO authenticated
  USING (public.is_adm_ou_recepcao())
  WITH CHECK (public.is_adm_ou_recepcao());

-- Equipamentos
CREATE POLICY "equipamentos_select_auth" ON public.equipamentos
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "equipamentos_manage_adm" ON public.equipamentos
  FOR ALL TO authenticated
  USING (public.is_adm_ou_recepcao())
  WITH CHECK (public.is_adm_ou_recepcao());

-- Fichas, Divisões e Itens (Treinadores também podem salvar novas divisões customizadas)
CREATE POLICY "fichas_select_auth" ON public.fichas
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "fichas_manage_auth" ON public.fichas
  FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "ficha_divisoes_select_auth" ON public.ficha_divisoes
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "ficha_divisoes_manage_auth" ON public.ficha_divisoes
  FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "ficha_itens_select_auth" ON public.ficha_itens
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "ficha_itens_manage_auth" ON public.ficha_itens
  FOR ALL TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- Sessões de Treino
CREATE POLICY "sessoes_select_auth" ON public.sessoes_treino
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "sessoes_insert_adm" ON public.sessoes_treino
  FOR INSERT TO authenticated
  WITH CHECK (public.is_adm_ou_recepcao() OR treinador_id = auth.uid());
CREATE POLICY "sessoes_update_treinador_ou_adm" ON public.sessoes_treino
  FOR UPDATE TO authenticated
  USING (treinador_id = auth.uid() OR public.is_adm_ou_recepcao());

-- Logs da Sessão
CREATE POLICY "sessao_itens_select_auth" ON public.sessao_itens_log
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "sessao_itens_manage_auth" ON public.sessao_itens_log
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.sessoes_treino s
      WHERE s.id = sessao_id
        AND (s.treinador_id = auth.uid() OR public.is_adm_ou_recepcao())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.sessoes_treino s
      WHERE s.id = sessao_id
        AND (s.treinador_id = auth.uid() OR public.is_adm_ou_recepcao())
    )
  );
