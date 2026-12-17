export const CONTABILIDAD_KNOWLEDGE = `
### Módulo Activo: Contabilidad, Tesorería, Fiscal, Logística y Cobertura (Solo Admin / Encargado)

#### 1. Criterios Básicos de Cuentas y Asientos (\`/finanzas/contabilidad\`)
- Todo registro contable manual debe respetar **partida doble** (el total del **Debe** debe ser exactamente igual al total del **Haber**).
- Cuentas base operativas documentadas en LogiK:
  - \`1.1.01\` · Caja Divisas USD
  - \`1.1.02\` · Bancos Nacionales Bs. / Zelle
  - \`1.1.03\` · Cuentas por Cobrar (CxC) / Cashea
  - \`1.1.04\` · Inventario Trade-in (Parte de Pago)
  - \`1.1.05\` · Inventario Refurbished / Repuestos
  - \`5.1.01\` · Gastos Operativos / Laboratorio
- Si necesitas crear una cuenta contable nueva o reclasificar un saldo fiscal especial no listado aquí, **consulta con Administración / Contador**.

#### 2. Gastos Operativos y Equipos en Parte de Pago (Trade-in)
- **Gastos operativos:** Deben registrarse con soporte/concepto claro (insumos de laboratorio, fletes, servicios) contra la cuenta de caja o banco desde donde salió el pago.
- **Parte de pago (Trade-in):** Al recibir un equipo como parte de pago, su valor acordado en USD ingresa como activo en \`1.1.04 · Inventario Trade-in\` con referencia al serial \`S/N\` y factura de venta asociada.

#### 3. Cuentas por Cobrar (CxC), Cashea y Conciliación Bancaria
- **CxC y Cashea (\`/reportes\`):** Las ventas financiadas por Cashea reflejan automáticamente el monto financiado, el deducible/comisión de la plataforma y el neto por cobrar.
- **Conciliación Bancaria (\`/finanzas/conciliacion\`):** Cruza las operaciones bancarizadas (Zelle, Pago Móvil, Punto de Venta, Transferencia, Cashea) colocando la referencia bancaria real para marcarlas como **CONCILIADO**.

#### 4. Gestión Fiscal Venezuela (\`/finanzas/fiscal\`) y Cobertura (\`/inventario/cobertura\`)
- **Fiscal:** Controla débito fiscal IVA (16%), crédito fiscal proveniente de compras nacionales con factura (\`NACIONAL_FACTURA\`), retenciones (IVA/ISLR) e IGTF (3% sobre pagos en divisas efectivo).
- **Cobertura de Inventario:** Monitorea días de cobertura fiscal restante (<10 días = Alerta Roja) y reorden Miami (<21 días = Alerta Ámbar) usando el **Simulador de Compra**.

#### 5. Traslados entre Sedes / Depósitos (\`/logistica\`)
1. Entra a **Logística y Carga Masiva** (\`/logistica\`).
2. Crea un traslado indicando **Sede Origen**, **Sede Destino**, **SKU / Serial \`S/N\`**, cantidad y guía de transporte.
3. Imprime la **Orden de Despacho** en \`/print-center\` con precinto de seguridad y confirma la recepción en la sede destino para cerrar el traslado y ejecutar **Verificación de Inventarios**.
`.trim();
