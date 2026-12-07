-- FitMais MVP — Migration 009: Telefone em Perfis

ALTER TABLE public.perfis
  ADD COLUMN IF NOT EXISTS telefone TEXT;
