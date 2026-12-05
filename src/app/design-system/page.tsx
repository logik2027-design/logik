import { Search, CreditCard, Trash2, Check } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";

const COLOR_TOKENS = [
  { name: "--bg-app", hex: "#F6F8FB", role: "Fondo principal de la app" },
  { name: "--bg-surface", hex: "#FFFFFF", role: "Tarjetas y modales" },
  { name: "--bg-subtle", hex: "#F1F5F9", role: "Totales y áreas secundarias" },
  { name: "--bg-sidebar", hex: "#0F172A", role: "Sidebar de navegación" },
  { name: "--brand-primary", hex: "#4F46E5", role: "Acento Índigo Eléctrico" },
  { name: "--brand-hover", hex: "#4338CA", role: "Hover primario" },
  { name: "--brand-soft", hex: "#EEF2FF", role: "Selección activa y chips" },
  { name: "--border-default", hex: "#E2E8F0", role: "Borde estándar" },
];

export default function DesignSystemPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1>Sistema de Diseño — Retail Dinámico</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Tokens visuales, jerarquía tipográfica y biblioteca base de componentes
          para operación POS y administrativa.
        </p>
      </div>

      {/* Color Tokens */}
      <Card padding="lg">
        <CardHeader className="px-0 pt-0">
          <div>
            <CardTitle>1. Paleta de Colores y Tokens</CardTitle>
            <CardDescription>
              Definidos en globals.css y tailwind.config.ts
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COLOR_TOKENS.map((token) => (
            <div
              key={token.name}
              className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] p-3"
            >
              <div
                className="h-10 w-10 shrink-0 rounded-xl border border-slate-200/80"
                style={{ backgroundColor: token.hex }}
              />
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-semibold text-[#0F172A]">
                  {token.name}
                </p>
                <p className="font-mono text-[11px] text-[#475569]">
                  {token.hex}
                </p>
                <p className="truncate text-[11px] text-[#94A3B8]">
                  {token.role}
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Typography & Badges */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="lg">
          <CardHeader className="px-0 pt-0">
            <div>
              <CardTitle>2. Tipografía y Jerarquía Numérica</CardTitle>
              <CardDescription>
                Plus Jakarta Sans (UI) + JetBrains Mono / tabular-nums
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <span className="field-label">Título de Página (h1 · 24px)</span>
              <h1>Gestión de Mostrador</h1>
            </div>
            <div className="space-y-1">
              <span className="field-label">Título de Tarjeta (h2 · 16px)</span>
              <h2>Resumen de Operaciones</h2>
            </div>
            <div className="space-y-1">
              <span className="field-label">Monto KPI / Total POS (30px)</span>
              <p className="kpi-amount">$1,482.90</p>
            </div>
            <div className="space-y-1">
              <span className="field-label">SKU / Código Monoespaciado</span>
              <p className="sku-code">SKU-AUD-104 · Tasa 48.65 VES/USD</p>
            </div>
          </CardContent>
        </Card>

        <Card padding="lg">
          <CardHeader className="px-0 pt-0">
            <div>
              <CardTitle>3. Badges de Estado POS</CardTitle>
              <CardDescription>
                Fondo pastel + texto oscuro + borde 1px + punto indicador
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap gap-2.5">
              <Badge variant="success">Pagado</Badge>
              <Badge variant="success">Stock OK</Badge>
              <Badge variant="warning">Pendiente</Badge>
              <Badge variant="warning">En Taller</Badge>
              <Badge variant="warning">Stock Bajo</Badge>
              <Badge variant="danger">Anulado</Badge>
              <Badge variant="danger">Sin Stock</Badge>
              <Badge variant="info">Cashea</Badge>
              <Badge variant="info">Transferencia</Badge>
              <Badge variant="brand">Activo</Badge>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-100">
              <span className="field-label block">Botones (h-10 / h-12)</span>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="primary" size="lg">
                  <CreditCard className="h-4 w-4" />
                  Cobrar Venta (h-12)
                </Button>
                <Button variant="primary">
                  <Check className="h-4 w-4" />
                  Primary
                </Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">
                  <Trash2 className="h-4 w-4" />
                  Danger
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inputs & Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="lg" className="space-y-4">
          <CardHeader className="px-0 pt-0 pb-1">
            <div>
              <CardTitle>4. Inputs y Buscadores POS</CardTitle>
              <CardDescription>
                Altura h-10 estándar y h-11 para búsqueda rápida de SKU
              </CardDescription>
            </div>
          </CardHeader>
          <Input
            label="Buscador de Productos / SKU (h-11)"
            inputSize="search"
            placeholder="Escanea código de barras o escribe SKU..."
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Input
            label="Nombre del Cliente (h-10)"
            placeholder="Ej. María Fernanda Rojas"
            hint="Se imprimirá en el encabezado de la factura."
          />
        </Card>

        <div className="space-y-3 min-w-0">
          <div>
            <h2>5. Tabla de Datos (Alineación Numérica)</h2>
            <p className="text-xs text-[#475569]">
              Columnas de dinero alineadas a la derecha con tabular-nums.
            </p>
          </div>
          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead numeric>Precio</TableHead>
                  <TableHead numeric>Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="sku-code font-semibold text-[#0F172A]">
                    SKU-AUD-104
                  </TableCell>
                  <TableCell>
                    <Badge variant="success">Pagado</Badge>
                  </TableCell>
                  <TableCell numeric>$89.90</TableCell>
                  <TableCell numeric>$179.80</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="sku-code font-semibold text-[#0F172A]">
                    SKU-PHN-312
                  </TableCell>
                  <TableCell>
                    <Badge variant="info">Cashea</Badge>
                  </TableCell>
                  <TableCell numeric>$349.00</TableCell>
                  <TableCell numeric>$349.00</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      </div>
    </div>
  );
}
