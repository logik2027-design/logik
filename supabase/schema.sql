-- ============================================================================
-- LOGIK — ESQUEMA OFICIAL POSTGRESQL / SUPABASE
-- Venta de laptops empresariales refurbished certificadas + Servicio Técnico
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PRODUCTOS / INVENTARIO
create table if not exists public.products (
  id text primary key,
  sku text unique not null,
  serial text,
  catalog_slug text unique,
  grade text check (grade in ('Grado A+', 'Grado A', 'Empresarial')),
  name text not null,
  category text not null check (category in ('Laptops', 'Almacenamiento', 'Memoria RAM', 'Energía', 'Servicios')),
  price_usd numeric(10,2) not null default 0,
  stock integer not null default 0,
  min_stock integer not null default 2,
  created_at timestamptz not null default now()
);

-- 2. VENTAS / POS
create table if not exists public.sales (
  id text primary key,
  invoice text unique not null,
  customer text not null,
  items_count integer not null default 1,
  payment_method text not null,
  status text not null check (status in ('Pagado', 'Pendiente', 'Cashea', 'Anulado', 'En Taller')),
  total_usd numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

-- 3. ÓRDENES DE SERVICIO TÉCNICO (TALLER)
create table if not exists public.workshop_orders (
  id text primary key, -- ej. LGK-ST-0148
  folio text unique not null, -- ej. #LGK-ST-0148
  status text not null check (
    status in (
      'Recibido',
      'En Diagnóstico',
      'Esperando Aprobación',
      'En Reparación',
      'Control de Calidad',
      'Listo para Entrega',
      'Entregado'
    )
  ),
  priority text not null default 'Normal' check (priority in ('Urgente', 'Normal')),
  technician_name text not null,
  technician_initials text not null,
  customer jsonb not null,
  device jsonb not null,
  accessories jsonb not null,
  aesthetic_notes text not null default '',
  reported_issue text not null,
  diagnostic_cost numeric(10,2) not null default 15,
  estimated_response_date text not null default 'En 24h',
  quote_lines jsonb not null default '[]'::jsonb,
  quote_approved boolean not null default false,
  quote_approved_at text,
  timeline jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Índices útiles
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_sales_created_at on public.sales (created_at desc);
create index if not exists idx_workshop_orders_status on public.workshop_orders (status);
create index if not exists idx_workshop_orders_created_at on public.workshop_orders (created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Nota: Estas políticas permiten operar inmediatamente con la anon key en fase
-- MVP / desarrollo. Cuando actives Supabase Auth con roles (Admin/Técnico/Cajero),
-- restringe INSERT/UPDATE/DELETE a usuarios autenticados.
-- ============================================================================
alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.workshop_orders enable row level security;

drop policy if exists "products_all_anon" on public.products;
create policy "products_all_anon" on public.products
  for all using (true) with check (true);

drop policy if exists "sales_all_anon" on public.sales;
create policy "sales_all_anon" on public.sales
  for all using (true) with check (true);

drop policy if exists "workshop_orders_all_anon" on public.workshop_orders;
create policy "workshop_orders_all_anon" on public.workshop_orders
  for all using (true) with check (true);
