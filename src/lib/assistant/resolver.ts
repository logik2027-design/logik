import { GENERAL_KNOWLEDGE } from "./knowledge/general";
import { POS_KNOWLEDGE } from "./knowledge/pos";
import { CAJA_KNOWLEDGE } from "./knowledge/caja";
import { SERVICIO_TECNICO_KNOWLEDGE } from "./knowledge/servicio-tecnico";
import { CONTABILIDAD_KNOWLEDGE } from "./knowledge/contabilidad";

export type AssistantModuleKey =
  | "pos"
  | "caja"
  | "servicio-tecnico"
  | "contabilidad"
  | "general";

export interface ResolvedAssistantContext {
  moduleKey: AssistantModuleKey;
  moduleLabel: string;
  restrictedBlocked: boolean;
  systemPrompt: string;
  suggestions: string[];
}

const ADMIN_ALLOWED_ROLES = new Set([
  "admin",
  "administrador",
  "encargado",
  "gerente",
]);

export function isPrivilegedRole(userRole?: string | null): boolean {
  if (!userRole) return false;
  return ADMIN_ALLOWED_ROLES.has(userRole.trim().toLowerCase());
}

/**
 * Mapea las rutas reales del App Router de LogiK al módulo de conocimiento exacto.
 */
export function detectModuleFromPath(pathname: string): AssistantModuleKey {
  const path = (pathname || "/").toLowerCase();

  // POS, Cotizaciones y Clientes
  if (
    path.startsWith("/pos") ||
    path.startsWith("/cotizaciones") ||
    path.startsWith("/clientes") ||
    path.startsWith("/catalogo")
  ) {
    return "pos";
  }

  // Caja y Arqueo (en LogiK vive en /ventas)
  if (path.startsWith("/ventas")) {
    return "caja";
  }

  // Servicio Técnico, Taller, Garantías y Repuestos
  if (
    path.startsWith("/taller") ||
    path.startsWith("/garantias") ||
    path.startsWith("/repuestos") ||
    path.startsWith("/seguimiento")
  ) {
    return "servicio-tecnico";
  }

  // Contabilidad, Tesorería, Conciliación, Fiscal, Nómina, Reportes CxC, Cobertura y Logística
  if (
    path.startsWith("/finanzas") ||
    path.startsWith("/reportes") ||
    path.startsWith("/inventario/cobertura") ||
    path.startsWith("/logistica") ||
    path.startsWith("/auditoria")
  ) {
    return "contabilidad";
  }

  return "general";
}

const MODULE_LABELS: Record<AssistantModuleKey, string> = {
  pos: "POS",
  caja: "Caja",
  "servicio-tecnico": "Servicio Técnico",
  contabilidad: "Contabilidad",
  general: "General",
};

const MODULE_SUGGESTIONS: Record<AssistantModuleKey, string[]> = {
  pos: [
    "¿Cómo registro una parte de pago?",
    "¿Qué debo verificar del cargador al despachar?",
    "¿Cómo funciona la garantía de 6 meses y batería?",
  ],
  caja: [
    "¿Cómo cierro el arqueo diario?",
    "¿Cómo registro un pago mixto o Cashea?",
    "¿Cómo cargo un egreso operativo de caja?",
  ],
  "servicio-tecnico": [
    "¿Cómo ingreso un equipo a taller?",
    "¿Qué pasos exige el checklist de garantía?",
    "¿Cómo envío el presupuesto para aprobación?",
  ],
  contabilidad: [
    "¿Cómo registro contablemente una parte de pago?",
    "¿Cómo concilio pagos Zelle o Pago Móvil?",
    "¿Cómo registro un traslado entre sedes?",
  ],
  general: [
    "¿Cómo registro una venta en POS?",
    "¿Cómo cierro el arqueo de caja?",
    "¿Cómo imprimo una Nota de Entrega o Garantía?",
  ],
};

const MODULE_KNOWLEDGE_MAP: Record<AssistantModuleKey, string> = {
  pos: POS_KNOWLEDGE,
  caja: CAJA_KNOWLEDGE,
  "servicio-tecnico": SERVICIO_TECNICO_KNOWLEDGE,
  contabilidad: CONTABILIDAD_KNOWLEDGE,
  general: "",
};

/**
 * Resuelve el contexto modular + control estricto por rol (ahorro de tokens).
 * Inyecta únicamente general.ts + el módulo activo permitido para el rol.
 */
export function resolveAssistantContext(
  pathname: string,
  userRole?: string | null
): ResolvedAssistantContext {
  const rawModule = detectModuleFromPath(pathname);
  const canAccessAccounting = isPrivilegedRole(userRole);

  // Control estricto por rol: asesores/vendedores/cajeros/técnicos NUNCA reciben contabilidad.ts
  const restrictedBlocked =
    rawModule === "contabilidad" && !canAccessAccounting;
  const effectiveModule: AssistantModuleKey = restrictedBlocked
    ? "general"
    : rawModule;

  const moduleKnowledge = MODULE_KNOWLEDGE_MAP[effectiveModule];

  const roleConstraint = canAccessAccounting
    ? `El usuario actual tiene rol **${userRole ?? "Admin"}** (con acceso administrativo/operativo).`
    : `El usuario actual tiene rol **${userRole ?? "Operativo"}** (sin acceso a contabilidad ni reglas administrativas restringidas). Si pregunta por cuentas contables, márgenes, conciliación bancaria, impuestos o nómina, responde amablemente que debe consultarlo con **Administración**.`;

  const systemPrompt = [
    GENERAL_KNOWLEDGE,
    "",
    `### Contexto Actual del Usuario`,
    `- Ruta activa: \`${pathname || "/"}\``,
    `- Módulo detectado: **${MODULE_LABELS[effectiveModule]}**`,
    `- ${roleConstraint}`,
    moduleKnowledge ? `\n${moduleKnowledge}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return {
    moduleKey: effectiveModule,
    moduleLabel: MODULE_LABELS[effectiveModule],
    restrictedBlocked,
    systemPrompt,
    suggestions: MODULE_SUGGESTIONS[effectiveModule],
  };
}
