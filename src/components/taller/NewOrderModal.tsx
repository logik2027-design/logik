"use client";

import * as React from "react";
import { X } from "lucide-react";
import { Button, Input } from "@/components/ui";
import type { OrderPriority } from "@/lib/workshop-data";

export interface NewOrderModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: {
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
  }) => void;
}

export function NewOrderModal({ open, onClose, onCreate }: NewOrderModalProps) {
  const [customerName, setCustomerName] = React.useState("");
  const [customerId, setCustomerId] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [brand, setBrand] = React.useState("Lenovo");
  const [model, setModel] = React.useState("");
  const [serial, setSerial] = React.useState("");
  const [reportedIssue, setReportedIssue] = React.useState("");
  const [priority, setPriority] = React.useState<OrderPriority>("Normal");
  const [technicianName, setTechnicianName] = React.useState("Marco Rojas");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !model.trim() || !reportedIssue.trim()) return;
    onCreate({
      customerName: customerName.trim(),
      customerId: customerId.trim(),
      customerPhone: customerPhone.trim() || "+58 412-555-0100",
      customerEmail: customerEmail.trim(),
      brand: brand.trim() || "Lenovo",
      model: model.trim(),
      serial: serial.trim() || `SN-${Math.floor(100000 + Math.random() * 900000)}`,
      reportedIssue: reportedIssue.trim(),
      priority,
      technicianName,
    });
    setCustomerName("");
    setCustomerId("");
    setCustomerPhone("");
    setCustomerEmail("");
    setModel("");
    setSerial("");
    setReportedIssue("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-xl rounded-2xl border border-[#D6D6CE] bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#D6D6CE] px-6 py-4">
          <div>
            <h2>Nueva Orden de Servicio Técnico</h2>
            <p className="text-xs text-[#52524E]">
              Registra el ingreso de un equipo al tablero de Taller LogiK.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#52524E] hover:bg-[#E5E5E0] hover:text-[#141414]"
            aria-label="Cerrar modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Cliente *"
              placeholder="Nombre completo"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
            <Input
              label="Teléfono / WhatsApp"
              placeholder="+58 412-555-0194"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
            <Input
              label="Marca"
              placeholder="Lenovo / Dell / HP"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
            <Input
              label="Modelo *"
              placeholder="ThinkPad T14 Gen 2"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              required
            />
            <Input
              label="Serial (S/N)"
              placeholder="PF3X92KL"
              value={serial}
              onChange={(e) => setSerial(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#52524E]">
                Prioridad &amp; Técnico
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as OrderPriority)}
                  className="h-11 rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#141414] focus:border-[#FF4500] focus:outline-none"
                >
                  <option value="Normal">Normal</option>
                  <option value="Urgente">Urgente</option>
                </select>
                <select
                  value={technicianName}
                  onChange={(e) => setTechnicianName(e.target.value)}
                  className="h-11 rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#141414] focus:border-[#FF4500] focus:outline-none"
                >
                  <option value="Marco Rojas">Marco Rojas</option>
                  <option value="Camila Duarte">Camila Duarte</option>
                  <option value="Luis Mendoza">Luis Mendoza</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#52524E]">
              Falla Reportada *
            </label>
            <textarea
              rows={3}
              required
              value={reportedIssue}
              onChange={(e) => setReportedIssue(e.target.value)}
              placeholder="Describe el problema reportado por el cliente..."
              className="w-full resize-none rounded-xl border border-[#CBD5E1] bg-white p-3 text-sm text-[#141414] placeholder:text-[#8A8A84] focus:border-[#FF4500] focus:outline-none focus:ring-2 focus:ring-[#FF4500]/15"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E5E0] pt-4">
            <Button variant="secondary" shape="pill" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" shape="pill">
              Crear Orden
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
