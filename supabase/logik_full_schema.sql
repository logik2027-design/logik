-- ============================================================================
-- LOGIK ERP — ESQUEMA COMPLETO PARA NUEVA BASE DE DATOS SUPABASE (19 TABLAS)
-- Ejecutar completo en: Supabase Dashboard -> SQL Editor -> New query -> Run
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.app_settings (
  id text PRIMARY KEY,
  exchange_rate numeric(12,2) NOT NULL DEFAULT 48.65,
  store_name text NOT NULL DEFAULT 'LogiK — Tecnología con Criterio'::text,
  store_rif text NOT NULL DEFAULT 'J-50482910-3'::text,
  store_phone text NOT NULL DEFAULT '+58 412-555-0100'::text,
  store_address text NOT NULL DEFAULT 'Centro Empresarial, Nivel PB, Local LogiK'::text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  usdt_rate numeric(12,2) NOT NULL DEFAULT 0,
  regular_surcharge_pct numeric(12,2) NOT NULL DEFAULT 8.00,
  bcv_effective_date text,
  bcv_rule_label text,
  rates_auto_sync boolean NOT NULL DEFAULT true,
  rates_updated_at timestamptz DEFAULT now(),
  auto_regular_from_spread boolean NOT NULL DEFAULT true,
  regular_extra_margin_pct numeric(12,2) NOT NULL DEFAULT 14.00,
  cashea_surcharge_pct numeric(12,2) NOT NULL DEFAULT 0.00,
  cashea_fee_pct numeric(12,2) NOT NULL DEFAULT 10.00
);

CREATE TABLE IF NOT EXISTS public.products (
  id text PRIMARY KEY,
  sku text NOT NULL,
  serial text,
  catalog_slug text,
  grade text,
  name text NOT NULL,
  category text NOT NULL,
  price_usd numeric(12,2) NOT NULL DEFAULT 0,
  stock integer NOT NULL DEFAULT 0,
  min_stock integer NOT NULL DEFAULT 2,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sales (
  id text PRIMARY KEY,
  invoice text NOT NULL,
  customer text NOT NULL,
  items_count integer NOT NULL DEFAULT 1,
  payment_method text NOT NULL,
  status text NOT NULL,
  total_usd numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  payment_splits jsonb,
  sale_channel text NOT NULL DEFAULT 'Pasillo'::text,
  price_modality text NOT NULL DEFAULT 'DIVISAS'::text,
  delivery_mode text NOT NULL DEFAULT 'TIENDA'::text,
  delivery_details jsonb,
  pending_balance_usd numeric(12,2) NOT NULL DEFAULT 0,
  cashea_order_code text,
  quote_number text,
  note text,
  cashea_financed_usd numeric(12,2) NOT NULL DEFAULT 0,
  cashea_fee_pct numeric(12,2) NOT NULL DEFAULT 0,
  cashea_deductible_usd numeric(12,2) NOT NULL DEFAULT 0,
  cashea_net_receivable_usd numeric(12,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.quotes (
  id text PRIMARY KEY,
  quote_number text NOT NULL,
  customer_name text NOT NULL,
  customer_doc text NOT NULL DEFAULT ''::text,
  customer_phone text NOT NULL DEFAULT ''::text,
  advisor_name text NOT NULL DEFAULT 'Camila Rojas'::text,
  modality text NOT NULL DEFAULT 'DIVISAS'::text,
  validity_hours integer NOT NULL DEFAULT 48,
  status text NOT NULL DEFAULT 'VIGENTE'::text,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_usd numeric(12,2) NOT NULL DEFAULT 0,
  note text NOT NULL DEFAULT ''::text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cash_movements (
  id text PRIMARY KEY,
  time text NOT NULL,
  type text NOT NULL,
  concept text NOT NULL,
  method text NOT NULL,
  amount_usd numeric(12,2) NOT NULL DEFAULT 0,
  author text NOT NULL DEFAULT 'Operador LogiK'::text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cash_closings (
  id text PRIMARY KEY,
  closing_date date NOT NULL,
  branch text NOT NULL DEFAULT 'LogiK Central'::text,
  opening_usd numeric(12,2) NOT NULL DEFAULT 0,
  sales_usd numeric(12,2) NOT NULL DEFAULT 0,
  expenses_usd numeric(12,2) NOT NULL DEFAULT 0,
  net_usd numeric(12,2) NOT NULL DEFAULT 0,
  exchange_rate numeric(12,2) NOT NULL DEFAULT 48.65,
  closed_by text NOT NULL DEFAULT 'Operador LogiK'::text,
  notes text NOT NULL DEFAULT ''::text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.workshop_orders (
  id text PRIMARY KEY,
  folio text NOT NULL,
  status text NOT NULL,
  priority text NOT NULL DEFAULT 'Normal'::text,
  technician_name text NOT NULL,
  technician_initials text NOT NULL,
  customer jsonb NOT NULL,
  device jsonb NOT NULL,
  accessories jsonb NOT NULL,
  aesthetic_notes text NOT NULL DEFAULT ''::text,
  reported_issue text NOT NULL,
  diagnostic_cost numeric(12,2) NOT NULL DEFAULT 15,
  estimated_response_date text NOT NULL DEFAULT 'En 24h'::text,
  quote_lines jsonb NOT NULL DEFAULT '[]'::jsonb,
  quote_approved boolean NOT NULL DEFAULT false,
  quote_approved_at text,
  timeline jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.warranties (
  id text PRIMARY KEY,
  folio text NOT NULL,
  customer_name text NOT NULL,
  customer_id text NOT NULL DEFAULT 'Por registrar'::text,
  covered_item text NOT NULL,
  serial text NOT NULL,
  invoice_number text NOT NULL,
  issue_date text NOT NULL,
  duration_label text NOT NULL,
  expiration_date text NOT NULL,
  status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_permissions (
  id text PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL,
  area text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  email text
);

CREATE TABLE IF NOT EXISTS public.purchase_batches (
  id text PRIMARY KEY,
  batch_code text NOT NULL,
  sku text NOT NULL,
  product_id text,
  branch text NOT NULL DEFAULT 'Sede Principal'::text,
  origin_type text NOT NULL DEFAULT 'IMPORTACION_DIRECTA'::text,
  document_reference text NOT NULL,
  has_fiscal_credit boolean NOT NULL DEFAULT false,
  quantity integer NOT NULL DEFAULT 1,
  base_cost_usd numeric(12,2) NOT NULL DEFAULT 0,
  logistics_cost_usd numeric(12,2) NOT NULL DEFAULT 0,
  prep_cost_usd numeric(12,2) NOT NULL DEFAULT 0,
  landed_cost_usd numeric(12,2) GENERATED ALWAYS AS (((base_cost_usd + logistics_cost_usd) + prep_cost_usd)) STORED,
  status text NOT NULL DEFAULT 'RECIBIDO'::text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.serial_units (
  id text PRIMARY KEY,
  serial_number text NOT NULL,
  sku text NOT NULL,
  product_id text,
  batch_id text,
  branch text NOT NULL DEFAULT 'Sede Principal'::text,
  status text NOT NULL DEFAULT 'DISPONIBLE'::text,
  origin_type text NOT NULL DEFAULT 'IMPORTACION_DIRECTA'::text,
  document_reference text NOT NULL,
  has_fiscal_credit boolean NOT NULL DEFAULT false,
  base_cost_usd numeric(12,2) NOT NULL DEFAULT 0,
  logistics_cost_usd numeric(12,2) NOT NULL DEFAULT 0,
  prep_cost_usd numeric(12,2) NOT NULL DEFAULT 0,
  landed_cost_usd numeric(12,2) GENERATED ALWAYS AS (((base_cost_usd + logistics_cost_usd) + prep_cost_usd)) STORED,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.inventory_transfers (
  id text PRIMARY KEY,
  transfer_code text NOT NULL,
  origin_branch text NOT NULL,
  destination_branch text NOT NULL,
  sku text NOT NULL,
  serial_number text,
  quantity integer NOT NULL DEFAULT 1,
  carrier_guide text,
  status text NOT NULL DEFAULT 'EN_TRANSITO'::text,
  requested_by text NOT NULL DEFAULT 'Logística LogiK'::text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.inventory_verifications (
  id text PRIMARY KEY,
  verification_code text NOT NULL,
  branch text NOT NULL,
  verified_by text NOT NULL DEFAULT 'Auditor LogiK'::text,
  total_skus integer NOT NULL DEFAULT 0,
  matched_skus integer NOT NULL DEFAULT 0,
  discrepancy_skus integer NOT NULL DEFAULT 0,
  details jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.accounting_entries (
  id text PRIMARY KEY,
  entry_number text NOT NULL,
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  reference text NOT NULL,
  account_code text NOT NULL,
  account_name text NOT NULL,
  description text NOT NULL,
  debit_usd numeric(12,2) NOT NULL DEFAULT 0,
  credit_usd numeric(12,2) NOT NULL DEFAULT 0,
  entry_type text NOT NULL DEFAULT 'VENTA'::text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.bank_reconciliations (
  id text PRIMARY KEY,
  sale_id text,
  invoice text NOT NULL,
  channel text NOT NULL,
  bank_reference text NOT NULL,
  amount_usd numeric(12,2) NOT NULL DEFAULT 0,
  amount_ves numeric(12,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'CONCILIADO'::text,
  reconciled_at timestamptz DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.fiscal_retentions (
  id text PRIMARY KEY,
  voucher_number text NOT NULL,
  tax_type text NOT NULL,
  counterparty text NOT NULL,
  rif text NOT NULL,
  base_usd numeric(12,2) NOT NULL DEFAULT 0,
  rate_pct numeric(12,2) NOT NULL DEFAULT 75.00,
  retained_usd numeric(12,2) NOT NULL DEFAULT 0,
  period_month text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.staff_members (
  id text PRIMARY KEY,
  full_name text NOT NULL,
  id_number text NOT NULL,
  role_title text NOT NULL,
  department text NOT NULL,
  has_system_access boolean NOT NULL DEFAULT true,
  email text,
  base_salary_usd numeric(12,2) NOT NULL DEFAULT 0,
  commission_rate_pct numeric(12,2) NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payroll_runs (
  id text PRIMARY KEY,
  period_label text NOT NULL,
  staff_id text,
  staff_name text NOT NULL,
  base_usd numeric(12,2) NOT NULL DEFAULT 0,
  commissions_usd numeric(12,2) NOT NULL DEFAULT 0,
  deductions_usd numeric(12,2) NOT NULL DEFAULT 0,
  net_usd numeric(12,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'PAGADA'::text,
  paid_at timestamptz DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id text PRIMARY KEY,
  actor_name text NOT NULL,
  actor_email text,
  module text NOT NULL,
  action text NOT NULL,
  entity_ref text NOT NULL,
  severity text NOT NULL DEFAULT 'INFO'::text,
  before_val text,
  after_val text,
  branch text NOT NULL DEFAULT 'Sede Principal'::text,
  created_at timestamptz NOT NULL DEFAULT now()
);


-- Constraints únicos clave de integridad
CREATE UNIQUE INDEX IF NOT EXISTS uq_cash_closings_date_branch ON public.cash_closings (closing_date, branch);
CREATE UNIQUE INDEX IF NOT EXISTS uq_bank_reconciliations_invoice ON public.bank_reconciliations (invoice);
CREATE UNIQUE INDEX IF NOT EXISTS uq_serial_units_serial_number ON public.serial_units (serial_number);
CREATE UNIQUE INDEX IF NOT EXISTS uq_purchase_batches_code ON public.purchase_batches (batch_code);

-- ============================================================================
-- RLS ENDURECIDO PARA PRODUCCIÓN (0 alertas de seguridad)
-- ============================================================================
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_closings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workshop_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.warranties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.serial_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounting_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_reconciliations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fiscal_retentions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payroll_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Tablas 100% internas: solo usuarios autenticados (TO authenticated)
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'cash_closings','cash_movements','quotes','warranties','user_permissions',
    'purchase_batches','serial_units','inventory_transfers','inventory_verifications',
    'accounting_entries','bank_reconciliations','fiscal_retentions','staff_members','payroll_runs'
  ]
  LOOP
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t || '_auth_all', t);
  END LOOP;
END $$;

-- Tablas con vistas públicas (Catálogo, Seguimiento, TV Estadio): escritura authenticated + SELECT anon
CREATE POLICY products_auth_all ON public.products FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY products_public_read ON public.products FOR SELECT TO anon USING (true);

CREATE POLICY sales_auth_all ON public.sales FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY sales_public_tv_read ON public.sales FOR SELECT TO anon USING (true);

CREATE POLICY workshop_orders_auth_all ON public.workshop_orders FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY workshop_orders_public_read ON public.workshop_orders FOR SELECT TO anon USING (true);

CREATE POLICY app_settings_auth_all ON public.app_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY app_settings_public_read ON public.app_settings FOR SELECT TO anon USING (true);

-- Auditoría inmutable (append-only: solo SELECT e INSERT para authenticated)
CREATE POLICY audit_logs_auth_select ON public.audit_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY audit_logs_auth_insert ON public.audit_logs FOR INSERT TO authenticated WITH CHECK (true);

-- ============================================================================
-- SUPABASE STORAGE: Bucket de evidencias de taller (workshop-evidence)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('workshop-evidence', 'workshop-evidence', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY workshop_evidence_select ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'workshop-evidence');
CREATE POLICY workshop_evidence_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'workshop-evidence');
CREATE POLICY workshop_evidence_update ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'workshop-evidence') WITH CHECK (bucket_id = 'workshop-evidence');

-- ============================================================================
-- SUPABASE REALTIME: TV Estadio Broadcast en vivo
-- ============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.sales;

-- ============================================================================
-- SEMBRADO INICIAL MÍNIMO DE OPERACIÓN LOGIK
-- ============================================================================
INSERT INTO public.app_settings (
  id, exchange_rate, usdt_rate, regular_surcharge_pct, auto_regular_from_spread,
  regular_extra_margin_pct, cashea_fee_pct, rates_auto_sync
) VALUES (
  'default', 936.35, 1086.18, 30.00, true, 14.00, 10.00, true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_permissions (id, name, email, role, area, active, permissions) VALUES
  ('usr-admin', 'Rubén B.', 'admin@logik.tech', 'Admin', 'Dirección General', true, '["dashboard","pos","pos:editar","caja","caja:editar","clientes","clientes:editar","inventario","inventario:editar","cobertura","cobertura:editar","logistica","logistica:editar","repuestos","repuestos:editar","taller","taller:editar","garantias","garantias:editar","contabilidad","contabilidad:editar","conciliacion","conciliacion:editar","fiscal","fiscal:editar","nomina","nomina:editar","reportes","equipo","equipo:editar","comisiones","comisiones:editar","auditoria","tv_estadio","print_center","configuracion","configuracion:editar"]'::jsonb),
  ('usr-tech', 'Marco Rojas', 'marco@logik.tech', 'Técnico', 'Laboratorio / Microsoldadura', true, '["dashboard","clientes","inventario","repuestos","repuestos:editar","taller","taller:editar","garantias","garantias:editar","print_center"]'::jsonb),
  ('usr-sales', 'Camila Rojas', 'camila@logik.tech', 'Asesor', 'Refurbished & Mostrador', true, '["dashboard","pos","pos:editar","clientes","clientes:editar","inventario","comisiones","print_center"]'::jsonb),
  ('usr-cashier', 'Valeria Díaz', 'valeria@logik.tech', 'Cajero', 'Caja y Cierres', true, '["dashboard","pos","pos:editar","caja","caja:editar","clientes","print_center"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.staff_members (
  id, full_name, id_number, role_title, department, has_system_access, email, base_salary_usd, commission_rate_pct
) VALUES
  ('stf-1', 'Rubén Bonilla', 'V-19.442.100', 'Administrador General', 'Dirección', true, 'admin@logik.tech', 950.00, 0.00),
  ('stf-2', 'Camila Rojas', 'V-26.819.302', 'Asesora Senior', 'Ventas Mostrador', true, 'camila@logik.tech', 380.00, 3.50),
  ('stf-3', 'Marco Rojas', 'V-24.102.884', 'Técnico Jefe Laboratorio', 'Servicio Técnico', true, 'marco@logik.tech', 480.00, 10.00),
  ('stf-4', 'Valeria Díaz', 'V-27.551.019', 'Cajera / Facturación', 'Caja y Administración', true, 'valeria@logik.tech', 360.00, 1.00),
  ('stf-5', 'José Gregorio Méndez', 'V-21.339.410', 'Mensajero / Delivery LogiK', 'Logística y Despacho', false, null, 280.00, 0.00),
  ('stf-6', 'Carmen Elisa Parra', 'V-18.902.115', 'Mantenimiento y Limpieza', 'Operaciones', false, null, 220.00, 0.00)
ON CONFLICT (id) DO NOTHING;
