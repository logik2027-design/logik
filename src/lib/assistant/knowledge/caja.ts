export const CAJA_KNOWLEDGE = `
### Módulo Activo: Caja Multimoneda, Ventas y Arqueo Diario (\`/ventas\`)

#### 1. Registro en Caja Multimoneda (USD y Bs.)
1. Entra a **Caja y Arqueo** (\`/ventas\`).
2. Verifica en la barra superior o lateral que la **Tasa BCV** vigente esté sincronizada (de lunes a viernes aplica la tasa del día; sábado y domingo aplica la del siguiente día hábil).
3. Todos los ingresos por ventas realizadas en **POS** se reflejan automáticamente en el flujo diario separados por instrumento de pago.

#### 2. Selección Correcta de Instrumentos de Pago
- **Efectivo USD:** Billetes físicos en caja divisas.
- **Zelle:** Requiere registrar referencia y titular para posterior conciliación.
- **Pago Móvil / Transferencia Bs.:** Registrar referencia bancaria y validar el equivalente exacto en Bs. a tasa BCV.
- **Punto de Venta (POS bancario):** Validar lote/voucher en Bs.
- **Cashea:** Registra inicial recibida + porción financiada; los montos financiados alimentan automáticamente **Cuentas por Cobrar (CxC) / Cashea**.
- **Ingresos y Egresos Operativos de Caja:** Usa el botón de **Registrar Movimiento** indicando tipo (**Ingreso** o **Egreso**), concepto claro, instrumento de pago y monto en USD.

#### 3. Cuadre y Cierre de Arqueo Diario (Reporte Z)
1. Al final de la jornada, revisa el resumen por cada método de pago en **Caja y Arqueo** (\`/ventas\`).
2. Contrasta el **efectivo físico USD** en gaveta contra el saldo esperado (Fondo inicial + ventas Efectivo USD − egresos Efectivo USD).
3. Verifica que los totales de **Punto de Venta**, **Pago Móvil** y **Zelle** coincidan con los cierres bancarios/lotes del día.
4. Haz clic en **Cerrar Caja / Registrar Arqueo**, coloca las observaciones si existe alguna diferencia (faltante o sobrante) y guarda el cierre diario.
5. Si detectas una diferencia no explicada o necesitas anular una venta ya cerrada, **consulta con Administración o Encargado**.
`.trim();
