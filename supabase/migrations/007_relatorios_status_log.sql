-- FitMais MVP — Migration 007: Histórico de Status de Alunos (para métrica de Alunos Reativados)

CREATE TABLE IF NOT EXISTS public.alunos_status_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  aluno_id UUID NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  status_anterior TEXT,
  status_novo TEXT NOT NULL CHECK (status_novo IN ('ativo', 'inativo', 'inadimplente')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alunos_status_log_created ON public.alunos_status_log(created_at);
CREATE INDEX IF NOT EXISTS idx_alunos_status_log_aluno ON public.alunos_status_log(aluno_id);

CREATE OR REPLACE FUNCTION public.registrar_mudanca_status_aluno()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.alunos_status_log (aluno_id, status_anterior, status_novo)
    VALUES (NEW.id, OLD.status, NEW.status);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_alunos_status_log ON public.alunos;
CREATE TRIGGER trg_alunos_status_log
AFTER UPDATE ON public.alunos
FOR EACH ROW
EXECUTE FUNCTION public.registrar_mudanca_status_aluno();

ALTER TABLE public.alunos_status_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "alunos_status_log_select_adm" ON public.alunos_status_log
  FOR SELECT TO authenticated
  USING (public.is_adm_ou_recepcao());
