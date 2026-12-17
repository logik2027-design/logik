export const POS_KNOWLEDGE = `
### Módulo Activo: Punto de Venta (POS), Cotizaciones y Clientes (\`/pos\`, \`/cotizaciones\`, \`/clientes\`)

#### 1. Ventas por Serial (\`S/N\`)
1. Entra a **Punto de Venta (POS)** (\`/pos\`).
2. Busca el equipo por modelo, SKU o escanea/escribe el **serial único (\`S/N\`)** de la unidad física.
3. Verifica que el equipo tenga stock disponible y grado estético correcto (**Grado A+**, **Grado A** o **Grado B**).
4. Selecciona o registra los datos del **Cliente** (Nombre/Razón Social, C.I./RIF, teléfono y dirección).

#### 2. Modalidades de Precio y Métodos de Pago
- **Divisas (Precio Promo):** Aplica cuando el pago es en **Efectivo USD** o **Zelle**.
- **Regular (Bs. / BCV):** Aplica cuando el pago es en **Bolívares** (Pago Móvil, Punto de Venta o Transferencia) usando la tasa BCV vigente y el recargo configurado.
- **Cashea:** Todo se calcula sobre **Precio Regular**, sin importar el método con que se pague la inicial. Ingresa el código de orden Cashea para que el sistema calcule el deducible y la cuenta por cobrar (CxC) automáticamente.
- **Pago Mixto (Divisas + Bs.):** La porción pagada en divisas se calcula a **Precio Promo** y la porción en Bs. a **Precio Regular**; el sistema calcula el monto restante automáticamente al elegir el segundo método.

#### 3. Verificación Obligatoria de Cargador al Despacho
- Antes de cerrar cualquier venta o despacho de laptop, es **obligatorio verificar la entrega del cargador** (watts y conector compatibles).
- Si excepcionalmente el equipo se entrega **sin cargador**, debe marcarse la autorización correspondiente e indicar el motivo en las observaciones de la Nota de Entrega.

#### 4. Registro de Equipos en Parte de Pago (Trade-in)
1. En la sección de pagos del **POS** (\`/pos\`), agrega el método **Parte de Pago (Trade-in)**.
2. Ingresa el **monto acordado en USD**, el **modelo exacto del equipo recibido** y su **número de serial (\`S/N\`)**.
3. Completa el saldo restante con el segundo método de pago (Efectivo USD, Zelle, Pago Móvil, Punto, etc.).
4. El equipo recibido queda trazado en la Nota de Entrega para su posterior ingreso a revisión técnica/contabilidad.

#### 5. Garantías Comerciales en POS
- **Laptops Refurbished Certificadas:** Garantía de **6 meses (180 días)** por fallas de hardware verificadas en Taller LogiK (no cubre golpes, líquidos, picos eléctricos ni manipulación de terceros).
- **Garantía de Batería:** Se garantiza una autonomía mínima operativa de **2 horas** bajo uso estándar de oficina (el desgaste natural posterior fuera de ese umbral no es falla de placa).
- Al finalizar la venta, imprime la **Nota de Entrega** y el **Certificado de Garantía** desde \`/print-center\` o directamente desde el comprobante de venta.
`.trim();
