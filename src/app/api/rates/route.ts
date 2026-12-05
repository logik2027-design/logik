import https from "node:https";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface BcvBusinessDayInfo {
  caracasDate: string;
  effectiveDate: string;
  isWeekend: boolean;
  ruleLabel: string;
}

/**
 * Calcula la fecha hábil aplicable según regla BCV Venezuela (America/Caracas):
 * - Lunes a Viernes: tasa correspondiente al día en curso.
 * - Sábado y Domingo: tasa del siguiente día hábil (Lunes).
 */
function getBcvBusinessDayInfo(now = new Date()): BcvBusinessDayInfo {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Caracas",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  });

  const parts = formatter.formatToParts(now);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? "2026");
  const month = Number(parts.find((p) => p.type === "month")?.value ?? "1");
  const day = Number(parts.find((p) => p.type === "day")?.value ?? "1");
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";

  const baseUtc = new Date(Date.UTC(year, month - 1, day));
  const caracasDate = baseUtc.toISOString().slice(0, 10);

  let daysToAdd = 0;
  let isWeekend = false;
  let ruleLabel = "Día hábil (L–V · tasa del día)";

  if (weekday === "Sat") {
    daysToAdd = 2;
    isWeekend = true;
    ruleLabel = "Sábado → Siguiente día hábil (Lunes)";
  } else if (weekday === "Sun") {
    daysToAdd = 1;
    isWeekend = true;
    ruleLabel = "Domingo → Siguiente día hábil (Lunes)";
  }

  const effectiveUtc = new Date(baseUtc.getTime() + daysToAdd * 86_400_000);
  const effectiveDate = effectiveUtc.toISOString().slice(0, 10);

  return {
    caracasDate,
    effectiveDate,
    isWeekend,
    ruleLabel,
  };
}

function fetchHtmlInsecure(url: string, timeoutMs = 8000): Promise<string> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        rejectUnauthorized: false,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Accept: "text/html,application/xhtml+xml",
        },
        timeout: timeoutMs,
      },
      (res) => {
        if (
          res.statusCode &&
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          fetchHtmlInsecure(res.headers.location, timeoutMs)
            .then(resolve)
            .catch(reject);
          return;
        }
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => resolve(body));
      }
    );
    req.on("timeout", () => {
      req.destroy(new Error("Timeout fetching BCV"));
    });
    req.on("error", reject);
  });
}

function parseBcvNumber(raw: string): number {
  const cleaned = raw.trim().replace(/\./g, "").replace(",", ".");
  return Number(cleaned);
}

async function fetchOfficialBcvWeb(): Promise<{
  rate: number;
  valueDate: string | null;
  valueDateLabel: string | null;
} | null> {
  try {
    const html = await fetchHtmlInsecure("https://www.bcv.org.ve/", 8000);
    const idx = html.indexOf('id="dolar"');
    if (idx === -1) return null;

    const snippet = html.slice(idx, idx + 1200);
    const rateMatch = snippet.match(/<strong[^>]*>\s*([0-9.,]+)\s*<\/strong>/i);
    if (!rateMatch?.[1]) return null;

    const rate = parseBcvNumber(rateMatch[1]);
    if (!Number.isFinite(rate) || rate <= 0) return null;

    const isoMatch = snippet.match(/content="(\d{4}-\d{2}-\d{2})/i);
    const labelMatch = snippet.match(
      /date-display-single[^>]*>\s*([^<]+?)\s*</i
    );

    return {
      rate: Number(rate.toFixed(4)),
      valueDate: isoMatch?.[1] ?? null,
      valueDateLabel: labelMatch?.[1]?.replace(/\s+/g, " ") ?? null,
    };
  } catch {
    return null;
  }
}

async function fetchDolarApiOficial(): Promise<{
  rate: number;
  valueDate: string | null;
} | null> {
  try {
    const res = await fetch("https://ve.dolarapi.com/v1/dolares/oficial", {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      promedio?: number;
      precio?: number;
      fechaActualizacion?: string;
    };
    const val = Number(data.promedio ?? data.precio);
    if (!Number.isFinite(val) || val <= 0) return null;
    return {
      rate: Number(val.toFixed(4)),
      valueDate: data.fechaActualizacion
        ? data.fechaActualizacion.slice(0, 10)
        : null,
    };
  } catch {
    return null;
  }
}

async function resolveBcvRate(dayInfo: BcvBusinessDayInfo): Promise<{
  rate: number;
  source: string;
  effectiveDate: string;
} | null> {
  const [bcvWeb, dolarApi] = await Promise.all([
    fetchOfficialBcvWeb(),
    fetchDolarApiOficial(),
  ]);

  // 1) Fin de semana (Sábado / Domingo): aplicar la tasa oficial del siguiente día hábil (Lunes)
  //    publicada directamente en bcv.org.ve con Fecha Valor del lunes.
  if (dayInfo.isWeekend) {
    if (bcvWeb) {
      return {
        rate: bcvWeb.rate,
        source: `BCV Oficial (${bcvWeb.valueDateLabel ?? "Siguiente día hábil"})`,
        effectiveDate: bcvWeb.valueDate ?? dayInfo.effectiveDate,
      };
    }
    if (dolarApi) {
      return {
        rate: dolarApi.rate,
        source: "BCV Oficial (DolarAPI fallback)",
        effectiveDate: dolarApi.valueDate ?? dayInfo.effectiveDate,
      };
    }
    return null;
  }

  // 2) Lunes a Viernes: aplicar la tasa correspondiente al día en curso (caracasDate).
  //    Si bcv.org.ve coincide con hoy, usarla directamente.
  if (bcvWeb && bcvWeb.valueDate === dayInfo.caracasDate) {
    return {
      rate: bcvWeb.rate,
      source: `BCV Oficial (${bcvWeb.valueDateLabel ?? dayInfo.caracasDate})`,
      effectiveDate: bcvWeb.valueDate,
    };
  }

  //    Si en la tarde de L-V el portal BCV ya publicó la tasa de mañana,
  //    priorizar DolarAPI si conserva la tasa vigente de hoy.
  if (dolarApi && dolarApi.valueDate === dayInfo.caracasDate) {
    return {
      rate: dolarApi.rate,
      source: `BCV Oficial del Día (${dayInfo.caracasDate})`,
      effectiveDate: dolarApi.valueDate,
    };
  }

  //    Fallback ordenado: portal oficial BCV, luego DolarAPI.
  if (bcvWeb) {
    return {
      rate: bcvWeb.rate,
      source: `BCV Oficial (${bcvWeb.valueDateLabel ?? "Vigente"})`,
      effectiveDate: bcvWeb.valueDate ?? dayInfo.effectiveDate,
    };
  }

  if (dolarApi) {
    return {
      rate: dolarApi.rate,
      source: "BCV Oficial (DolarAPI)",
      effectiveDate: dolarApi.valueDate ?? dayInfo.effectiveDate,
    };
  }

  return null;
}

async function fetchUsdtRate(): Promise<{
  rate: number;
  source: string;
} | null> {
  // Fuente primaria: Binance P2P USDT/VES (promedio de los 5 primeros anuncios activos)
  try {
    const res = await fetch(
      "https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0",
        },
        body: JSON.stringify({
          asset: "USDT",
          fiat: "VES",
          tradeType: "BUY",
          page: 1,
          rows: 5,
          payTypes: [],
          publisherType: null,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        data?: Array<{ adv?: { price?: string } }>;
      };
      const prices = (json.data ?? [])
        .map((item) => Number(item.adv?.price))
        .filter((p) => Number.isFinite(p) && p > 0);
      if (prices.length > 0) {
        const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
        return {
          rate: Number(avg.toFixed(4)),
          source: "Binance P2P (USDT/VES)",
        };
      }
    }
  } catch {
    // intentar fallback
  }

  // Fallback: DolarAPI paralelo
  try {
    const res = await fetch("https://ve.dolarapi.com/v1/dolares/paralelo", {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        promedio?: number;
        precio?: number;
      };
      const val = Number(data.promedio ?? data.precio);
      if (Number.isFinite(val) && val > 0) {
        return {
          rate: Number(val.toFixed(4)),
          source: "Referencia Paralelo / USDT (DolarAPI)",
        };
      }
    }
  } catch {
    // ignore
  }

  return null;
}

export async function GET() {
  const dayInfo = getBcvBusinessDayInfo();
  const [bcvRes, usdtRes] = await Promise.all([
    resolveBcvRate(dayInfo),
    fetchUsdtRate(),
  ]);

  const bcv = bcvRes?.rate ?? null;
  const usdt = usdtRes?.rate ?? null;
  const spreadPct =
    bcv && usdt && bcv > 0
      ? Number((((usdt - bcv) / bcv) * 100).toFixed(2))
      : null;

  return NextResponse.json(
    {
      bcv,
      usdt,
      bcvSource: bcvRes?.source ?? "Sin conexión",
      usdtSource: usdtRes?.source ?? "Sin conexión",
      caracasDate: dayInfo.caracasDate,
      bcvEffectiveDate: bcvRes?.effectiveDate ?? dayInfo.effectiveDate,
      isWeekend: dayInfo.isWeekend,
      bcvRuleLabel: dayInfo.ruleLabel,
      spreadPct,
      fetchedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60",
      },
    }
  );
}
