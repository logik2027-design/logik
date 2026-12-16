"use client";

import * as React from "react";
import {
  INITIAL_WORKSHOP_ORDERS,
  type WorkshopOrder,
  type DiagnosticEntry,
  type OrderPriority,
  type QuoteLine,
} from "@/lib/workshop-data";
import { supabase } from "@/lib/supabase";
import type { ServiceOrderStatus } from "@/components/logik";

const STORAGE_KEY = "logik_workshop_orders_v1";

interface NewOrderPayload {
  customerName: string;
  customerId: string;
  customerPhone: string;
  customerEmail: string;
  brand: string;
  model: string;
  serial: string;
  reportedIssue: string;
  priority: OrderPriority;
  technicianName: string;
}

interface WorkshopContextValue {
  orders: WorkshopOrder[];
  isRemoteConnected: boolean;
  getOrderById: (id: string) => WorkshopOrder | undefined;
  updateOrderStatus: (id: string, status: ServiceOrderStatus) => void;
  addDiagnosticEntry: (
    orderId: string,
    entry: Omit<DiagnosticEntry, "id" | "timestamp">
  ) => void;
  addQuoteLine: (orderId: string, line: Omit<QuoteLine, "id">) => void;
  removeQuoteLine: (orderId: string, lineId: string) => void;
  approveOrderQuote: (orderId: string) => void;
  createOrder: (payload: NewOrderPayload) => WorkshopOrder;
  resetDemoData: () => void;
}

const WorkshopContext = React.createContext<WorkshopContextValue | null>(null);

function formatNow() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  const hh = now.getHours();
  const mins = String(now.getMinutes()).padStart(2, "0");
  const ampm = hh >= 12 ? "PM" : "AM";
  const h12 = String(hh % 12 || 12).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} · ${h12}:${mins} ${ampm}`;
}

export function WorkshopProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = React.useState<WorkshopOrder[]>(
    supabase ? [] : INITIAL_WORKSHOP_ORDERS
  );
  const [hydrated, setHydrated] = React.useState(false);

  // Cargar desde Supabase (si está configurado) o desde localStorage
  React.useEffect(() => {
    let active = true;

    async function loadOrders() {
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from("workshop_orders")
            .select("*")
            .order("created_at", { ascending: false });

          if (active && !error && data) {
            setOrders(
              data.map((row) => ({
                id: row.id,
                folio: row.folio,
                status: row.status as ServiceOrderStatus,
                priority: row.priority as OrderPriority,
                createdAt: new Date(row.created_at).toLocaleString("es-VE"),
                elapsedLabel: "en línea",
                technician: {
                  name: row.technician_name,
                  initials: row.technician_initials,
                },
                customer: row.customer,
                device: row.device,
                accessories: row.accessories,
                aestheticNotes: row.aesthetic_notes ?? "",
                reportedIssue: row.reported_issue,
                diagnosticCost: Number(row.diagnostic_cost),
                estimatedResponseDate: row.estimated_response_date ?? "En 24h",
                quoteLines: Array.isArray(row.quote_lines)
                  ? row.quote_lines
                  : [],
                quoteApproved: Boolean(row.quote_approved),
                quoteApprovedAt: row.quote_approved_at ?? undefined,
                timeline: Array.isArray(row.timeline) ? row.timeline : [],
              }))
            );
          }
          if (active) setHydrated(true);
          return;
        } catch {
          // fallback to localStorage
        }
      }

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as WorkshopOrder[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setOrders(parsed);
          }
        }
      } catch {
        // ignore
      } finally {
        if (active) setHydrated(true);
      }
    }

    loadOrders();

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as WorkshopOrder[];
          if (Array.isArray(parsed)) setOrders(parsed);
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      active = false;
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  React.useEffect(() => {
    if (!hydrated || supabase) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders, hydrated]);

  const getOrderById = React.useCallback(
    (id: string) => {
      const normalized = id.replace(/^#/, "").toUpperCase();
      return orders.find(
        (o) =>
          o.id.toUpperCase() === normalized ||
          o.folio.replace(/^#/, "").toUpperCase() === normalized
      );
    },
    [orders]
  );

  const updateOrderStatus = React.useCallback(
    (id: string, status: ServiceOrderStatus) => {
      setOrders((prev) =>
        prev.map((order) => (order.id === id ? { ...order, status } : order))
      );
      if (supabase) {
        void supabase
          .from("workshop_orders")
          .update({ status })
          .eq("id", id);
      }
    },
    []
  );

  const addDiagnosticEntry = React.useCallback(
    (orderId: string, entry: Omit<DiagnosticEntry, "id" | "timestamp">) => {
      const newEntry: DiagnosticEntry = {
        ...entry,
        id: `t-${Date.now()}`,
        timestamp: formatNow(),
      };
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          const nextTimeline = [newEntry, ...order.timeline];
          if (supabase) {
            void supabase
              .from("workshop_orders")
              .update({ timeline: nextTimeline })
              .eq("id", orderId);
          }
          return { ...order, timeline: nextTimeline };
        })
      );
    },
    []
  );

  const addQuoteLine = React.useCallback(
    (orderId: string, line: Omit<QuoteLine, "id">) => {
      const newLine: QuoteLine = {
        ...line,
        id: `q-${Date.now()}`,
      };
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          const nextLines = [...order.quoteLines, newLine];
          if (supabase) {
            void supabase
              .from("workshop_orders")
              .update({
                quote_lines: nextLines,
                quote_approved: false,
                quote_approved_at: null,
              })
              .eq("id", orderId);
          }
          return {
            ...order,
            quoteLines: nextLines,
            quoteApproved: false,
            quoteApprovedAt: undefined,
          };
        })
      );
    },
    []
  );

  const removeQuoteLine = React.useCallback(
    (orderId: string, lineId: string) => {
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          const nextLines = order.quoteLines.filter((l) => l.id !== lineId);
          if (supabase) {
            void supabase
              .from("workshop_orders")
              .update({ quote_lines: nextLines })
              .eq("id", orderId);
          }
          return { ...order, quoteLines: nextLines };
        })
      );
    },
    []
  );

  const approveOrderQuote = React.useCallback((orderId: string) => {
    const approvedTime = formatNow();
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const approvalNote: DiagnosticEntry = {
          id: `t-${Date.now()}`,
          timestamp: approvedTime,
          author: order.customer.fullName,
          visibility: "public",
          message:
            "Presupuesto aprobado en línea por el cliente. Orden autorizada para pasar a reparación.",
        };
        const nextStatus: ServiceOrderStatus =
          order.status === "Esperando Aprobación"
            ? "En Reparación"
            : order.status;
        const nextTimeline = [approvalNote, ...order.timeline];

        if (supabase) {
          void supabase
            .from("workshop_orders")
            .update({
              status: nextStatus,
              quote_approved: true,
              quote_approved_at: approvedTime,
              timeline: nextTimeline,
            })
            .eq("id", orderId);
        }

        return {
          ...order,
          quoteApproved: true,
          quoteApprovedAt: approvedTime,
          status: nextStatus,
          timeline: nextTimeline,
        };
      })
    );
  }, []);

  const createOrder = React.useCallback(
    (payload: NewOrderPayload): WorkshopOrder => {
      const nextNum = 151 + orders.length;
      const id = `LGK-ST-0${nextNum}`;
      const initials = payload.technicianName
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      const nowStr = formatNow();
      const created: WorkshopOrder = {
        id,
        folio: `#${id}`,
        status: "Recibido",
        priority: payload.priority,
        createdAt: nowStr,
        elapsedLabel: "ahora",
        technician: { name: payload.technicianName, initials },
        customer: {
          fullName: payload.customerName,
          idNumber: payload.customerId || "Por registrar",
          phone: payload.customerPhone,
          email: payload.customerEmail || "cliente@logik.tech",
          previousOrdersCount: 1,
        },
        device: {
          type: "Laptop",
          brand: payload.brand,
          model: payload.model,
          serial: payload.serial.toUpperCase(),
          accessPassword: "Sin clave",
          specs: {
            processor: "Por verificar",
            ram: "Por verificar",
            storage: "Por verificar",
            batteryHealth: 100,
          },
        },
        accessories: {
          originalCharger: true,
          powerCable: true,
          bagOrSleeve: false,
          batteryPresent: true,
          completeScrews: true,
        },
        aestheticNotes: "Ingreso registrado desde tablero de Taller LogiK.",
        reportedIssue: payload.reportedIssue,
        diagnosticCost: 15,
        estimatedResponseDate: "En 24h",
        quoteLines: [],
        quoteApproved: false,
        timeline: [
          {
            id: `t-${Date.now()}`,
            timestamp: nowStr,
            author: "Recepción LogiK",
            visibility: "public",
            message: `Equipo ${payload.brand} ${payload.model} recibido en Taller LogiK.`,
          },
        ],
      };

      setOrders((prev) => [created, ...prev]);

      if (supabase) {
        void supabase.from("workshop_orders").insert({
          id: created.id,
          folio: created.folio,
          status: created.status,
          priority: created.priority,
          technician_name: created.technician.name,
          technician_initials: created.technician.initials,
          customer: created.customer,
          device: created.device,
          accessories: created.accessories,
          aesthetic_notes: created.aestheticNotes,
          reported_issue: created.reportedIssue,
          diagnostic_cost: created.diagnosticCost,
          estimated_response_date: created.estimatedResponseDate,
          quote_lines: created.quoteLines,
          quote_approved: false,
          timeline: created.timeline,
        });
      }

      return created;
    },
    [orders.length]
  );

  const resetDemoData = React.useCallback(() => {
    setOrders(INITIAL_WORKSHOP_ORDERS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = React.useMemo(
    () => ({
      orders,
      isRemoteConnected: Boolean(supabase),
      getOrderById,
      updateOrderStatus,
      addDiagnosticEntry,
      addQuoteLine,
      removeQuoteLine,
      approveOrderQuote,
      createOrder,
      resetDemoData,
    }),
    [
      orders,
      getOrderById,
      updateOrderStatus,
      addDiagnosticEntry,
      addQuoteLine,
      removeQuoteLine,
      approveOrderQuote,
      createOrder,
      resetDemoData,
    ]
  );

  return (
    <WorkshopContext.Provider value={value}>
      {children}
    </WorkshopContext.Provider>
  );
}

export function useWorkshop() {
  const ctx = React.useContext(WorkshopContext);
  if (!ctx) {
    throw new Error("useWorkshop must be used within WorkshopProvider");
  }
  return ctx;
}
