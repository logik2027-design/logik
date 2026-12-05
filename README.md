# LogiK — Tecnología con criterio

Plataforma operativa unificada para venta de laptops empresariales reacondicionadas certificadas, laboratorio técnico transparente, caja/cierres, cotizaciones, garantías, reportes ejecutivos y pantalla TV Estadio en tiempo real.

## Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Estilos:** Tailwind CSS v3 — Sistema de diseño *Minimalismo Industrial Suizo* (`#FFFFFF`, `#F6F8FB`, `#0A0A0A`, `#0052FF`)
- **Base de datos, Auth, Storage y Realtime:** Supabase (`@supabase/supabase-js`)
- **Impresión:** Formatos nativos A4 (210×297mm) y Media Carta (140×216mm) vía `@media print`

## Módulos principales

- **Operación Diaria:** `/` Dashboard, `/pos` Punto de Venta (Divisas / Regular / Cashea, Tienda / Delivery / Envío, Pagos Mixtos, Parte de Pago, Obsequio \$0, Cuentas por Cobrar), `/cotizaciones` Cotizaciones con conversión 1-clic a POS, `/ventas` Caja y Cierres (Arqueo, Corte Z, cierre diario único por sede), `/clientes` Directorio por S/N.
- **Inventario y Taller:** `/inventario`, `/repuestos`, `/taller` y `/taller/[orderId]` (Kanban/Tabla, bitácora pública/interna, evidencia fotográfica en Supabase Storage), `/garantias`.
- **Gestión y Equipo:** `/comisiones` (doble escala Pasillo / Leads / Taller), `/reportes` (Resumen, Contable, Fiscal, Laboral, Auditoría Semanal y Pareto 80/20), `/configuracion` (matriz de permisos `Ver` / `Editar` por perfil).
- **Público, Pantallas e Impresión:** `/catalogo`, `/seguimiento/[code]`, `/tv-estadio` (Realtime Supabase), `/print-center`, `/brand-kit`, `/design-system`, `/login`.

## Variables de entorno

Copia `.env.example` a `.env.local` y completa tus credenciales de Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<tu-proyecto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<tu-publishable-key>
```

## Desarrollo local

```bash
npm install
npm run dev
```

## Build de producción

```bash
npm run build
npm run start
```

## Despliegue en Vercel

1. Sube este repositorio a GitHub (o ejecuta `npx vercel --prod` desde la carpeta del proyecto).
2. En **Vercel → Project Settings → Environment Variables**, agrega:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Ejecuta el deploy. Todas las rutas (21 páginas) compilan directamente sin configuración extra.

> **Nota de seguridad para producción:** Una vez creados los usuarios reales del equipo en Supabase Auth, restringe las políticas RLS de tablas internas a `TO authenticated` manteniendo acceso público únicamente en las vistas de catálogo y seguimiento de clientes.
