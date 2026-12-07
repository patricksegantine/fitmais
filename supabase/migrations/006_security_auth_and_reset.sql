-- FitMais MVP — Migration 006: Segurança, Proteção de Privilégios, E-mail em Perfis e Reset de Senha

-- 1. Adicionar e-mail em perfis para gestão de usuários pela administração
ALTER TABLE public.perfis
  ADD COLUMN IF NOT EXISTS email TEXT;

-- 2. Funções auxiliares de autorização
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.perfis
    WHERE id = auth.uid()
      AND role = 'admin'
      AND ativo = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_usuario_ativo()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.perfis
    WHERE id = auth.uid()
      AND ativo = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 3. Trigger anti-escalação de privilégio em perfis
-- Impede que um treinador/recepção altere seu próprio role ou status ativo via UPDATE direto
CREATE OR REPLACE FUNCTION public.proteger_campos_sensiveis_perfil()
RETURNS TRIGGER AS $$
BEGIN
  IF current_setting('request.jwt.claim.role', true) = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role OR NEW.ativo IS DISTINCT FROM OLD.ativo THEN
      RAISE EXCEPTION 'ACESSO_NEGADO: Apenas administradores podem alterar perfil ou status ativo.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_proteger_role_perfil ON public.perfis;
CREATE TRIGGER trg_proteger_role_perfil
BEFORE UPDATE ON public.perfis
FOR EACH ROW
EXECUTE FUNCTION public.proteger_campos_sensiveis_perfil();

-- 4. Endurecer RLS em perfis e fichas
DROP POLICY IF EXISTS "perfis_insert_adm" ON public.perfis;
CREATE POLICY "perfis_insert_admin_only" ON public.perfis
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "perfis_update_self_or_adm" ON public.perfis;
CREATE POLICY "perfis_update_self_or_admin" ON public.perfis
  FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "fichas_manage_auth" ON public.fichas;
CREATE POLICY "fichas_manage_active" ON public.fichas
  FOR ALL TO authenticated
  USING (public.is_usuario_ativo())
  WITH CHECK (public.is_usuario_ativo());

DROP POLICY IF EXISTS "ficha_divisoes_manage_auth" ON public.ficha_divisoes;
CREATE POLICY "ficha_divisoes_manage_active" ON public.ficha_divisoes
  FOR ALL TO authenticated
  USING (public.is_usuario_ativo())
  WITH CHECK (public.is_usuario_ativo());

DROP POLICY IF EXISTS "ficha_itens_manage_auth" ON public.ficha_itens;
CREATE POLICY "ficha_itens_manage_active" ON public.ficha_itens
  FOR ALL TO authenticated
  USING (public.is_usuario_ativo())
  WITH CHECK (public.is_usuario_ativo());

-- 5. Tabela de Tokens de Reset de Senha (acesso exclusivo via service_role / Edge Functions)
CREATE TABLE IF NOT EXISTS public.password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_hash ON public.password_reset_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user ON public.password_reset_tokens(user_id);

-- Ativa RLS sem criar policies: bloqueia totalmente anon e authenticated no PostgREST
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;
