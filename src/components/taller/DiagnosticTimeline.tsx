"use client";

import * as React from "react";
import { Eye, Lock, Camera, Send, X } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import type { DiagnosticEntry } from "@/lib/workshop-data";
import { cn } from "@/lib/utils";

export interface DiagnosticTimelineProps {
  entries: DiagnosticEntry[];
  technicianName: string;
  onAddEntry: (entry: Omit<DiagnosticEntry, "id" | "timestamp">) => void;
}

export function DiagnosticTimeline({
  entries,
  technicianName,
  onAddEntry,
}: DiagnosticTimelineProps) {
  const [message, setMessage] = React.useState("");
  const [isPublic, setIsPublic] = React.useState(true);
  const [attachedPhotos, setAttachedPhotos] = React.useState<
    { label: string; url: string }[]
  >([]);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const selectedFiles = Array.from(files);
    e.target.value = "";
    setUploadingPhoto(true);

    try {
      const uploaded: { label: string; url: string }[] = [];
      for (const file of selectedFiles) {
        if (supabase) {
          const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
          const path = `orders/${Date.now()}-${safeName}`;
          const { error } = await supabase.storage
            .from("workshop-evidence")
            .upload(path, file, { upsert: true });

          if (!error) {
            const { data } = supabase.storage
              .from("workshop-evidence")
              .getPublicUrl(path);
            uploaded.push({ label: file.name, url: data.publicUrl });
            continue;
          }
        }
        uploaded.push({ label: file.name, url: URL.createObjectURL(file) });
      }
      setAttachedPhotos((prev) => [...prev, ...uploaded]);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAddSamplePhoto = () => {
    // Evidencia técnica SVG embebida limpia (prueba térmica) para demo rápida
    const svg = encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" fill="#0A0A0A"/><rect x="16" y="16" width="288" height="168" rx="8" fill="#14161A" stroke="#1E293B"/><text x="32" y="54" fill="#94A3B8" font-family="monospace" font-size="11">LOGIK LAB · PRUEBA TÉRMICA</text><text x="32" y="106" fill="#FFFFFF" font-family="monospace" font-size="32" font-weight="bold">72°C MÁX</text><rect x="32" y="128" width="180" height="6" rx="3" fill="#1E293B"/><rect x="32" y="128" width="128" height="6" rx="3" fill="#0052FF"/><text x="32" y="160" fill="#0052FF" font-family="monospace" font-size="11">✓ PASTA ARCTIC MX-4 · 0% THROTTLING</text></svg>`
    );
    setAttachedPhotos((prev) => [
      ...prev,
      {
        label: "evidencia-termica-logik.svg",
        url: `data:image/svg+xml;utf8,${svg}`,
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    onAddEntry({
      author: technicianName,
      visibility: isPublic ? "public" : "internal",
      message: trimmed,
      photos: attachedPhotos.length > 0 ? attachedPhotos : undefined,
    });
    setMessage("");
    setAttachedPhotos([]);
  };

  return (
    <Card padding="lg" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2>Historial de Diagnóstico y Bitácora</h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Las notas públicas aparecen automáticamente en el enlace de
            seguimiento del cliente.
          </p>
        </div>
        <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
          {entries.length} registros
        </span>
      </div>

      {/* Nueva entrada de bitácora */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4 space-y-3"
      >
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            isPublic
              ? "Escribe un avance claro para el cliente (ej. Se completó limpieza térmica, temp. estable en 72°C)..."
              : "Escribe una nota técnica interna solo visible para el taller (ej. Medición rail 19V OK)..."
          }
          className="w-full resize-none rounded-xl border border-[#CBD5E1] bg-white p-3 text-sm text-[#0A0A0A] placeholder:text-[#94A3B8] focus:border-[#0052FF] focus:outline-none focus:ring-2 focus:ring-[#0052FF]/15"
        />

        {attachedPhotos.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {attachedPhotos.map((photo, idx) => (
              <div
                key={`${photo.label}-${idx}`}
                className="relative overflow-hidden rounded-lg border border-[#CBD5E1] bg-white p-1"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.label}
                  className="h-14 w-24 rounded object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setAttachedPhotos((prev) =>
                      prev.filter((_, i) => i !== idx)
                    )
                  }
                  className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0A0A0A]/80 text-white hover:bg-[#0A0A0A]"
                  aria-label="Quitar foto"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            {/* Toggle Visible para el cliente */}
            <label className="inline-flex cursor-pointer items-center gap-2 select-none">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#0052FF]"
              />
              <span className="text-xs font-semibold text-[#0A0A0A]">
                Visible para el cliente
              </span>
            </label>

            {/* Adjuntar evidencia */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingPhoto}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#475569] hover:border-[#0052FF]/40 hover:text-[#0A0A0A] disabled:opacity-50"
            >
              <Camera className="h-3.5 w-3.5" />
              {uploadingPhoto ? "Subiendo..." : "Adjuntar foto"}
            </button>
            <button
              type="button"
              onClick={handleAddSamplePhoto}
              className="text-[11px] font-medium text-[#0052FF] hover:underline"
            >
              + Evidencia demo
            </button>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            shape="pill"
            disabled={!message.trim()}
          >
            <Send className="h-3.5 w-3.5" />
            Registrar avance
          </Button>
        </div>
      </form>

      {/* Línea de tiempo cronológica */}
      <div className="space-y-3">
        {entries.map((entry) => {
          const isPublicEntry = entry.visibility === "public";
          return (
            <div
              key={entry.id}
              className={cn(
                "rounded-xl p-4 transition-colors",
                isPublicEntry
                  ? "border border-[#E2E8F0] border-l-[3px] border-l-[#0052FF] bg-white"
                  : "border border-dashed border-[#CBD5E1] bg-[#F8FAFC]"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      isPublicEntry
                        ? "bg-[#EBF2FF] text-[#0052FF]"
                        : "bg-[#E2E8F0]/70 text-[#475569]"
                    )}
                  >
                    {isPublicEntry ? (
                      <>
                        <Eye className="h-3 w-3" />
                        Visible al cliente
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        Interna
                      </>
                    )}
                  </span>
                  <span className="text-xs font-semibold text-[#0A0A0A]">
                    {entry.author}
                  </span>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-[#94A3B8]">
                  {entry.timestamp}
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[#0A0A0A]">
                {entry.message}
              </p>

              {entry.photos && entry.photos.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {entry.photos.map((photo, idx) => (
                    <div
                      key={`${photo.label}-${idx}`}
                      className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F6F8FB]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.url}
                        alt={photo.label}
                        className="h-24 w-40 object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
