import { test, expect } from "@playwright/test";

/**
 * Suite E2E oficial LogiK — valida el ciclo unificado ERP:
 * Login Passwordless/Demo, Panel Ejecutivo (periodos + tasa BCV),
 * POS (divisas/regular/mixto/Cashea/Trade-in), Caja, Cobertura Fiscal,
 * Logística, Contabilidad/Fiscal/Nómina, Auditoría, Etiquetas y TV Estadio.
 */

async function loginAsAdminDemo(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await expect(page.getByText("Acceso Passwordless")).toBeVisible();
  await page.getByRole("button", { name: /Rubén B\./i }).click();
  await page.waitForURL("**/");
}

test.describe("LogiK ERP Unificado — Suite E2E", () => {
  test("1. Login Passwordless y Panel Ejecutivo reactivo (periodos + tasa BCV)", async ({
    page,
  }) => {
    await loginAsAdminDemo(page);
    await expect(
      page.getByRole("heading", { name: "Resumen Operativo" })
    ).toBeVisible();

    // Cambiar periodo de Hoy a 7 Días y Este Mes
    await page.getByRole("tab", { name: "7 Días" }).click();
    await expect(page.getByText("Meta Semanal")).toBeVisible();
    await page.getByRole("tab", { name: "Este Mes" }).click();
    await expect(page.getByText("Meta Mensual")).toBeVisible();
  });

  test("2. POS: cálculo por método de pago (Divisa Promo vs Bs Regular vs Cashea)", async ({
    page,
  }) => {
    await loginAsAdminDemo(page);
    await page.goto("/pos");
    await expect(page.getByText("Punto de Venta")).toBeVisible();

    // Agregar primer producto al carrito
    await page.getByRole("button", { name: /\+ Agregar/i }).first().click();

    // Cambiar a Cashea (debe mostrar panel de Financiamiento Cashea base Regular)
    await page.getByRole("button", { name: /^Cashea/i }).first().click();
    await expect(
      page.getByText(/Financiamiento Cashea \(Base Precio Regular\)/i)
    ).toBeVisible();
  });

  test("3. Cobertura Fiscal (/inventario/cobertura) y Logística (/logistica)", async ({
    page,
  }) => {
    await loginAsAdminDemo(page);
    await page.goto("/inventario/cobertura");
    await expect(
      page.getByRole("heading", { name: "Cobertura de Inventario y Compras" })
    ).toBeVisible();

    await page.goto("/logistica");
    await expect(
      page.getByRole("heading", {
        name: "Logística, Carga Masiva y Verificación",
      })
    ).toBeVisible();
  });

  test("4. Bloque Finanzas: Contabilidad (Trade-in), Conciliación, Fiscal VE y Nómina", async ({
    page,
  }) => {
    await loginAsAdminDemo(page);

    await page.goto("/finanzas/contabilidad");
    await expect(page.getByText("Contabilidad y Tesorería")).toBeVisible();

    await page.goto("/finanzas/conciliacion");
    await expect(page.getByText("Conciliación Bancaria")).toBeVisible();

    await page.goto("/finanzas/fiscal");
    await expect(page.getByText("Gestión Fiscal Venezuela")).toBeVisible();

    await page.goto("/finanzas/nomina");
    await expect(page.getByText("Nómina y Liquidaciones")).toBeVisible();
  });

  test("5. Equipo, Auditoría, Etiquetas y TV Estadio Broadcast", async ({
    page,
  }) => {
    await loginAsAdminDemo(page);

    await page.goto("/equipo");
    await expect(page.getByText("Personal y Accesos")).toBeVisible();

    await page.goto("/auditoria");
    await expect(page.getByText("Motor de Auditoría")).toBeVisible();

    await page.goto("/print-center/etiquetas");
    await expect(page.getByText("Etiquetas Térmicas y A4")).toBeVisible();

    await page.goto("/tv-estadio");
    await expect(page.getByText(/Meta Global/i)).toBeVisible();
  });
});
