-- ============================================================================
-- LOGIK ERP — MIGRACIÓN: ASISTENTE LOGIK (assistant_logs)
-- Auditoría de consultas internas de solo lectura para mejorar manuales.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.assistant_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_role text,
  route_path text,
  module_detected text,
  question text NOT NULL,
  answer text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Índices para rendimiento de RLS y consultas administrativas por módulo
CREATE INDEX IF NOT EXISTS idx_assistant_logs_user_id_created_at
  ON public.assistant_logs (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_assistant_logs_module_created_at
  ON public.assistant_logs (module_detected, created_at DESC);

-- Habilitar Row Level Security (RLS)
ALTER TABLE public.assistant_logs ENABLE ROW LEVEL SECURITY;

-- 1. INSERT: Usuarios autenticados pueden registrar sus propias consultas
DROP POLICY IF EXISTS "assistant_logs_insert_authenticated" ON public.assistant_logs;
CREATE POLICY "assistant_logs_insert_authenticated"
  ON public.assistant_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id IS NULL OR user_id = (SELECT auth.uid())
  );

-- 2. SELECT (Historial propio): Usuarios autenticados solo ven sus propias consultas
DROP POLICY IF EXISTS "assistant_logs_select_own" ON public.assistant_logs;
CREATE POLICY "assistant_logs_select_own"
  ON public.assistant_logs
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid())
  );

-- 3. SELECT (Administrador): El rol Admin / Administrador puede leer todos los registros
DROP POLICY IF EXISTS "assistant_logs_select_admin" ON public.assistant_logs;
CREATE POLICY "assistant_logs_select_admin"
  ON public.assistant_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.user_permissions up
      WHERE lower(up.email) = lower(coalesce((SELECT auth.jwt() ->> 'email'), ''))
        AND up.active = true
        AND up.role IN ('Admin', 'Administrador')
    )
    OR coalesce((SELECT auth.jwt() -> 'app_metadata' ->> 'role'), '') IN ('Admin', 'Administrador')
  );
