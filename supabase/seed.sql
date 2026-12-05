-- ============================================================================
-- LOGIK — DATOS SEMILLA INICIALES (Ejecutar después de schema.sql)
-- ============================================================================

insert into public.products (id, sku, serial, catalog_slug, grade, name, category, price_usd, stock, min_stock)
values
  ('p-1', 'SKU-LNV-T14G2-I5', 'PF3X92KL-8410', 'lenovo-thinkpad-t14-gen-2-i5', 'Grado A+', 'Lenovo ThinkPad T14 Gen 2 (i5 · 16GB · 512GB)', 'Laptops', 465.00, 4, 2),
  ('p-2', 'SKU-LNV-X1CG9-I7', 'PF2K81ZQ-1102', 'lenovo-thinkpad-x1-carbon-gen-9', 'Grado A+', 'Lenovo ThinkPad X1 Carbon Gen 9 (i7 · 16GB · 512GB)', 'Laptops', 690.00, 2, 2),
  ('p-3', 'SKU-DEL-L5420-I5', '8H4K2P3-0542', 'dell-latitude-5420-i5', 'Grado A', 'Dell Latitude 5420 (i5 · 16GB · 512GB)', 'Laptops', 395.00, 5, 2),
  ('p-4', 'SKU-HPE-840G8-I7', '5CG1429MNP', 'hp-elitebook-840-g8-i7', 'Grado A+', 'HP EliteBook 840 G8 (i7 · 16GB · 1TB NVMe)', 'Laptops', 540.00, 3, 2),
  ('p-5', 'SKU-DEL-P5560-WKS', '9K2L8W3-5560', 'dell-precision-5560-workstation', 'Empresarial', 'Dell Precision 5560 (i7-H · 32GB · RTX A2000)', 'Laptops', 890.00, 2, 1),
  ('p-6', 'SKU-SSD-NVME-1TB', null, null, null, 'SSD NVMe PCIe Gen3 1TB Kingston NV2', 'Almacenamiento', 78.00, 9, 4),
  ('p-7', 'SKU-RAM-16G-3200', null, null, null, 'Memoria RAM 16GB DDR4 3200MHz SODIMM', 'Memoria RAM', 46.00, 3, 5),
  ('p-8', 'SKU-CHG-USBC-65W', null, null, null, 'Cargador Original USB-C 65W Lenovo / Dell', 'Energía', 35.00, 0, 4),
  ('p-9', 'SRV-MNT-THERMAL', null, null, null, 'Mantenimiento Térmico Profundo + Arctic MX-4', 'Servicios', 25.00, 99, 5)
on conflict (id) do nothing;

insert into public.sales (id, invoice, customer, items_count, payment_method, status, total_usd)
values
  ('s-1', 'FAC-004892', 'Andrés Eduardo Villalobos', 1, 'Punto de Venta', 'Pagado', 465.00),
  ('s-2', 'FAC-004891', 'Carlos Eduardo Méndez', 1, 'Cashea', 'Cashea', 690.00),
  ('s-3', 'FAC-004890', 'Inversiones Altamira C.A.', 3, 'Transferencia', 'Pendiente', 130.00),
  ('s-4', 'FAC-004889', 'Valentina Morales Peña', 1, 'Efectivo USD', 'En Taller', 170.00)
on conflict (id) do nothing;

insert into public.workshop_orders (
  id, folio, status, priority, technician_name, technician_initials,
  customer, device, accessories, aesthetic_notes, reported_issue,
  diagnostic_cost, estimated_response_date, quote_lines, quote_approved, timeline
)
values (
  'LGK-ST-0148',
  '#LGK-ST-0148',
  'Esperando Aprobación',
  'Urgente',
  'Marco Rojas',
  'MR',
  '{"fullName":"Andrés Eduardo Villalobos","idNumber":"V-24.819.302","phone":"+58 412-555-0194","email":"a.villalobos@estudio-ar.com","previousOrdersCount":3}'::jsonb,
  '{"type":"Laptop","brand":"Lenovo","model":"ThinkPad T14 Gen 2","serial":"PF3X92KL-8410","accessPassword":"Logik2026*","specs":{"processor":"i5-1145G7","ram":"16GB DDR4","storage":"512GB NVMe","batteryHealth":92}}'::jsonb,
  '{"originalCharger":true,"powerCable":true,"bagOrSleeve":false,"batteryPresent":true,"completeScrews":true}'::jsonb,
  'Leves marcas de uso en tapa superior y brillo mínimo en barra espaciadora.',
  'El equipo se calienta durante videollamadas prolongadas y el puerto USB-C principal presenta intermitencia al cargar.',
  15.00,
  '01/12/2026',
  '[{"id":"q-1","concept":"Mantenimiento térmico profundo + pasta Arctic MX-4","qty":1,"unitPrice":25},{"id":"q-2","concept":"Microsoldadura y reemplazo de puerto USB-C PD principal","qty":1,"unitPrice":45},{"id":"q-3","concept":"Conector USB-C original ThinkPad T14 Gen 2","qty":1,"unitPrice":18}]'::jsonb,
  false,
  '[{"id":"t-3","timestamp":"29/11/2026 · 10:40 AM","author":"Marco Rojas","visibility":"public","message":"Se detectó pasta térmica seca y ventilador obstruido. Temperatura bajo estrés alcanzó 94°C y el conector USB-C principal presenta desgaste interno. Presupuesto listo para tu aprobación."},{"id":"t-2","timestamp":"29/11/2026 · 10:12 AM","author":"Marco Rojas","visibility":"internal","message":"Se midió línea VBUS en puerto USB-C 1 con oscilación de 5V a 20V; pines internos con holgura mecánica."},{"id":"t-1","timestamp":"29/11/2026 · 08:35 AM","author":"Recepción LogiK","visibility":"public","message":"Equipo recibido en Taller LogiK con cargador original 65W."}]'::jsonb
)
on conflict (id) do nothing;
