"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  HelpCircle,
  Loader2,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePermissions } from "@/lib/permissions";
import { resolveAssistantContext } from "@/lib/assistant/resolver";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  configMode?: boolean;
}

/**
 * Renderiza texto inline con **negritas** y `código` sin dependencias externas.
 */
function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[#0A0A0A]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded border border-[#E5E7EB] bg-[#F8F9FA] px-1 py-0.5 font-mono text-[11px] text-[#0A0A0A]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Renderiza respuestas estructuradas con listas numeradas, viñetas y párrafos claros.
 */
function FormattedAssistantText({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; text: string }[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    if (isOrdered) {
      blocks.push(
        <ol
          key={`${keyPrefix}-ol`}
          className="my-1.5 list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-[#0A0A0A]"
        >
          {listItems.map((item, i) => (
            <li key={i} className="pl-0.5">
              {renderInlineFormatting(item.text)}
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul
          key={`${keyPrefix}-ul`}
          className="my-1.5 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-[#0A0A0A]"
        >
          {listItems.map((item, i) => (
            <li key={i} className="pl-0.5">
              {renderInlineFormatting(item.text)}
            </li>
          ))}
        </ul>
      );
    }
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) {
        flushList(`switch-ol-${idx}`);
      }
      listItems.push({ ordered: true, text: orderedMatch[1] });
      return;
    }

    const bulletMatch = line.match(/^[-•*]\s+(.*)$/);
    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) {
        flushList(`switch-ul-${idx}`);
      }
      listItems.push({ ordered: false, text: bulletMatch[1] });
      return;
    }

    flushList(`p-${idx}`);
    blocks.push(
      <p key={`p-${idx}`} className="text-[13px] leading-relaxed text-[#0A0A0A]">
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList("end");

  return <div className="space-y-1.5">{blocks}</div>;
}

export function LogikAssistantWidget() {
  const pathname = usePathname() || "/";
  const { user } = useAuth();
  const { currentUser } = usePermissions();

  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [messages, setMessages] = React.useState<AssistantMessage[]>([]);

  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  const context = React.useMemo(
    () => resolveAssistantContext(pathname, currentUser.role),
    [pathname, currentUser.role]
  );

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg].slice(-5, -1).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.access_token) {
          headers["Authorization"] = `Bearer ${session.access_token}`;
        }
      }

      if (!headers["Authorization"] && user?.email) {
        headers["x-logik-demo-email"] = user.email;
        headers["x-logik-demo-role"] = currentUser.role;
      }

      const res = await fetch("/api/assistant/ask", {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: trimmed,
          pathname,
          history: nextHistory,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        answer?: string;
        error?: string;
        configMode?: boolean;
      };

      const replyText =
        res.ok && data.answer
          ? data.answer
          : data.error ||
            "No pude responder en este momento. Intenta de nuevo o consulta con Administración.";

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: replyText,
          configMode: Boolean(data.configMode),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-err-${Date.now()}`,
          role: "assistant",
          content:
            "Error de conexión con el Asistente LogiK. Verifica tu red e intenta nuevamente.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div className="print:hidden">
      {/* Botón flotante discreto en la esquina inferior derecha */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir Asistente LogiK"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-[#0052FF] bg-[#0052FF] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(0,82,255,0.28)] transition-colors hover:bg-[#003ECC] focus:outline-none focus:ring-2 focus:ring-[#0052FF]/40"
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          <span>Asistente LogiK</span>
        </button>
      )}

      {/* Panel lateral / cajón compacto minimalista LogiK */}
      {open && (
        <aside
          role="dialog"
          aria-label="Asistente LogiK — Guía Operativa Interna"
          className="fixed bottom-4 right-4 z-50 flex h-[min(600px,calc(100vh-2rem))] w-[calc(100vw-2rem)] sm:w-[400px] flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] text-[#0A0A0A] shadow-[0_16px_48px_rgba(10,10,10,0.14)]"
        >
          {/* Cabecera limpia con indicador de contexto automático */}
          <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#FFFFFF] px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] text-[#0052FF]">
                <BookOpen className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight text-[#0A0A0A] truncate">
                  Asistente LogiK
                </p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0052FF]" />
                  <span className="font-mono text-[11px] font-medium text-[#475569]">
                    Contexto: {context.moduleLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  title="Limpiar conversación"
                  aria-label="Limpiar conversación"
                  className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F8F9FA] hover:text-[#0A0A0A] transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Cerrar Asistente"
                aria-label="Cerrar Asistente"
                className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F8F9FA] hover:text-[#0A0A0A] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Cuerpo de conversación */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto bg-[#FFFFFF] px-4 py-4 space-y-3"
          >
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-3.5 space-y-1.5">
                  <p className="text-xs font-semibold text-[#0A0A0A]">
                    Guía operativa paso a paso
                  </p>
                  <p className="text-xs leading-relaxed text-[#475569]">
                    Pregúntame cómo registrar una operación en{" "}
                    <strong className="text-[#0A0A0A]">
                      {context.moduleLabel}
                    </strong>{" "}
                    o selecciona una consulta frecuente:
                  </p>
                </div>

                {/* Sugerencias rápidas dinámicas por módulo */}
                <div className="space-y-2">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Preguntas frecuentes · {context.moduleLabel}
                  </p>
                  <div className="flex flex-col gap-2">
                    {context.suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        disabled={loading}
                        onClick={() => void sendQuestion(suggestion)}
                        className="w-full rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2.5 text-left text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0052FF] hover:bg-[#F8F9FA] disabled:opacity-50"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-3.5 py-2.5",
                      msg.role === "user"
                        ? "bg-[#0052FF] text-white text-[13px] leading-relaxed"
                        : "border border-[#E5E7EB] bg-[#F8F9FA] text-[#0A0A0A]"
                    )}
                  >
                    {msg.role === "user" ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <FormattedAssistantText content={msg.content} />
                    )}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] px-3.5 py-2 text-xs text-[#475569]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0052FF]" />
                  <span>Consultando guía operativa...</span>
                </div>
              </div>
            )}
          </div>

          {/* Barra de entrada + aviso discreto */}
          <div className="border-t border-[#E5E7EB] bg-[#FFFFFF] p-3 space-y-2">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Pregunta sobre ${context.moduleLabel}...`}
                disabled={loading}
                className="flex-1 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-xs text-[#0A0A0A] placeholder:text-[#64748B] focus:border-[#0052FF] focus:bg-[#FFFFFF] focus:outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Enviar consulta"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0052FF] text-white transition-colors hover:bg-[#003ECC] disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="text-center font-mono text-[10px] text-[#64748B]">
              Guía de consulta • No modifica registros
            </p>
          </div>
        </aside>
      )}
    </div>
  );
}
