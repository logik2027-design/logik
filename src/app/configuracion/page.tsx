"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Database, Palette, Printer, Shield, Users } from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui";
import { useStore } from "@/components/store/StoreProvider";
import {
  LOGIK_PERMISSION_MODULES,
  canEditModule,
  canViewModule,
  usePermissions,
} from "@/lib/permissions";
import { isSupabaseConfigured } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export default function ConfiguracionPage() {
  const { exchangeRate, setExchangeRate } = useStore();
  const {
    users,
    currentUser,
    setCurrentUserId,
    toggleUserPermission,
  } = usePermissions();

  const [activeTab, setActiveTab] = React.useState<"general" | "permisos">(
    "permisos"
  );
  const [selectedUserId, setSelectedUserId] = React.useState<string>(
    users[1]?.id ?? users[0]?.id ?? "usr-admin"
  );

  const [rateValue, setRateValue] = React.useState(String(exchangeRate));
  const [storeName, setStoreName] = React.useState(
    "LogiK — Tecnología con Criterio"
  );
  const [storeRif, setStoreRif] = React.useState("J-50482910-3");
  const [storePhone, setStorePhone] = React.useState("+58 412-555-0100");
  const [storeAddress, setStoreAddress] = React.useState(
    "Centro Empresarial, Nivel PB, Local LogiK"
  );
  const [savedToast, setSavedToast] = React.useState(false);

  const selectedUser =
    users.find((u) => u.id === selectedUserId) ?? users[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(rateValue);
    if (!Number.isNaN(parsed) && parsed > 0) {
      setExchangeRate(parsed);
    }
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Configuración y Permisos · LogiK</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Control granular de accesos (Ver / Editar) persistido en Supabase
            JSONB, tasa BCV y parámetros de tienda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/brand-kit">
            <Button variant="secondary" size="sm" shape="pill">
              <Palette className="h-3.5 w-3.5" />
              Brand Kit
            </Button>
          </Link>
          <Link href="/print-center">
            <Button variant="secondary" size="sm" shape="pill">
              <Printer className="h-3.5 w-3.5" />
              Print Center
            </Button>
          </Link>
        </div>
      </div>

      {/* Tabs + Active Role Preview Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab("permisos")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all",
              activeTab === "permisos"
                ? "bg-[#0A0A0A] text-white"
                : "text-[#475569] hover:text-[#0A0A0A]"
            )}
          >
            <Shield className="h-3.5 w-3.5" />
            Matriz de Permisos (Ver / Editar)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("general")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all",
              activeTab === "general"
                ? "bg-[#0A0A0A] text-white"
                : "text-[#475569] hover:text-[#0A0A0A]"
            )}
          >
            <Database className="h-3.5 w-3.5" />
            Parámetros &amp; Tasa BCV
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs">
          <Users className="h-3.5 w-3.5 text-[#0052FF]" />
          <span className="font-medium text-[#475569]">Probar como:</span>
          <select
            value={currentUser.id}
            onChange={(e) => setCurrentUserId(e.target.value)}
            className="bg-transparent font-semibold text-[#0A0A0A] focus:outline-none"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TAB 1: MATRIZ DE PERMISOS GRANULARES (VER / EDITAR) */}
      {activeTab === "permisos" && selectedUser && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Users List */}
          <div className="space-y-2.5 lg:col-span-4">
            {users.map((user) => {
              const isSelected = user.id === selectedUser.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => setSelectedUserId(user.id)}
                  className={cn(
                    "w-full text-left rounded-2xl border p-4 transition-all",
                    isSelected
                      ? "border-[#0052FF] bg-white shadow-[0_2px_10px_rgba(0,82,255,0.08)]"
                      : "border-[#E2E8F0] bg-white hover:border-[#0052FF]/40"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-bold text-[#0A0A0A]">
                        {user.name}
                      </p>
                      <p className="text-xs text-[#475569]">{user.area}</p>
                    </div>
                    <Badge
                      variant={user.role === "Admin" ? "brand" : "neutral"}
                    >
                      {user.role}
                    </Badge>
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-[#94A3B8]">
                    {user.permissions.length} permisos activos (JSONB)
                  </p>
                </button>
              );
            })}
          </div>

          {/* Matrix Table */}
          <Card padding="lg" className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
              <div>
                <h2>
                  Permisos de {selectedUser.name}{" "}
                  <span className="text-[#475569] font-normal">
                    ({selectedUser.role})
                  </span>
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  Activar <strong>Editar</strong> habilita automáticamente{" "}
                  <strong>Ver</strong>. Los cambios se guardan al instante en
                  Supabase.
                </p>
              </div>
              <Badge variant={isSupabaseConfigured ? "success" : "neutral"}>
                {isSupabaseConfigured ? "Sincronizado JSONB" : "Local"}
              </Badge>
            </div>

            <div className="divide-y divide-[#F1F5F9]">
              {LOGIK_PERMISSION_MODULES.map((mod) => {
                const isAdmin = selectedUser.role === "Admin";
                const hasView =
                  isAdmin || canViewModule(selectedUser.permissions, mod.key);
                const hasEdit =
                  isAdmin || canEditModule(selectedUser.permissions, mod.key);

                return (
                  <div
                    key={mod.key}
                    className="flex items-center justify-between gap-4 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0A0A0A]">
                        {mod.label}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                        {mod.group} · {mod.key}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0A0A0A] select-none">
                        <input
                          type="checkbox"
                          checked={hasView}
                          disabled={isAdmin}
                          onChange={() =>
                            toggleUserPermission(
                              selectedUser.id,
                              mod.key,
                              "view"
                            )
                          }
                          className="h-4 w-4 rounded border-[#CBD5E1] accent-[#0052FF]"
                        />
                        Ver
                      </label>

                      {mod.supportsEdit ? (
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0052FF] select-none w-16">
                          <input
                            type="checkbox"
                            checked={hasEdit}
                            disabled={isAdmin}
                            onChange={() =>
                              toggleUserPermission(
                                selectedUser.id,
                                mod.key,
                                "edit"
                              )
                            }
                            className="h-4 w-4 rounded border-[#CBD5E1] accent-[#0052FF]"
                          />
                          Editar
                        </label>
                      ) : (
                        <span className="w-16 text-[11px] text-[#94A3B8]">
                          Solo ver
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: GENERAL & TASA BCV */}
      {activeTab === "general" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <Card padding="lg" className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <h2>Parámetros Generales y Tasa BCV</h2>
              {savedToast && (
                <Badge variant="success">
                  <Check className="h-3 w-3 inline mr-0.5" />
                  Guardado en Supabase
                </Badge>
              )}
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Tasa BCV del Día (VES / USD)"
                  type="number"
                  step="0.01"
                  min="1"
                  value={rateValue}
                  onChange={(e) => setRateValue(e.target.value)}
                />
                <Input
                  label="RIF / Identificación Fiscal"
                  value={storeRif}
                  onChange={(e) => setStoreRif(e.target.value)}
                />
              </div>

              <Input
                label="Nombre Comercial (Encabezados y Formatos)"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="WhatsApp Soporte Oficial"
                  value={storePhone}
                  onChange={(e) => setStorePhone(e.target.value)}
                />
                <Input
                  label="Dirección de Tienda y Laboratorio"
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                />
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" shape="pill">
                  Guardar Parámetros
                </Button>
              </div>
            </form>
          </Card>

          <Card padding="lg" className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[#0052FF]" />
                <h2>Estado Supabase PostgreSQL</h2>
              </div>
              <Badge variant={isSupabaseConfigured ? "success" : "warning"}>
                {isSupabaseConfigured ? "Supabase Live" : "Modo Local"}
              </Badge>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              Tablas sincronizadas:{" "}
              <code className="font-mono text-[#0A0A0A]">products</code>,{" "}
              <code className="font-mono text-[#0A0A0A]">sales</code>,{" "}
              <code className="font-mono text-[#0A0A0A]">workshop_orders</code>,{" "}
              <code className="font-mono text-[#0A0A0A]">cash_movements</code>,{" "}
              <code className="font-mono text-[#0A0A0A]">cash_closings</code>,{" "}
              <code className="font-mono text-[#0A0A0A]">warranties</code>,{" "}
              <code className="font-mono text-[#0A0A0A]">user_permissions</code>{" "}
              y <code className="font-mono text-[#0A0A0A]">app_settings</code>.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
