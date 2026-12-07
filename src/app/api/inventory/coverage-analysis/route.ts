import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import {
  LogikCoverageService,
  type OriginType,
  type PurchaseBatchRecord,
  type SerialUnitRecord,
} from "@/lib/coverage-service";

export const dynamic = "force-dynamic";

function getScopedSupabaseClient(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  const authHeader = req.headers.get("authorization");
  return createClient(url, anonKey, {
    global: authHeader ? { headers: { Authorization: authHeader } } : undefined,
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function GET(req: NextRequest) {
  const supabase = getScopedSupabaseClient(req);
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase no configurado en el servidor." },
      { status: 500 }
    );
  }

  const branch = req.nextUrl.searchParams.get("branch") || "Consolidada";
  const since30d = new Date(Date.now() - 30 * 86_400_000).toISOString();

  const [prodRes, unitsRes, batchesRes, salesRes, settingsRes] =
    await Promise.all([
      supabase.from("products").select("id, sku, name, category, price_usd, stock"),
      supabase
        .from("serial_units")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("purchase_batches")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("sales")
        .select("id, payment_method, payment_splits, items_count, total_usd, status, created_at")
        .gte("created_at", since30d),
      supabase
        .from("app_settings")
        .select("exchange_rate, usdt_rate, regular_surcharge_pct")
        .eq("id", "default")
        .maybeSingle(),
    ]);

  if (prodRes.error) {
    return NextResponse.json(
      { error: prodRes.error.message },
      { status: 500 }
    );
  }

  const products = (prodRes.data ?? []).map((r) => ({
    id: String(r.id),
    sku: String(r.sku),
    name: String(r.name),
    category: String(r.category),
    priceUsd: Number(r.price_usd ?? 0),
    stock: Number(r.stock ?? 0),
  }));

  const serialUnits: SerialUnitRecord[] = (unitsRes.data ?? []).map((r) => ({
    id: String(r.id),
    serialNumber: String(r.serial_number),
    sku: String(r.sku),
    productId: r.product_id ? String(r.product_id) : null,
    batchId: r.batch_id ? String(r.batch_id) : null,
    branch: String(r.branch ?? "Sede Principal"),
    status: r.status as SerialUnitRecord["status"],
    originType: r.origin_type as OriginType,
    documentReference: String(r.document_reference ?? ""),
    hasFiscalCredit: Boolean(r.has_fiscal_credit),
    baseCostUsd: Number(r.base_cost_usd ?? 0),
    logisticsCostUsd: Number(r.logistics_cost_usd ?? 0),
    prepCostUsd: Number(r.prep_cost_usd ?? 0),
    landedCostUsd: Number(
      r.landed_cost_usd ??
        Number(r.base_cost_usd ?? 0) +
          Number(r.logistics_cost_usd ?? 0) +
          Number(r.prep_cost_usd ?? 0)
    ),
    createdAt: String(r.created_at),
  }));

  const batches: PurchaseBatchRecord[] = (batchesRes.data ?? []).map((r) => ({
    id: String(r.id),
    batchCode: String(r.batch_code),
    sku: String(r.sku),
    productId: r.product_id ? String(r.product_id) : null,
    branch: String(r.branch ?? "Sede Principal"),
    originType: r.origin_type as OriginType,
    documentReference: String(r.document_reference ?? ""),
    hasFiscalCredit: Boolean(r.has_fiscal_credit),
    quantity: Number(r.quantity ?? 1),
    baseCostUsd: Number(r.base_cost_usd ?? 0),
    logisticsCostUsd: Number(r.logistics_cost_usd ?? 0),
    prepCostUsd: Number(r.prep_cost_usd ?? 0),
    landedCostUsd: Number(
      r.landed_cost_usd ??
        Number(r.base_cost_usd ?? 0) +
          Number(r.logistics_cost_usd ?? 0) +
          Number(r.prep_cost_usd ?? 0)
    ),
    status: r.status as PurchaseBatchRecord["status"],
    notes: r.notes ? String(r.notes) : null,
    createdAt: String(r.created_at),
  }));

  const sales30d = (salesRes.data ?? []).map((r) => ({
    id: String(r.id),
    paymentMethod: String(r.payment_method),
    paymentSplits: Array.isArray(r.payment_splits)
      ? (r.payment_splits as { method: string; amountUsd: number }[])
      : null,
    itemsCount: Number(r.items_count ?? 1),
    totalUsd: Number(r.total_usd ?? 0),
    status: String(r.status ?? "Pagado"),
    createdAt: String(r.created_at),
  }));

  const bcvRate = Number(settingsRes.data?.exchange_rate ?? 936.35);
  const usdtRate = Number(settingsRes.data?.usdt_rate ?? 1086.18);
  const regularSurchargePct = Number(
    settingsRes.data?.regular_surcharge_pct ?? 30
  );

  const analysis = LogikCoverageService.analyze({
    branch,
    products,
    serialUnits,
    batches,
    sales30d,
    bcvRate,
    usdtRate,
    regularSurchargePct,
  });

  return NextResponse.json(analysis);
}

export async function POST(req: NextRequest) {
  const supabase = getScopedSupabaseClient(req);
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase no configurado." },
      { status: 500 }
    );
  }

  try {
    const body = (await req.json()) as {
      sku: string;
      productId?: string;
      branch?: string;
      originType: OriginType;
      documentReference?: string;
      quantity: number;
      baseCostUsd: number;
      logisticsCostUsd: number;
      prepCostUsd: number;
      notes?: string;
      createTransitUnits?: boolean;
    };

    if (!body.sku || !body.quantity || body.quantity <= 0) {
      return NextResponse.json(
        { error: "SKU y cantidad válidos son obligatorios." },
        { status: 400 }
      );
    }

    const now = Date.now();
    const id = `pb-${now}`;
    const prefix =
      body.originType === "NACIONAL_FACTURA" ? "ORD-NAC" : "ORD-MIA";
    const batchCode = `${prefix}-${String(now).slice(-5)}`;
    const hasFiscalCredit = body.originType === "NACIONAL_FACTURA";
    const branch =
      body.branch && body.branch !== "Consolidada"
        ? body.branch
        : "Sede Principal";
    const documentReference =
      body.documentReference?.trim() ||
      (hasFiscalCredit
        ? `PROFORMA-NAC-${String(now).slice(-4)}`
        : `MIA-EST-${String(now).slice(-4)}`);

    const { data: batchData, error: batchErr } = await supabase
      .from("purchase_batches")
      .insert({
        id,
        batch_code: batchCode,
        sku: body.sku,
        product_id: body.productId ?? null,
        branch,
        origin_type: body.originType,
        document_reference: documentReference,
        has_fiscal_credit: hasFiscalCredit,
        quantity: Number(body.quantity),
        base_cost_usd: Number(body.baseCostUsd) || 0,
        logistics_cost_usd: Number(body.logisticsCostUsd) || 0,
        prep_cost_usd: Number(body.prepCostUsd) || 0,
        status: body.createTransitUnits ? "EN_TRANSITO" : "SUGERIDA",
        notes: body.notes?.trim() || null,
      })
      .select()
      .single();

    if (batchErr) {
      return NextResponse.json(
        { error: batchErr.message },
        { status: 403 }
      );
    }

    if (body.createTransitUnits) {
      const unitsToInsert = Array.from({ length: Number(body.quantity) }).map(
        (_, i) => ({
          id: `su-${now}-${i + 1}`,
          serial_number: `${body.sku.slice(-6)}-${String(now).slice(-4)}-${i + 1}`,
          sku: body.sku,
          product_id: body.productId ?? null,
          batch_id: id,
          branch,
          status: "EN_TRANSITO",
          origin_type: body.originType,
          document_reference: documentReference,
          has_fiscal_credit: hasFiscalCredit,
          base_cost_usd: Number(body.baseCostUsd) || 0,
          logistics_cost_usd: Number(body.logisticsCostUsd) || 0,
          prep_cost_usd: Number(body.prepCostUsd) || 0,
        })
      );
      await supabase.from("serial_units").insert(unitsToInsert);
    }

    return NextResponse.json({ ok: true, batch: batchData }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error inesperado" },
      { status: 500 }
    );
  }
}
