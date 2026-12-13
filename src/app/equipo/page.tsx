"use client";

import * as React from "react";
import Link from "next/link";
import { Mail, Plus, Shield, Sparkles, UserCheck, UserX } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { supabase } from "@/lib/supabase";
import { cn, formatCurrency } from "@/lib/utils";

interface StaffMember {
  id: string;
  fullName: string;
  idNumber: string;
  roleTitle: string;
  department: string;
  hasSystemAccess: boolean;
  email: string | null;
  baseSalaryUsd: number;
  commissionRatePct: number;
  active: boolean;
}

export default function EquipoPage() {
  const [staff, setStaff] = React.useState<StaffMember[]>([]);
  const [filter, setFilter] = React.useState<"todos" | "con_acceso" | "sin_acceso">("todos");
  const [toast, setToast] = React.useState<string | null>(null);

  // Nuevo colaborador
  const [fullName, setFullName] = React.useState("");
  const [idNumber, setIdNumber] = React.useState("");
  const [roleTitle, setRoleTitle] = React.useState("");
  const [department, setDepartment] = React.useState("Ventas Mostrador");
  const [hasSystemAccess, setHasSystemAccess] = React.useState(true);
  const [email, setEmail] = React.useState("");
  const [baseSalaryUsd, setBaseSalaryUsd] = React.useState("350");
  const [commissionRatePct, setCommissionRatePct] = React.useState("0");

  React.useEffect(() => {
    if (!supabase) return;
    void supabase
      .from("staff_members")
      .select("*")
      .order("has_system_access", { ascending: false })
      .then(({ data }) => {
        if (!data) return;
        setStaff(
          data.map((r) => ({
            id: String(r.id),
            fullName: String(r.full_name),
            idNumber: String(r.id_number),
            roleTitle: String(r.role_title),
            department: String(r.department),
            hasSystemAccess: Boolean(r.has_system_access),
            email: r.email ? String(r.email) : null,
            baseSalaryUsd: Number(r.base_salary_usd ?? 0),
            commissionRatePct: Number(r.commission_rate_pct ?? 0),
            active: Boolean(r.active),
          }))
        );
      });
  }, []);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !idNumber.trim() || !roleTitle.trim()) return;

    const member: StaffMember = {
      id: `stf-${Date.now()}`,
      fullName: fullName.trim(),
      idNumber: idNumber.trim(),
      roleTitle: roleTitle.trim(),
      department,
      hasSystemAccess,
      email: hasSystemAccess && email.trim() ? email.trim() : null,
      baseSalaryUsd: Number(baseSalaryUsd) || 0,
      commissionRatePct: Number(commissionRatePct) || 0,
      active: true,
    };

    setStaff((prev) => [member, ...prev]);
    setFullName("");
    setIdNumber("");
    setRoleTitle("");
    setEmail("");

    if (supabase) {
      await supabase.from("staff_members").insert({
        id: member.id,
        full_name: member.fullName,
        id_number: member.idNumber,
        role_title: member.roleTitle,
        department: member.department,
        has_system_access: member.hasSystemAccess,
        email: member.email,
        base_salary_usd: member.baseSalaryUsd,
        commission_rate_pct: member.commissionRatePct,
        active: true,
      });
    }

    setToast(
      `Colaborador ${member.fullName} registrado (${member.hasSystemAccess ? "Acceso Passwordless" : "Solo Nómina / Operación"}).`
    );
    window.setTimeout(() => setToast(null), 3500);
  };

  const handleSendMagicLink = async (member: StaffMember) => {
    if (!member.email) return;
    if (supabase) {
      const { error } = await supabase.auth.signInWithOtp({
        email: member.email,
        options: {
          emailRedirectTo:
            typeof window !== "undefined" ? `${window.location.origin}/` : undefined,
        },
      });
      if (error) {
        setToast(`Error enviando enlace a ${member.email}: ${error.message}`);
      } else {
        setToast(
          `Enlace mágico Passwordless enviado a ${member.email} (${member.fullName}).`
        );
      }
      window.setTimeout(() => setToast(null), 4000);
    }
  };

  const filtered = staff.filter((m) => {
    if (filter === "con_acceso") return m.hasSystemAccess;
    if (filter === "sin_acceso") return !m.hasSystemAccess;
    return true;
  });

  const withAccessCount = staff.filter((m) => m.hasSystemAccess).length;
  const withoutAccessCount = staff.length - withAccessCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Personal y Accesos · LogiK</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Gestión de equipo con acceso <strong>Passwordless</strong> (sin
            contraseña) y registro de <strong>personal sin acceso al ERP</strong>{" "}
            para nómina y operación.
          </p>
        </div>
        <Link href="/configuracion">
          <Button variant="secondary" size="sm" shape="pill">
            <Shield className="h-3.5 w-3.5" />
            Matriz de Permisos (Ver / Editar)
          </Button>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Total Equipo Activo</span>
            <UserCheck className="h-4 w-4 text-[#0052FF]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#0A0A0A]">
            {staff.length} personas
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Sincronizado con Nómina (/finanzas/nomina)
          </p>
        </Card>
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Con Acceso Passwordless</span>
            <Sparkles className="h-4 w-4 text-[#0052FF]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#0052FF]">
            {withAccessCount}
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Asesores, técnicos, cajeros y administradores
          </p>
        </Card>
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Sin Acceso al Sistema</span>
            <UserX className="h-4 w-4 text-[#475569]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#0A0A0A]">
            {withoutAccessCount}
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Mensajeros, apoyo operativo y mantenimiento
          </p>
        </Card>
      </div>

      {toast && (
        <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-semibold text-[#047857]">
          {toast}
        </div>
      )}

      {/* Alta de personal */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2>Registrar Colaborador</h2>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] px-3 py-1.5 text-xs font-semibold text-[#0A0A0A]">
            <input
              type="checkbox"
              checked={hasSystemAccess}
              onChange={(e) => setHasSystemAccess(e.target.checked)}
              className="h-4 w-4 accent-[#0052FF]"
            />
            Habilitar acceso Passwordless al sistema
          </label>
        </div>

        <form
          onSubmit={(e) => void handleAddStaff(e)}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 items-end"
        >
          <Input
            label="Nombre Completo *"
            placeholder="Ej. Luis Alberto Pérez"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <Input
            label="Cédula (C.I.) *"
            placeholder="V-25.104.882"
            value={idNumber}
            onChange={(e) => setIdNumber(e.target.value)}
            required
          />
          <Input
            label="Cargo *"
            placeholder="Ej. Mensajero / Asesor"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            required
          />
          <div className="space-y-1">
            <label className="field-label block">Departamento</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold"
            >
              <option>Ventas Mostrador</option>
              <option>Servicio Técnico</option>
              <option>Caja y Administración</option>
              <option>Logística y Despacho</option>
              <option>Operaciones</option>
              <option>Dirección</option>
            </select>
          </div>
          {hasSystemAccess && (
            <Input
              label="Correo Corporativo (Passwordless)"
              type="email"
              placeholder="nombre@logik.tech"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
          <Input
            label="Sueldo Mensual Base ($)"
            type="number"
            step="10"
            value={baseSalaryUsd}
            onChange={(e) => setBaseSalaryUsd(e.target.value)}
          />
          <Input
            label="Comisión (%)"
            type="number"
            step="0.5"
            value={commissionRatePct}
            onChange={(e) => setCommissionRatePct(e.target.value)}
          />
          <Button type="submit" variant="primary" shape="pill">
            <Plus className="h-4 w-4" />
            Registrar Personal
          </Button>
        </form>
      </Card>

      {/* Filtros + Tabla */}
      <div className="space-y-3">
        <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1">
          {(
            [
              ["todos", "Todo el Equipo"],
              ["con_acceso", "Con Acceso ERP"],
              ["sin_acceso", "Sin Acceso (Solo Nómina)"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                filter === id
                  ? "bg-[#0A0A0A] text-white"
                  : "text-[#475569] hover:text-[#0A0A0A]"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Colaborador</TableHead>
                <TableHead>Cargo / Área</TableHead>
                <TableHead>Tipo de Acceso</TableHead>
                <TableHead numeric>Base Mensual</TableHead>
                <TableHead numeric>Comisión</TableHead>
                <TableHead align="right">Invitación Passwordless</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <p className="font-semibold text-[#0A0A0A]">{m.fullName}</p>
                    <p className="font-mono text-[10px] text-[#64748B]">
                      {m.idNumber} {m.email ? `· ${m.email}` : ""}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-semibold text-[#0A0A0A]">
                      {m.roleTitle}
                    </p>
                    <p className="text-[11px] text-[#64748B]">{m.department}</p>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={m.hasSystemAccess ? "brand" : "neutral"}
                      dot={false}
                    >
                      {m.hasSystemAccess
                        ? "Passwordless ERP"
                        : "Sin Acceso ERP"}
                    </Badge>
                  </TableCell>
                  <TableCell numeric className="font-mono tabular-nums">
                    {formatCurrency(m.baseSalaryUsd)}
                  </TableCell>
                  <TableCell numeric className="font-mono tabular-nums">
                    {m.commissionRatePct}%
                  </TableCell>
                  <TableCell align="right">
                    {m.hasSystemAccess && m.email ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void handleSendMagicLink(m)}
                      >
                        <Mail className="h-3.5 w-3.5 text-[#0052FF]" />
                        Enviar Enlace Mágico
                      </Button>
                    ) : (
                      <span className="text-[11px] text-[#94A3B8]">
                        Solo nómina
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    </div>
  );
}
