import { NextResponse } from "next/server";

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

async function fetchBcvRate(): Promise<{
  rate: number;
  source: string;
  apiUpdatedAt?: string;
} | null> {
  // Fuente primaria: DolarAPI Venezuela (BCV oficial, incluye tasa publicada para siguiente día hábil los fines de semana)
  try {
    const res = await fetch("https://ve.dolarapi.com/v1/dolares/oficial", {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        promedio?: number;
        precio?: number;
        fechaActualizacion?: string;
      };
      const val = Number(data.promedio ?? data.precio);
      if (Number.isFinite(val) && val > 0) {
        return {
          rate: Number(val.toFixed(4)),
          source: "BCV Oficial (DolarAPI)",
          apiUpdatedAt: data.fechaActualizacion,
        };
      }
    }
  } catch {
    // intentar fallback
  }

  // Fallback: open.er-api.com (tasa oficial USD/VES)
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        rates?: Record<string, number>;
        time_last_update_utc?: string;
      };
      const val = Number(data.rates?.VES);
      if (Number.isFinite(val) && val > 0) {
        return {
          rate: Number(val.toFixed(4)),
          source: "BCV Referencial (ER-API)",
          apiUpdatedAt: data.time_last_update_utc,
        };
      }
    }
  } catch {
    // ignore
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
    fetchBcvRate(),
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
      bcvEffectiveDate: dayInfo.effectiveDate,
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
