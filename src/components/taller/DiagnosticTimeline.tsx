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
      `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" fill="#090D0B"/><rect x="16" y="16" width="288" height="168" rx="8" fill="#121815" stroke="#222B26"/><text x="32" y="54" fill="#828D87" font-family="monospace" font-size="11">LOGIK LAB · PRUEBA TÉRMICA</text><text x="32" y="106" fill="#FFFFFF" font-family="monospace" font-size="32" font-weight="bold">72°C MÁX</text><rect x="32" y="128" width="180" height="6" rx="3" fill="#222B26"/><rect x="32" y="128" width="128" height="6" rx="3" fill="#B6FF00"/><text x="32" y="160" fill="#B6FF00" font-family="monospace" font-size="11">✓ PASTA ARCTIC MX-4 · 0% THROTTLING</text></svg>`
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
          <p className="text-xs text-[#4B5550] mt-0.5">
            Las notas públicas aparecen automáticamente en el enlace de
            seguimiento del cliente.
          </p>
        </div>
        <span className="font-mono text-xs text-[#828D87] tabular-nums">
          {entries.length} registros
        </span>
      </div>

      {/* Nueva entrada de bitácora */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-4 space-y-3"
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
          className="w-full resize-none rounded-xl border border-[#CBD5E1] bg-white p-3 text-sm text-[#090D0B] placeholder:text-[#828D87] focus:border-[#B6FF00] focus:outline-none focus:ring-2 focus:ring-[#B6FF00]/15"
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
                  className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#090D0B]/80 text-white hover:bg-[#090D0B]"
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
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#B6FF00]"
              />
              <span className="text-xs font-semibold text-[#090D0B]">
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1DD] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4B5550] hover:border-[#B6FF00]/40 hover:text-[#090D0B] disabled:opacity-50"
            >
              <Camera className="h-3.5 w-3.5" />
              {uploadingPhoto ? "Subiendo..." : "Adjuntar foto"}
            </button>
            <button
              type="button"
              onClick={handleAddSamplePhoto}
              className="text-[11px] font-medium text-[#2D5A00] hover:underline"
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
                  ? "border border-[#DCE1DD] border-l-[3px] border-l-[#B6FF00] bg-white"
                  : "border border-dashed border-[#CBD5E1] bg-[#F8FAFC]"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      isPublicEntry
                        ? "bg-[#F2FFD6] text-[#2D5A00]"
                        : "bg-[#DCE1DD]/70 text-[#4B5550]"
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
                  <span className="text-xs font-semibold text-[#090D0B]">
                    {entry.author}
                  </span>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-[#828D87]">
                  {entry.timestamp}
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[#090D0B]">
                {entry.message}
              </p>

              {entry.photos && entry.photos.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {entry.photos.map((photo, idx) => (
                    <div
                      key={`${photo.label}-${idx}`}
                      className="overflow-hidden rounded-lg border border-[#DCE1DD] bg-[#F7F8F7]"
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
