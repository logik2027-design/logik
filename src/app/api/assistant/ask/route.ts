import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { resolveAssistantContext } from "@/lib/assistant/resolver";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

interface AskRequestBody {
  message?: unknown;
  pathname?: unknown;
  history?: unknown;
}

const DEFAULT_AI_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_AI_MODEL = "llama-3.3-70b-versatile";

function createAuthedSupabaseClient(accessToken?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: accessToken
      ? {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      : undefined,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as AskRequestBody | null;
    if (!body || typeof body.message !== "string" || !body.message.trim()) {
      return NextResponse.json(
        { error: "Escribe una consulta válida para el Asistente LogiK." },
        { status: 400 }
      );
    }

    const message = body.message.trim().slice(0, 1200);
    const pathname =
      typeof body.pathname === "string" && body.pathname.startsWith("/")
        ? body.pathname.slice(0, 200)
        : "/";

    // 1. Validar sesión autenticada y obtener rol real del usuario
    const authHeader = request.headers.get("authorization") ?? "";
    const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : "";

    let userId: string | null = null;
    let userRole = "Asesor";
    let isAuthenticated = false;

    const authedSupabase = createAuthedSupabaseClient(bearerToken || undefined);

    if (bearerToken && authedSupabase) {
      const { data: userData, error: userError } =
        await authedSupabase.auth.getUser(bearerToken);

      if (!userError && userData?.user) {
        isAuthenticated = true;
        userId = userData.user.id;
        const userEmail = userData.user.email ?? "";

        // Consultar rol real desde public.user_permissions (sin confiar en el cliente)
        if (userEmail) {
          const { data: permRow } = await authedSupabase
            .from("user_permissions")
            .select("role")
            .ilike("email", userEmail)
            .eq("active", true)
            .maybeSingle();

          if (permRow?.role) {
            userRole = String(permRow.role);
          } else if (
            typeof userData.user.app_metadata?.role === "string"
          ) {
            userRole = userData.user.app_metadata.role;
          }
        }
      }
    }

    // Soporte controlado para sesión demo local del ERP cuando no hay JWT de Supabase Auth
    if (!isAuthenticated) {
      const demoEmail = request.headers.get("x-logik-demo-email")?.trim();
      const demoRole = request.headers.get("x-logik-demo-role")?.trim();
      if (demoEmail) {
        isAuthenticated = true;
        userRole = demoRole || "Asesor";
      }
    }

    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Sesión requerida para usar el Asistente LogiK." },
        { status: 401 }
      );
    }

    // 2. Sanitizar y limitar historial estrictamente a los últimos 4 mensajes
    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const safeHistory: ChatHistoryMessage[] = rawHistory
      .filter(
        (item): item is ChatHistoryMessage =>
          Boolean(item) &&
          typeof item === "object" &&
          ((item as ChatHistoryMessage).role === "user" ||
            (item as ChatHistoryMessage).role === "assistant") &&
          typeof (item as ChatHistoryMessage).content === "string" &&
          (item as ChatHistoryMessage).content.trim().length > 0
      )
      .slice(-4)
      .map((item) => ({
        role: item.role,
        content: item.content.trim().slice(0, 1200),
      }));

    // 3. Resolver contexto modular + control estricto por rol
    const resolved = resolveAssistantContext(pathname, userRole);

    // 4. Verificar configuración del proveedor IA (modo configuración seguro si falta AI_API_KEY)
    const apiKey = process.env.AI_API_KEY?.trim();
    const baseUrl = (
      process.env.AI_BASE_URL?.trim() || DEFAULT_AI_BASE_URL
    ).replace(/\/+$/, "");
    const model = process.env.AI_MODEL?.trim() || DEFAULT_AI_MODEL;

    if (!apiKey) {
      const configAnswer = [
        "**Asistente LogiK en modo configuración.**",
        "",
        "Todavía no se ha configurado la variable de entorno **`AI_API_KEY`** en el servidor.",
        "",
        "1. Agrega **`AI_API_KEY`** en `.env.local` (desarrollo) o en **Vercel → Project Settings → Environment Variables**.",
        "2. Opcionalmente define **`AI_BASE_URL`** (por defecto Groq: `https://api.groq.com/openai/v1`) y **`AI_MODEL`** (por defecto `llama-3.3-70b-versatile`).",
        "3. Reinicia o redespliega la aplicación para activar las respuestas automáticas.",
      ].join("\n");

      return NextResponse.json({
        answer: configAnswer,
        moduleDetected: resolved.moduleKey,
        moduleLabel: resolved.moduleLabel,
        configMode: true,
      });
    }

    // 5. Llamada estándar compatible con OpenAI (/chat/completions)
    const aiResponse = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 700,
        messages: [
          { role: "system", content: resolved.systemPrompt },
          ...safeHistory,
          { role: "user", content: message },
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errDetail = await aiResponse.text().catch(() => "");
      console.error("[Asistente LogiK] Error del proveedor IA:", aiResponse.status, errDetail.slice(0, 300));
      return NextResponse.json(
        {
          error:
            "El proveedor de IA no respondió correctamente. Intenta nuevamente en unos segundos o verifica AI_BASE_URL / AI_MODEL.",
        },
        { status: 502 }
      );
    }

    const aiJson = (await aiResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const answer =
      aiJson.choices?.[0]?.message?.content?.trim() ||
      "No pude generar una guía para esa consulta. Por favor, reformúlala o consulta con Administración.";

    // 6. Guardar log de auditoría en assistant_logs en segundo plano (sin bloquear respuesta)
    if (authedSupabase && bearerToken) {
      void (async () => {
        try {
          await authedSupabase.from("assistant_logs").insert({
            user_id: userId,
            user_role: userRole,
            route_path: pathname,
            module_detected: resolved.moduleKey,
            question: message,
            answer,
          });
        } catch (logErr) {
          console.error("[Asistente LogiK] No se pudo guardar en assistant_logs:", logErr);
        }
      })();
    }

    return NextResponse.json({
      answer,
      moduleDetected: resolved.moduleKey,
      moduleLabel: resolved.moduleLabel,
      configMode: false,
    });
  } catch (err) {
    console.error("[Asistente LogiK] Error interno:", err);
    return NextResponse.json(
      { error: "Ocurrió un error al procesar tu consulta en el Asistente LogiK." },
      { status: 500 }
    );
  }
}
