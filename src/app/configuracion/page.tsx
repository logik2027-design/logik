"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  Database,
  Palette,
  Printer,
  RefreshCw,
  Shield,
  Users,
} from "lucide-react";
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
  const {
    exchangeRate,
    usdtRate,
    regularSurchargePct,
    autoRegularFromSpread,
    regularExtraMarginPct,
    casheaFeePct,
    bcvEffectiveDate,
    bcvRuleLabel,
    bcvSource,
    usdtSource,
    ratesUpdatedAt,
    isSyncingRates,
    updateRateSettings,
    refreshRates,
  } = useStore();
  const {
    users,
    currentUser,
    setCurrentUserId,
    toggleUserPermission,
  } = usePermissions();

  const [activeTab, setActiveTab] = React.useState<"general" | "permisos">(
    "general"
  );
  const [selectedUserId, setSelectedUserId] = React.useState<string>(
    users[1]?.id ?? users[0]?.id ?? "usr-admin"
  );

  const [rateValue, setRateValue] = React.useState(String(exchangeRate));
  const [usdtValue, setUsdtValue] = React.useState(
    usdtRate > 0 ? String(usdtRate) : ""
  );
  const [surchargeValue, setSurchargeValue] = React.useState(
    String(regularSurchargePct)
  );
  const [autoSpread, setAutoSpread] = React.useState<boolean>(
    autoRegularFromSpread
  );
  const [extraMarginValue, setExtraMarginValue] = React.useState(
    String(regularExtraMarginPct)
  );
  const [casheaFeeValue, setCasheaFeeValue] = React.useState(
    String(casheaFeePct)
  );

  React.useEffect(() => {
    setRateValue(String(exchangeRate));
  }, [exchangeRate]);

  React.useEffect(() => {
    if (usdtRate > 0) setUsdtValue(String(usdtRate));
  }, [usdtRate]);

  React.useEffect(() => {
    setSurchargeValue(String(regularSurchargePct));
  }, [regularSurchargePct]);

  React.useEffect(() => {
    setAutoSpread(autoRegularFromSpread);
  }, [autoRegularFromSpread]);

  React.useEffect(() => {
    setExtraMarginValue(String(regularExtraMarginPct));
  }, [regularExtraMarginPct]);

  React.useEffect(() => {
    setCasheaFeeValue(String(casheaFeePct));
  }, [casheaFeePct]);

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

  const liveSpreadPct =
    exchangeRate > 0 && usdtRate > 0
      ? Number((((usdtRate - exchangeRate) / exchangeRate) * 100).toFixed(2))
      : null;

  const sampleDivisas = 350;
  const parsedSurcharge = Number(surchargeValue);
  const parsedExtraMargin = Number(extraMarginValue);
  const parsedCasheaFee = Number(casheaFeeValue);

  const rawAutoSurcharge =
    liveSpreadPct !== null
      ? Number(
          (
            liveSpreadPct +
            (!Number.isNaN(parsedExtraMargin) ? parsedExtraMargin : 0)
          ).toFixed(2)
        )
      : null;

  const effectiveSurcharge =
    autoSpread && rawAutoSurcharge !== null
      ? rawAutoSurcharge <= 32
        ? 30
        : 30 + Math.ceil((rawAutoSurcharge - 32) / 5) * 5
      : !Number.isNaN(parsedSurcharge) && parsedSurcharge >= 0
        ? parsedSurcharge
        : regularSurchargePct;

  const effectiveCasheaFee =
    !Number.isNaN(parsedCasheaFee) && parsedCasheaFee >= 0
      ? parsedCasheaFee
      : casheaFeePct;

  const sampleRegularUsd = Number(
    (sampleDivisas * (1 + effectiveSurcharge / 100)).toFixed(2)
  );
  const sampleRegularBs = Number((sampleRegularUsd * exchangeRate).toFixed(2));
  // Cashea siempre usa Precio Regular
  const sampleCasheaUsd = sampleRegularUsd;
  const sampleCasheaDown = Number((sampleCasheaUsd * 0.4).toFixed(2));
  const sampleCasheaFinanced = Number(
    (sampleCasheaUsd - sampleCasheaDown).toFixed(2)
  );
  const sampleCasheaNet = Number(
    (sampleCasheaFinanced * (1 - effectiveCasheaFee / 100)).toFixed(2)
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedBcv = Number(rateValue);
    const parsedUsdt = Number(usdtValue);
    const parsedPct = Number(surchargeValue);
    const parsedExtra = Number(extraMarginValue);
    const parsedFee = Number(casheaFeeValue);

    updateRateSettings({
      exchangeRate:
        !Number.isNaN(parsedBcv) && parsedBcv > 0 ? parsedBcv : undefined,
      usdtRate:
        !Number.isNaN(parsedUsdt) && parsedUsdt >= 0 ? parsedUsdt : undefined,
      autoRegularFromSpread: autoSpread,
      regularExtraMarginPct: !Number.isNaN(parsedExtra) ? parsedExtra : 0,
      regularSurchargePct:
        !Number.isNaN(parsedPct) && parsedPct >= 0 ? parsedPct : undefined,
      casheaFeePct:
        !Number.isNaN(parsedFee) && parsedFee >= 0 ? parsedFee : 10,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Configuración y Permisos · LogiK</h1>
          <p className="mt-1 text-sm text-[#4B5550]">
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
        <div className="inline-flex rounded-xl border border-[#DCE1DD] bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab("permisos")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all",
              activeTab === "permisos"
                ? "bg-[#090D0B] text-white"
                : "text-[#4B5550] hover:text-[#090D0B]"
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
                ? "bg-[#090D0B] text-white"
                : "text-[#4B5550] hover:text-[#090D0B]"
            )}
          >
            <Database className="h-3.5 w-3.5" />
            Tasas Automáticas (BCV / USDT) &amp; Recargo Regular
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#DCE1DD] bg-white px-3 py-1.5 text-xs">
          <Users className="h-3.5 w-3.5 text-[#2D5A00]" />
          <span className="font-medium text-[#4B5550]">Probar como:</span>
          <select
            value={currentUser.id}
            onChange={(e) => setCurrentUserId(e.target.value)}
            className="bg-transparent font-semibold text-[#090D0B] focus:outline-none"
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
                      ? "border-[#B6FF00] bg-white shadow-[0_2px_10px_rgba(182, 255, 0,0.08)]"
                      : "border-[#DCE1DD] bg-white hover:border-[#B6FF00]/40"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-bold text-[#090D0B]">
                        {user.name}
                      </p>
                      <p className="text-xs text-[#4B5550]">{user.area}</p>
                    </div>
                    <Badge
                      variant={user.role === "Admin" ? "brand" : "neutral"}
                    >
                      {user.role}
                    </Badge>
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-[#828D87]">
                    {user.permissions.length} permisos activos (JSONB)
                  </p>
                </button>
              );
            })}
          </div>

          {/* Matrix Table */}
          <Card padding="lg" className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEFED] pb-3">
              <div>
                <h2>
                  Permisos de {selectedUser.name}{" "}
                  <span className="text-[#4B5550] font-normal">
                    ({selectedUser.role})
                  </span>
                </h2>
                <p className="text-xs text-[#4B5550] mt-0.5">
                  Activar <strong>Editar</strong> habilita automáticamente{" "}
                  <strong>Ver</strong>. Los cambios se guardan al instante en
                  Supabase.
                </p>
              </div>
              <Badge variant={isSupabaseConfigured ? "success" : "neutral"}>
                {isSupabaseConfigured ? "Sincronizado JSONB" : "Local"}
              </Badge>
            </div>

            <div className="divide-y divide-[#ECEFED]">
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
                      <p className="text-sm font-semibold text-[#090D0B]">
                        {mod.label}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#828D87]">
                        {mod.group} · {mod.key}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#090D0B] select-none">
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
                          className="h-4 w-4 rounded border-[#CBD5E1] accent-[#B6FF00]"
                        />
                        Ver
                      </label>

                      {mod.supportsEdit ? (
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#2D5A00] select-none w-16">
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
                            className="h-4 w-4 rounded border-[#CBD5E1] accent-[#B6FF00]"
                          />
                          Editar
                        </label>
                      ) : (
                        <span className="w-16 text-[11px] text-[#828D87]">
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

      {/* TAB 2: GENERAL & TASAS AUTOMÁTICAS (BCV + USDT + RECARGO REGULAR) */}
      {activeTab === "general" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <Card padding="lg" className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2>Tasas Automáticas y Recargo Precio Regular</h2>
                <p className="text-xs text-[#4B5550] mt-0.5">
                  BCV aplica la tasa del día de lunes a viernes y la del
                  siguiente día hábil en sábado y domingo. USDT se sincroniza
                  automáticamente.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  shape="pill"
                  onClick={() => void refreshRates()}
                  disabled={isSyncingRates}
                >
                  <RefreshCw
                    className={cn(
                      "h-3.5 w-3.5",
                      isSyncingRates && "animate-spin"
                    )}
                  />
                  {isSyncingRates ? "Sincronizando..." : "Sincronizar Ahora"}
                </Button>
                {savedToast && (
                  <Badge variant="success">
                    <Check className="h-3 w-3 inline mr-0.5" />
                    Guardado
                  </Badge>
                )}
              </div>
            </div>

            {/* Tarjetas de estado en vivo */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                  BCV Vigente
                </p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#090D0B]">
                  Bs. {exchangeRate.toFixed(2)}
                </p>
                <p className="mt-1 text-[10.5px] text-[#4B5550]">
                  {bcvRuleLabel}
                  {bcvEffectiveDate ? ` (${bcvEffectiveDate})` : ""}
                </p>
              </div>

              <div className="rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                  USDT Automático
                </p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#2D5A00]">
                  {usdtRate > 0 ? `Bs. ${usdtRate.toFixed(2)}` : "Sincronizando"}
                </p>
                <p className="mt-1 text-[10.5px] text-[#4B5550]">
                  {usdtSource}
                  {liveSpreadPct !== null
                    ? ` · Brecha ${liveSpreadPct > 0 ? "+" : ""}${liveSpreadPct}%`
                    : ""}
                </p>
              </div>

              <div className="rounded-xl border border-[#B6FF00]/20 bg-[#F2FFD6]/60 p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#2D5A00]">
                  Recargo Regular
                </p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#090D0B]">
                  +{effectiveSurcharge}%
                </p>
                <p className="mt-1 text-[10.5px] text-[#4B5550]">
                  {autoSpread && rawAutoSurcharge !== null
                    ? `Base ${rawAutoSurcharge}% → Escalón 5 en 5 (piso 30%)`
                    : "Aplicado en POS y Cotizaciones"}
                </p>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Toggle cálculo automático Regular desde brecha USDT/BCV */}
              <div className="flex flex-col gap-2 rounded-xl border border-[#B6FF00]/20 bg-[#F2FFD6]/40 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold text-[#090D0B]">
                    Recargo Regular automático desde brecha USDT / BCV
                  </p>
                  <p className="text-[11px] text-[#4B5550]">
                    Cuando está activo, el Precio Regular se recalcula
                    automáticamente con la diferencia real entre USDT y BCV más
                    el margen adicional que indiques.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 shrink-0 text-xs font-semibold text-[#2D5A00]">
                  <input
                    type="checkbox"
                    checked={autoSpread}
                    onChange={(e) => setAutoSpread(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#B6FF00]"
                  />
                  {autoSpread ? "Automático" : "Manual"}
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Tasa BCV (VES / USD)"
                  type="number"
                  step="0.01"
                  min="1"
                  value={rateValue}
                  onChange={(e) => setRateValue(e.target.value)}
                />
                <Input
                  label="Tasa USDT (VES / USDT)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={usdtValue}
                  onChange={(e) => setUsdtValue(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {autoSpread ? (
                  <Input
                    label="Margen adicional sobre brecha USDT/BCV (%)"
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={extraMarginValue}
                    onChange={(e) => setExtraMarginValue(e.target.value)}
                  />
                ) : (
                  <div className="space-y-1">
                    <Input
                      label="Recargo Precio Regular Manual (%)"
                      type="number"
                      step="0.1"
                      min="0"
                      max="200"
                      value={surchargeValue}
                      onChange={(e) => setSurchargeValue(e.target.value)}
                    />
                    {liveSpreadPct !== null && liveSpreadPct > 0 && (
                      <button
                        type="button"
                        onClick={() => setSurchargeValue(String(liveSpreadPct))}
                        className="text-[11px] font-semibold text-[#2D5A00] hover:underline"
                      >
                        Copiar brecha real USDT/BCV ({liveSpreadPct}%)
                      </button>
                    )}
                  </div>
                )}

                <div className="space-y-1">
                  <Input
                    label="Deducible Plataforma Cashea (%)"
                    type="number"
                    step="0.1"
                    min="0"
                    max="50"
                    value={casheaFeeValue}
                    onChange={(e) => setCasheaFeeValue(e.target.value)}
                  />
                  <p className="text-[10.5px] text-[#64748B]">
                    Cashea vende a Precio Regular; este % se descuenta del monto
                    financiado en Reportes → CxC &amp; Cashea.
                  </p>
                </div>
              </div>

              {/* Simulador de 3 Modalidades */}
              <div className="rounded-xl border border-[#DCE1DD] bg-white p-3.5 text-xs space-y-2">
                <p className="font-semibold text-[#090D0B]">
                  Simulador de cálculo (ejemplo equipo ${sampleDivisas}.00 Divisas)
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 font-mono tabular-nums text-[#4B5550]">
                  <div className="rounded-lg bg-[#F7F8F7] p-2.5">
                    <p className="text-[10px] uppercase text-[#64748B]">Divisas</p>
                    <p className="text-sm font-bold text-[#090D0B]">
                      ${sampleDivisas.toFixed(2)}
                    </p>
                    <p className="text-[10px]">Efectivo USD / Zelle</p>
                  </div>
                  <div className="rounded-lg bg-[#F2FFD6]/60 p-2.5">
                    <p className="text-[10px] uppercase text-[#2D5A00]">
                      Regular (+{effectiveSurcharge}%)
                    </p>
                    <p className="text-sm font-bold text-[#2D5A00]">
                      ${sampleRegularUsd.toFixed(2)}
                    </p>
                    <p className="text-[10px] text-[#090D0B]">
                      Bs. {sampleRegularBs.toLocaleString("es-VE", { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#F7F8F7] p-2.5">
                    <p className="text-[10px] uppercase text-[#64748B]">
                      Cashea (Regular)
                    </p>
                    <p className="text-sm font-bold text-[#090D0B]">
                      ${sampleCasheaUsd.toFixed(2)}
                    </p>
                    <p className="text-[10px]">
                      Ini ${sampleCasheaDown.toFixed(2)} · Neto Cashea ${sampleCasheaNet.toFixed(2)} (-{effectiveCasheaFee}%)
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Nombre Comercial (Encabezados y Formatos)"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                />
                <Input
                  label="RIF / Identificación Fiscal"
                  value={storeRif}
                  onChange={(e) => setStoreRif(e.target.value)}
                />
              </div>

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

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button type="submit" variant="primary" shape="pill">
                  Guardar Parámetros y Recargo
                </Button>
                {ratesUpdatedAt && (
                  <span className="font-mono text-[10.5px] text-[#828D87]">
                    Última sync ({bcvSource}):{" "}
                    {new Date(ratesUpdatedAt).toLocaleTimeString("es-VE")}
                  </span>
                )}
              </div>
            </form>
          </Card>

          <Card padding="lg" className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[#2D5A00]" />
                <h2>Estado Supabase PostgreSQL</h2>
              </div>
              <Badge variant={isSupabaseConfigured ? "success" : "warning"}>
                {isSupabaseConfigured ? "Supabase Live" : "Modo Local"}
              </Badge>
            </div>
            <p className="text-xs text-[#4B5550] leading-relaxed">
              Tablas sincronizadas:{" "}
              <code className="font-mono text-[#090D0B]">products</code>,{" "}
              <code className="font-mono text-[#090D0B]">sales</code>,{" "}
              <code className="font-mono text-[#090D0B]">workshop_orders</code>,{" "}
              <code className="font-mono text-[#090D0B]">cash_movements</code>,{" "}
              <code className="font-mono text-[#090D0B]">cash_closings</code>,{" "}
              <code className="font-mono text-[#090D0B]">warranties</code>,{" "}
              <code className="font-mono text-[#090D0B]">user_permissions</code>{" "}
              y <code className="font-mono text-[#090D0B]">app_settings</code>.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
