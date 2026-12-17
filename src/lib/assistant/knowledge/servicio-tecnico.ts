export const SERVICIO_TECNICO_KNOWLEDGE = `
### Módulo Activo: Servicio Técnico, Taller y Garantías (\`/taller\`, \`/garantias\`, \`/repuestos\`)

#### 1. Recepción de Equipos en Laboratorio
1. Entra a **Servicio Técnico** (\`/taller\`) y haz clic en **+ Nueva Orden**.
2. Registra los datos del **Cliente** (nombre, cédula/RIF, teléfono, correo) y del **Equipo** (marca, modelo y **serial \`S/N\`** obligatorio).
3. Marca exactamente el **checklist de accesorios recibidos** (cargador original, cable de poder, bolso/funda, batería, tornillería completa) y documenta cualquier marca estética en **Notas estéticas**.
4. Describe la **falla reportada por el cliente**, asigna prioridad y técnico responsable, e imprime la **Orden de Servicio Técnico** (en \`/print-center\` soporta modo **Doble Copia**: Original Taller / Copia Cliente).

#### 2. Diagnóstico, Presupuesto y Preparación
1. Abre la ficha de la orden (\`/taller/[orderId]\`) y pasa el estado a **En Diagnóstico**.
2. Registra cada hallazgo en la **Bitácora** (marca si es nota interna o visible para el cliente en \`/seguimiento/[code]\`).
3. Carga las líneas de **Presupuesto** (repuestos y mano de obra) y cambia el estado a **Esperando Aprobación**.
4. No inicies reparaciones con costo adicional sin aprobación confirmada del cliente.
5. Una vez aprobado, pasa a **En Reparación** y luego a **Control de Calidad** (limpieza térmica, prueba de estrés, RAM, SSD, batería y puertos).

#### 3. Preparación / Certificación de Equipos Refurbished
- Todo equipo refurbished debe superar la inspección técnica completa (placa, limpieza interna, pasta térmica, prueba de temperatura, RAM, salud SMART del SSD, **prueba de batería mínimo 2 horas**, pantalla/bisagras, teclado/Wi-Fi y **cargador verificado**) antes de pasar a stock vendible.

#### 4. Gestión de Garantías (\`/garantias\`) y Entregas
1. Verifica vigencia y serial \`S/N\` en **Garantías** (\`/garantias\`): **6 meses (180 días)** en equipos refurbished y **2 horas** de autonomía mínima en batería.
2. Verifica que el equipo no presente exclusiones (golpes, fracturas, derrame de líquidos, picos eléctricos o sellos removidos).
3. Para entregar el equipo, cambia el estado a **Listo para Entrega** y luego **Entregado**, validando cargador, accesorios recibidos y firma de conformidad del cliente.
`.trim();
