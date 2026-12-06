-- FitMais MVP — Migration 002: Aula de Bike (capacidade configurável + reservas com limite)

-- 1. Configuração da Capacidade de Bikes
CREATE TABLE IF NOT EXISTS public.academia_config (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  capacidade_bikes INT NOT NULL DEFAULT 15 CHECK (capacidade_bikes >= 1),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.academia_config (id, capacidade_bikes)
VALUES (1, 15)
ON CONFLICT (id) DO NOTHING;

-- 2. Reservas / Participações na Sessão de Bike Atual
CREATE TABLE IF NOT EXISTS public.bike_reservas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  aluno_id UUID NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  sessao_treino_id UUID REFERENCES public.sessoes_treino(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'finalizado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finalizado_em TIMESTAMPTZ
);

-- TRIGGER: Garantir que não ultrapasse a capacidade configurada de bikes
CREATE OR REPLACE FUNCTION public.check_limite_bikes()
RETURNS TRIGGER AS $$
DECLARE
  cap INT;
  total_ativos INT;
BEGIN
  IF NEW.status = 'ativo' THEN
    SELECT capacidade_bikes INTO cap FROM public.academia_config WHERE id = 1;
    IF cap IS NULL THEN
      cap := 15;
    END IF;

    SELECT COUNT(*) INTO total_ativos
    FROM public.bike_reservas
    WHERE status = 'ativo'
      AND id <> COALESCE(NEW.id, uuid_nil());

    IF total_ativos >= cap THEN
      RAISE EXCEPTION 'LIMITE_BIKES: Todas as % bikes da sessão já estão ocupadas.', cap;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_limite_bikes
BEFORE INSERT OR UPDATE ON public.bike_reservas
FOR EACH ROW
EXECUTE FUNCTION public.check_limite_bikes();

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.academia_config;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bike_reservas;

-- RLS
ALTER TABLE public.academia_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bike_reservas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "academia_config_select_auth" ON public.academia_config
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "academia_config_manage_adm" ON public.academia_config
  FOR ALL TO authenticated
  USING (public.is_adm_ou_recepcao())
  WITH CHECK (public.is_adm_ou_recepcao());

CREATE POLICY "bike_reservas_select_auth" ON public.bike_reservas
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "bike_reservas_manage_adm" ON public.bike_reservas
  FOR ALL TO authenticated
  USING (public.is_adm_ou_recepcao())
  WITH CHECK (public.is_adm_ou_recepcao());
