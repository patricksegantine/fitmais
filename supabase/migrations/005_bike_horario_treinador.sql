-- FitMais MVP — Migration 005: Treinador responsável por seção/horário de Bike

ALTER TABLE public.bike_horarios
  ADD COLUMN IF NOT EXISTS treinador_id UUID REFERENCES public.perfis(id) ON DELETE SET NULL;
