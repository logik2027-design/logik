"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  FileText,
  Wallet,
  Users,
  Laptop,
  Cpu,
  Wrench,
  ShieldCheck,
  Award,
  BarChart3,
  Tv,
  Printer,
  Settings,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  LogOut,
  Plus,
  BookOpen,
  Building2,
  Truck,
  Landmark,
  Scale,
  Receipt,
  BadgeDollarSign,
  UserCheck,
  Activity,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { LogikLogo } from "@/components/brand/LogikLogo";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { LogikAssistantWidget } from "@/components/assistant/LogikAssistantWidget";
import { AuthProvider, useAuth } from "@/components/auth/AuthProvider";
import { WorkshopProvider } from "@/components/taller/WorkshopProvider";
import {
  LOGIK_BRANCHES,
  StoreProvider,
  useStore,
} from "@/components/store/StoreProvider";
import {
  PermissionsProvider,
  usePermissions,
  type LogikModuleKey,
} from "@/lib/permissions";
import { isSupabaseConfigured } from "@/lib/supabase";

interface NavItem {
  href: string;
  label: string;
  moduleKey: LogikModuleKey;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Dirección y Operación",
    items: [
      { href: "/", label: "Panel Ejecutivo", moduleKey: "dashboard", icon: LayoutDashboard },
      { href: "/pos", label: "Punto de Venta (POS)", moduleKey: "pos", icon: ShoppingCart, badge: "POS" },
      { href: "/cotizaciones", label: "Cotizaciones", moduleKey: "pos", icon: FileText },
      { href: "/ventas", label: "Caja y Arqueo", moduleKey: "caja", icon: Wallet },
      { href: "/clientes", label: "Clientes", moduleKey: "clientes", icon: Users },
    ],
  },
  {
    title: "Inventario, Logística y Taller",
    items: [
      { href: "/inventario", label: "Inventario Refurbished", moduleKey: "inventario", icon: Laptop },
      { href: "/inventario/cobertura", label: "Cobertura y Compras", moduleKey: "cobertura", icon: ShieldCheck, badge: "FISCAL" },
      { href: "/logistica", label: "Logística y Carga Masiva", moduleKey: "logistica", icon: Truck },
      { href: "/repuestos", label: "Accesorios y Repuestos", moduleKey: "repuestos", icon: Cpu },
      { href: "/taller", label: "Servicio Técnico", moduleKey: "taller", icon: Wrench, badge: "LAB" },
      { href: "/garantias", label: "Garantías", moduleKey: "garantias", icon: ShieldCheck },
    ],
  },
  {
    title: "Finanzas, Contabilidad y Fiscal",
    items: [
      { href: "/finanzas/contabilidad", label: "Contabilidad y Tesorería", moduleKey: "contabilidad", icon: Landmark },
      { href: "/finanzas/conciliacion", label: "Conciliación Bancaria", moduleKey: "conciliacion", icon: Scale },
      { href: "/finanzas/fiscal", label: "Gestión Fiscal (VE)", moduleKey: "fiscal", icon: Receipt },
      { href: "/finanzas/nomina", label: "Nómina", moduleKey: "nomina", icon: BadgeDollarSign },
      { href: "/reportes", label: "Reportes y CxC / Cashea", moduleKey: "reportes", icon: BarChart3 },
    ],
  },
  {
    title: "Equipo, Seguridad y Auditoría",
    items: [
      { href: "/equipo", label: "Personal y Accesos", moduleKey: "equipo", icon: UserCheck },
      { href: "/comisiones", label: "Asesores y Comisiones", moduleKey: "comisiones", icon: Award },
      { href: "/auditoria", label: "Motor de Auditoría", moduleKey: "auditoria", icon: Activity },
    ],
  },
  {
    title: "Pantallas, Impresión y Sistema",
    items: [
      { href: "/tv-estadio", label: "TV Estadio Broadcast", moduleKey: "tv_estadio", icon: Tv, badge: "LIVE" },
      { href: "/print-center", label: "Centro de Impresión", moduleKey: "print_center", icon: Printer, badge: "PDF" },
      { href: "/print-center/etiquetas", label: "Etiquetas SKU / S/N", moduleKey: "print_center", icon: Tag },
      { href: "/configuracion", label: "Configuración", moduleKey: "configuracion", icon: Settings },
    ],
  },
];

interface QuickActionItem {
  href: string;
  label: string;
  description: string;
  moduleKey?: LogikModuleKey;
  icon: React.ComponentType<{ className?: string }>;
  external?: boolean;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    href: "/pos",
    label: "Nueva Venta (POS)",
    description: "Facturar equipo, accesorio o servicio",
    moduleKey: "pos",
    icon: ShoppingCart,
  },
  {
    href: "/ventas",
    label: "Ventas y Caja",
    description: "Facturas, flujo por método y cierre",
    moduleKey: "caja",
    icon: Wallet,
  },
  {
    href: "/inventario",
    label: "Inventario",
    description: "Stock, seriales y nuevos equipos",
    moduleKey: "inventario",
    icon: Laptop,
  },
  {
    href: "/catalogo",
    label: "Catálogo Web",
    description: "Vista pública de equipos certificados",
    icon: BookOpen,
    external: true,
  },
  {
    href: "/clientes",
    label: "Clientes",
    description: "Directorio, historial y seriales S/N",
    moduleKey: "clientes",
    icon: Users,
  },
  {
    href: "/taller",
    label: "Taller / Laboratorio",
    description: "Órdenes de servicio y diagnóstico",
    moduleKey: "taller",
    icon: Wrench,
  },
  {
    href: "/comisiones",
    label: "Comisiones",
    description: "Liquidación y metas por asesor",
    moduleKey: "comisiones",
    icon: Award,
  },
  {
    href: "/reportes",
    label: "Reportes",
    description: "CxC, Cashea, fiscal y auditoría",
    moduleKey: "reportes",
    icon: BarChart3,
  },
];

function InnerAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();
  const {
    activeBranch,
    setActiveBranch,
    exchangeRate,
    usdtRate,
    regularSurchargePct,
    bcvEffectiveDate,
    isSyncingRates,
    refreshRates,
  } = useStore();
  const { currentUser, canView } = usePermissions();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = React.useState(false);
  const quickMenuRef = React.useRef<HTMLDivElement>(null);

  const visibleQuickActions = React.useMemo(
    () =>
      QUICK_ACTIONS.filter(
        (item) => !item.moduleKey || canView(item.moduleKey)
      ),
    [canView]
  );

  React.useEffect(() => {
    setMobileMenuOpen(false);
    setQuickMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!quickMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        quickMenuRef.current &&
        !quickMenuRef.current.contains(event.target as Node)
      ) {
        setQuickMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setQuickMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [quickMenuOpen]);

  const isPublicExperience =
    pathname.startsWith("/login") ||
    pathname.startsWith("/seguimiento") ||
    pathname.startsWith("/catalogo") ||
    pathname.startsWith("/tv-estadio");

  React.useEffect(() => {
    if (!isPublicExperience && !authLoading && !user) {
      router.replace("/login");
    }
  }, [isPublicExperience, authLoading, user, router]);

  if (isPublicExperience) {
    return <>{children}</>;
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center">
        <div className="text-center space-y-3">
          <LogikLogo theme="light" size="md" showAccentRule />
          <p className="font-mono text-xs text-[#475569]">
            Verificando sesión segura...
          </p>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#090D0B] text-slate-200 border-r border-[#1F2933]">
      {/* Brand Header */}
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-[#1F2933] px-4">
        <Link href="/" className="flex items-center min-w-0">
          <LogikLogo theme="dark" size="md" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-[#12171A] hover:text-white lg:hidden"
          aria-label="Cerrar menú"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Selector compacto de Sede / Depósito */}
      <div className="shrink-0 border-b border-[#1F2933] px-3.5 py-2.5">
        <div className="flex items-center gap-2 rounded-xl border border-[#1F2933] bg-[#12171A] px-2.5 py-1.5">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-[#0047FF]" />
          <select
            value={activeBranch}
            onChange={(e) => setActiveBranch(e.target.value)}
            aria-label="Sede o Depósito activo"
            className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none"
          >
            {LOGIK_BRANCHES.map((branch) => (
              <option key={branch} value={branch} className="bg-[#090D0B] text-white">
                {branch === "Consolidada" ? "Todas las Sedes" : branch}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 5 Unified Navigation Groups filtered by Granular Permissions */}
      <nav
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
        aria-label="Navegación principal LogiK"
      >
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((it) =>
            canView(it.moduleKey)
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title} className="space-y-1">
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                {group.title}
              </p>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/" ||
                  item.href === "/inventario" ||
                  item.href === "/print-center"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition-all duration-150",
                      isActive
                        ? "bg-[#0047FF] text-white font-semibold"
                        : "text-slate-300 hover:bg-[#12171A] hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive
                            ? "text-white"
                            : "text-slate-400 group-hover:text-slate-200"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span
                        className={cn(
                          "rounded-md px-1.5 py-0.5 font-mono text-[9.5px] font-bold tracking-wider shrink-0",
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-[#12171A] text-slate-300 border border-[#1F2933]"
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : isActive ? (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                    ) : null}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer: Caja + Tasa BCV + Supabase + Catálogo Público */}
      <div className="shrink-0 border-t border-[#1F2933] p-3.5 space-y-2.5">
        <div className="rounded-xl bg-[#12171A] border border-[#1F2933] p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Caja #01
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Abierta
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 pt-1 border-t border-[#1F2933]">
            <span className="text-[11px] text-slate-400">
              BCV{" "}
              {bcvEffectiveDate ? (
                <span className="font-mono text-[9.5px] text-slate-500">
                  ({bcvEffectiveDate.slice(5)})
                </span>
              ) : null}
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-white">
              Bs. {exchangeRate.toFixed(2)}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 pt-1 border-t border-[#1F2933]">
            <span className="text-[11px] text-slate-400">
              USDT{" "}
              <span className="font-mono text-[9.5px] text-[#0047FF]">
                · Reg +{regularSurchargePct}%
              </span>
            </span>
            <button
              type="button"
              onClick={() => void refreshRates()}
              title="Sincronizar tasas BCV y USDT ahora"
              className="font-mono text-xs font-semibold tabular-nums text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              {isSyncingRates
                ? "Sinc..."
                : usdtRate > 0
                  ? `Bs. ${usdtRate.toFixed(2)}`
                  : "Auto"}
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#1F2933]">
            <span className="text-[11px] text-slate-400">Base de Datos</span>
            <span
              className={cn(
                "font-mono text-[10px] font-semibold",
                isSupabaseConfigured ? "text-emerald-400" : "text-slate-400"
              )}
            >
              {isSupabaseConfigured ? "Supabase Live" : "Local Demo"}
            </span>
          </div>
        </div>

        <Link
          href="/catalogo"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-[#1F2933] px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-[#12171A] hover:text-white transition-colors"
        >
          <span>Catálogo Público Web</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#0047FF]" />
        </Link>

        <button
          type="button"
          onClick={async () => {
            await signOut();
            router.replace("/login");
          }}
          className="flex w-full items-center justify-between rounded-xl border border-[#1F2933] px-3 py-2 text-xs font-semibold text-slate-400 hover:bg-[#12171A] hover:text-rose-400 transition-colors"
        >
          <span>Cerrar Sesión</span>
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#F6F8FB] overflow-x-hidden print:block print:min-h-0 print:bg-white print:overflow-visible">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col print:hidden">
        {sidebarContent}
      </aside>

      {/* Tablet / Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden print:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64 print:pl-0 print:block">
        {/* Top Utility Bar — Campana de Notificaciones al extremo derecho */}
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white/90 px-4 backdrop-blur-md sm:px-6 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#090D0B] hover:bg-[#F6F8FB] lg:hidden"
              aria-label="Abrir menú de navegación"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#475569]">
              <span className="font-semibold text-[#090D0B]">
                LogiK Central
              </span>
              <span className="text-slate-300">/</span>
              <span>
                {currentUser.name} ({currentUser.role})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Botón + Acción Rápida */}
            {visibleQuickActions.length > 0 && (
              <div ref={quickMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setQuickMenuOpen((prev) => !prev)}
                  aria-expanded={quickMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0047FF] px-3.5 text-xs font-semibold text-white font-semibold shadow-[0_1px_2px_rgba(0, 71, 255,0.28)] transition-all duration-150 hover:bg-[#0038CC] active:scale-[0.98]"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>Acción Rápida</span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 transition-transform duration-150",
                      quickMenuOpen && "rotate-180"
                    )}
                  />
                </button>

                {quickMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-72 origin-top-right rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-[0_10px_30px_-6px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.06)] z-50"
                  >
                    <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#94A3B8]">
                      Accesos directos · 1 clic
                    </p>
                    <div className="space-y-0.5">
                      {visibleQuickActions.map((action) => {
                        const Icon = action.icon;
                        return (
                          <Link
                            key={action.href}
                            href={action.href}
                            target={action.external ? "_blank" : undefined}
                            rel={action.external ? "noreferrer" : undefined}
                            onClick={() => setQuickMenuOpen(false)}
                            className="group flex items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#F6F8FB]"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0047FF] transition-colors group-hover:border-[#0047FF]/35 group-hover:bg-[#EBF1FF]">
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#090D0B] group-hover:text-[#0047FF]">
                                <span className="truncate">{action.label}</span>
                                {action.external && (
                                  <ExternalLink className="h-3 w-3 shrink-0 text-[#94A3B8]" />
                                )}
                              </span>
                              <span className="block truncate text-[11px] text-[#475569]">
                                {action.description}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="hidden md:flex items-center gap-2 rounded-xl bg-[#F1F5F9] px-3 py-1.5 text-xs">
              <span className="font-medium text-[#475569]">Tasa BCV:</span>
              <span className="font-mono font-semibold tabular-nums text-[#090D0B]">
                1 USD = {exchangeRate.toFixed(2)} VES
              </span>
            </div>
            <Badge variant="success">Caja Activa</Badge>
            <Link
              href="/configuracion"
              title={`Perfil activo: ${currentUser.name} (${currentUser.role})`}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF1FF] font-mono text-xs font-bold text-[#0047FF] border border-[#BFDBFE]"
            >
              {currentUser.name
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </Link>
            {/* Campana de alertas ubicada al extremo derecho para visibilidad completa */}
            <NotificationBell />
          </div>
        </header>

        {/* Workspace Canvas con fondo de agua oficial Isotipo K centrado y amplio */}
        <main className="relative min-w-0 flex-1 p-4 sm:p-6 print:p-0">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none fixed inset-0 lg:left-64 z-0 flex items-center justify-center overflow-hidden print:hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logik-isotipo-watermark.png"
              alt=""
              className="h-[460px] w-[460px] sm:h-[640px] sm:w-[640px] object-contain opacity-[0.075]"
            />
          </div>
          <div className="relative z-10 mx-auto w-full max-w-[1480px] print:max-w-none">
            {children}
          </div>
        </main>
        <LogikAssistantWidget />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <PermissionsProvider>
        <StoreProvider>
          <WorkshopProvider>
            <InnerAppShell>{children}</InnerAppShell>
          </WorkshopProvider>
        </StoreProvider>
      </PermissionsProvider>
    </AuthProvider>
  );
}
