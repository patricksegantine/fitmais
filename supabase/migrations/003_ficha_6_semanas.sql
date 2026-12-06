-- FitMais MVP — Migration 003: Ciclo de 6 semanas na Ficha de Treino

ALTER TABLE public.fichas
  ADD COLUMN IF NOT EXISTS data_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
  ADD COLUMN IF NOT EXISTS duracao_semanas INT NOT NULL DEFAULT 6 CHECK (duracao_semanas >= 1);
