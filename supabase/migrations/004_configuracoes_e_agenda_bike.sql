-- FitMais MVP — Migration 004: Configurações Gerais, Feriados e Agenda de Horários de Bike

-- 1. Horários de Funcionamento por Dia da Semana (0 = Domingo .. 6 = Sábado)
CREATE TABLE IF NOT EXISTS public.academia_horarios (
  dia_semana INT PRIMARY KEY CHECK (dia_semana BETWEEN 0 AND 6),
  aberto BOOLEAN NOT NULL DEFAULT true,
  hora_abertura TEXT NOT NULL DEFAULT '05:00',
  hora_fechamento TEXT NOT NULL DEFAULT '21:00'
);

INSERT INTO public.academia_horarios (dia_semana, aberto, hora_abertura, hora_fechamento) VALUES
  (0, false, '08:00', '11:00'), -- Domingo
  (1, true,  '05:00', '21:00'), -- Segunda
  (2, true,  '05:00', '21:00'), -- Terça
  (3, true,  '05:00', '21:00'), -- Quarta
  (4, true,  '05:00', '21:00'), -- Quinta
  (5, true,  '05:00', '21:00'), -- Sexta
  (6, true,  '08:00', '11:00')  -- Sábado
ON CONFLICT (dia_semana) DO NOTHING;

-- 2. Feriados
CREATE TABLE IF NOT EXISTS public.academia_feriados (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  data DATE NOT NULL UNIQUE,
  descricao TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.academia_feriados (data, descricao) VALUES
  ('2026-12-08', 'Feriado Municipal')
ON CONFLICT (data) DO NOTHING;

-- 3. Grade de Horários das Aulas de Bike
CREATE TABLE IF NOT EXISTS public.bike_horarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  horario TEXT NOT NULL, -- Ex: '06:00', '18:00'
  titulo TEXT NOT NULL DEFAULT 'Aula de Bike',
  ativo BOOLEAN NOT NULL DEFAULT true,
  ordem INT NOT NULL DEFAULT 1
);

INSERT INTO public.bike_horarios (id, horario, titulo, ativo, ordem) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb01', '06:00', 'Bike Manhã', true, 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb02', '07:30', 'Bike Express', true, 2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb03', '18:00', 'Bike Noite 1', true, 3),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb04', '19:30', 'Bike Noite 2', true, 4)
ON CONFLICT (id) DO NOTHING;

-- 4. Vincular reservas de bike a um horário e data específicos
ALTER TABLE public.bike_reservas
  ADD COLUMN IF NOT EXISTS horario_id UUID REFERENCES public.bike_horarios(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS data_aula DATE NOT NULL DEFAULT CURRENT_DATE;

-- Atualizar trigger para validar limite por (horario_id, data_aula)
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
      AND data_aula = NEW.data_aula
      AND (horario_id IS NOT DISTINCT FROM NEW.horario_id)
      AND id <> COALESCE(NEW.id, uuid_nil());

    IF total_ativos >= cap THEN
      RAISE EXCEPTION 'LIMITE_BIKES: Todas as % bikes deste horário já estão ocupadas.', cap;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Realtime & RLS
ALTER PUBLICATION supabase_realtime ADD TABLE public.academia_horarios;
ALTER PUBLICATION supabase_realtime ADD TABLE public.academia_feriados;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bike_horarios;

ALTER TABLE public.academia_horarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academia_feriados ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bike_horarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "academia_horarios_select_auth" ON public.academia_horarios FOR SELECT TO authenticated USING (true);
CREATE POLICY "academia_horarios_manage_adm" ON public.academia_horarios FOR ALL TO authenticated
  USING (public.is_adm_ou_recepcao()) WITH CHECK (public.is_adm_ou_recepcao());

CREATE POLICY "academia_feriados_select_auth" ON public.academia_feriados FOR SELECT TO authenticated USING (true);
CREATE POLICY "academia_feriados_manage_adm" ON public.academia_feriados FOR ALL TO authenticated
  USING (public.is_adm_ou_recepcao()) WITH CHECK (public.is_adm_ou_recepcao());

CREATE POLICY "bike_horarios_select_auth" ON public.bike_horarios FOR SELECT TO authenticated USING (true);
CREATE POLICY "bike_horarios_manage_adm" ON public.bike_horarios FOR ALL TO authenticated
  USING (public.is_adm_ou_recepcao()) WITH CHECK (public.is_adm_ou_recepcao());
