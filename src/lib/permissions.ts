"use client";

import * as React from "react";
import { supabase } from "@/lib/supabase";

export type LogikRole = "Admin" | "Encargado" | "Técnico" | "Asesor" | "Cajero";

export type LogikModuleKey =
  | "dashboard"
  | "pos"
  | "caja"
  | "clientes"
  | "inventario"
  | "cobertura"
  | "logistica"
  | "repuestos"
  | "taller"
  | "garantias"
  | "contabilidad"
  | "conciliacion"
  | "fiscal"
  | "nomina"
  | "equipo"
  | "comisiones"
  | "auditoria"
  | "reportes"
  | "tv_estadio"
  | "print_center"
  | "configuracion";

export interface ModulePermissionMeta {
  key: LogikModuleKey;
  label: string;
  group:
    | "Dirección y Operación"
    | "Inventario, Logística y Taller"
    | "Finanzas, Contabilidad y Fiscal"
    | "Equipo, Seguridad y Auditoría"
    | "Pantallas, Impresión y Sistema";
  supportsEdit: boolean;
}

export const LOGIK_PERMISSION_MODULES: ModulePermissionMeta[] = [
  { key: "dashboard", label: "Panel Ejecutivo", group: "Dirección y Operación", supportsEdit: false },
  { key: "pos", label: "Punto de Venta (POS)", group: "Dirección y Operación", supportsEdit: true },
  { key: "caja", label: "Caja y Arqueo", group: "Dirección y Operación", supportsEdit: true },
  { key: "clientes", label: "Clientes", group: "Dirección y Operación", supportsEdit: true },
  { key: "inventario", label: "Inventario Refurbished", group: "Inventario, Logística y Taller", supportsEdit: true },
  { key: "cobertura", label: "Cobertura y Compras", group: "Inventario, Logística y Taller", supportsEdit: true },
  { key: "logistica", label: "Logística y Carga Masiva", group: "Inventario, Logística y Taller", supportsEdit: true },
  { key: "repuestos", label: "Accesorios y Repuestos", group: "Inventario, Logística y Taller", supportsEdit: true },
  { key: "taller", label: "Servicio Técnico", group: "Inventario, Logística y Taller", supportsEdit: true },
  { key: "garantias", label: "Garantías", group: "Inventario, Logística y Taller", supportsEdit: true },
  { key: "contabilidad", label: "Contabilidad y Tesorería", group: "Finanzas, Contabilidad y Fiscal", supportsEdit: true },
  { key: "conciliacion", label: "Conciliación Bancaria", group: "Finanzas, Contabilidad y Fiscal", supportsEdit: true },
  { key: "fiscal", label: "Gestión Fiscal (Venezuela)", group: "Finanzas, Contabilidad y Fiscal", supportsEdit: true },
  { key: "nomina", label: "Nómina", group: "Finanzas, Contabilidad y Fiscal", supportsEdit: true },
  { key: "reportes", label: "Reportes y CxC / Cashea", group: "Finanzas, Contabilidad y Fiscal", supportsEdit: false },
  { key: "equipo", label: "Personal y Accesos", group: "Equipo, Seguridad y Auditoría", supportsEdit: true },
  { key: "comisiones", label: "Asesores y Comisiones", group: "Equipo, Seguridad y Auditoría", supportsEdit: true },
  { key: "auditoria", label: "Motor de Auditoría", group: "Equipo, Seguridad y Auditoría", supportsEdit: false },
  { key: "tv_estadio", label: "TV Estadio Broadcast", group: "Pantallas, Impresión y Sistema", supportsEdit: false },
  { key: "print_center", label: "Centro de Impresión y Etiquetas", group: "Pantallas, Impresión y Sistema", supportsEdit: false },
  { key: "configuracion", label: "Configuración", group: "Pantallas, Impresión y Sistema", supportsEdit: true },
];

export interface LogikUserProfile {
  id: string;
  name: string;
  email?: string;
  role: LogikRole;
  area: string;
  active: boolean;
  permissions: string[];
}

export function editKey(moduleKey: LogikModuleKey): string {
  return `${moduleKey}:editar`;
}

export function canViewModule(
  permissions: string[],
  moduleKey: LogikModuleKey
): boolean {
  return (
    permissions.includes(moduleKey) ||
    permissions.includes(editKey(moduleKey))
  );
}

export function canEditModule(
  permissions: string[],
  moduleKey: LogikModuleKey
): boolean {
  return permissions.includes(editKey(moduleKey));
}

const DEFAULT_USERS: LogikUserProfile[] = [
  {
    id: "usr-admin",
    name: "Rubén B.",
    role: "Admin",
    area: "Dirección General",
    active: true,
    permissions: LOGIK_PERMISSION_MODULES.flatMap((m) =>
      m.supportsEdit ? [m.key, editKey(m.key)] : [m.key]
    ),
  },
  {
    id: "usr-tech",
    name: "Marco Rojas",
    role: "Técnico",
    area: "Laboratorio / Microsoldadura",
    active: true,
    permissions: [
      "dashboard",
      "clientes",
      "inventario",
      "repuestos",
      "repuestos:editar",
      "taller",
      "taller:editar",
      "garantias",
      "garantias:editar",
      "print_center",
    ],
  },
  {
    id: "usr-sales",
    name: "Camila Rojas",
    role: "Asesor",
    area: "Refurbished & Mostrador",
    active: true,
    permissions: [
      "dashboard",
      "pos",
      "pos:editar",
      "clientes",
      "clientes:editar",
      "inventario",
      "garantias",
      "comisiones",
      "tv_estadio",
      "print_center",
    ],
  },
  {
    id: "usr-cashier",
    name: "Mateo Vargas",
    role: "Cajero",
    area: "Caja #01 & POS",
    active: true,
    permissions: [
      "dashboard",
      "pos",
      "pos:editar",
      "caja",
      "caja:editar",
      "clientes",
      "garantias",
      "print_center",
    ],
  },
];

interface PermissionsContextValue {
  users: LogikUserProfile[];
  currentUser: LogikUserProfile;
  setCurrentUserId: (id: string) => void;
  toggleUserPermission: (
    userId: string,
    moduleKey: LogikModuleKey,
    level: "view" | "edit"
  ) => void;
  canView: (moduleKey: LogikModuleKey) => boolean;
  canEdit: (moduleKey: LogikModuleKey) => boolean;
}

const PermissionsContext = React.createContext<PermissionsContextValue | null>(
  null
);

export function PermissionsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [users, setUsers] = React.useState<LogikUserProfile[]>(DEFAULT_USERS);
  const [currentUserId, setCurrentUserId] = React.useState<string>("usr-admin");

  React.useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase
      .from("user_permissions")
      .select("*")
      .order("id", { ascending: true })
      .then(({ data }) => {
        if (active && data && data.length > 0) {
          setUsers(
            data.map((r) => ({
              id: r.id,
              name: r.name,
              email: r.email ?? undefined,
              role: r.role as LogikRole,
              area: r.area,
              active: Boolean(r.active),
              permissions: Array.isArray(r.permissions)
                ? (r.permissions as string[])
                : [],
            }))
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const currentUser = React.useMemo(
    () => users.find((u) => u.id === currentUserId) ?? users[0],
    [users, currentUserId]
  );

  const toggleUserPermission = React.useCallback(
    (userId: string, moduleKey: LogikModuleKey, level: "view" | "edit") => {
      setUsers((prev) =>
        prev.map((user) => {
          if (user.id !== userId) return user;
          const set = new Set(user.permissions);
          const ek = editKey(moduleKey);

          if (level === "view") {
            if (set.has(moduleKey)) {
              set.delete(moduleKey);
              set.delete(ek); // Al quitar Ver, se quita Editar también
            } else {
              set.add(moduleKey);
            }
          } else {
            if (set.has(ek)) {
              set.delete(ek);
            } else {
              set.add(moduleKey); // Al activar Editar, se garantiza Ver
              set.add(ek);
            }
          }

          const nextPerms = Array.from(set);
          if (supabase) {
            void supabase
              .from("user_permissions")
              .update({
                permissions: nextPerms,
                updated_at: new Date().toISOString(),
              })
              .eq("id", userId);
          }

          return { ...user, permissions: nextPerms };
        })
      );
    },
    []
  );

  const canView = React.useCallback(
    (moduleKey: LogikModuleKey) =>
      currentUser.role === "Admin" ||
      canViewModule(currentUser.permissions, moduleKey),
    [currentUser]
  );

  const canEdit = React.useCallback(
    (moduleKey: LogikModuleKey) =>
      currentUser.role === "Admin" ||
      canEditModule(currentUser.permissions, moduleKey),
    [currentUser]
  );

  const value = React.useMemo(
    () => ({
      users,
      currentUser,
      setCurrentUserId,
      toggleUserPermission,
      canView,
      canEdit,
    }),
    [users, currentUser, toggleUserPermission, canView, canEdit]
  );

  return React.createElement(PermissionsContext.Provider, { value }, children);
}

export function usePermissions() {
  const ctx = React.useContext(PermissionsContext);
  if (!ctx) {
    throw new Error("usePermissions must be used within PermissionsProvider");
  }
  return ctx;
}
