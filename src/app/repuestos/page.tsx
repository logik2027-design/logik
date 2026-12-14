"use client";

import * as React from "react";
import { Search, Plus, Minus, Download, AlertTriangle, X } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { downloadCsv, useStore } from "@/components/store/StoreProvider";
import { getStockBadgeInfo, type Product } from "@/lib/mock-data";
import { cn, formatCurrency } from "@/lib/utils";

const SPARE_CATEGORIES: Product["category"][] = [
  "Almacenamiento",
  "Memoria RAM",
  "Energía",
  "Servicios",
];

export default function RepuestosPage() {
  const { products, exchangeRate, adjustStock, addProduct } = useStore();
  const [search, setSearch] = React.useState("");
  const [catFilter, setCatFilter] = React.useState<string>("Todos");
  const [modalOpen, setModalOpen] = React.useState(false);

  const [sku, setSku] = React.useState("");
  const [name, setName] = React.useState("");
  const [category, setCategory] =
    React.useState<Product["category"]>("Almacenamiento");
  const [priceUsd, setPriceUsd] = React.useState("");
  const [stock, setStock] = React.useState("5");
  const [minStock, setMinStock] = React.useState("3");

  const spareProducts = React.useMemo(
    () => products.filter((p) => p.category !== "Laptops"),
    [products]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return spareProducts.filter((p) => {
      const matchesCat = catFilter === "Todos" || p.category === catFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [spareProducts, search, catFilter]);

  const lowStockCount = spareProducts.filter(
    (p) => p.stock > 0 && p.stock <= p.minStock
  ).length;
  const outOfStockCount = spareProducts.filter((p) => p.stock === 0).length;
  const inventoryValue = spareProducts
    .filter((p) => p.category !== "Servicios")
    .reduce((sum, p) => sum + p.priceUsd * p.stock, 0);

  const handleExport = () => {
    downloadCsv(
      "repuestos-accesorios-logik.csv",
      ["SKU", "Descripción", "Categoría", "Stock", "Stock Mínimo", "Precio USD"],
      filtered.map((p) => [
        p.sku,
        p.name,
        p.category,
        p.stock,
        p.minStock,
        p.priceUsd.toFixed(2),
      ])
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(priceUsd);
    if (!sku.trim() || !name.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0)
      return;
    addProduct({
      sku,
      name,
      category,
      priceUsd: parsedPrice,
      stock: Number(stock) || 0,
      minStock: Number(minStock) || 2,
    });
    setSku("");
    setName("");
    setPriceUsd("");
    setStock("5");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Accesorios y Repuestos</h1>
          <p className="mt-1 text-sm text-[#52524E]">
            Control de stock mínimo para SSD NVMe, RAM, cargadores, pantallas e
            insumos de taller.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" shape="pill" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Exportar CSV
          </Button>
          <Button
            variant="primary"
            shape="pill"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Nuevo Repuesto
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card padding="md">
          <span className="field-label">SKUs Activos</span>
          <p className="kpi-amount mt-2">{spareProducts.length}</p>
        </Card>
        <Card padding="md">
          <span className="field-label">Stock Bajo</span>
          <p className="kpi-amount mt-2 text-[#B45309]">{lowStockCount}</p>
        </Card>
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Sin Stock</span>
            {outOfStockCount > 0 && (
              <AlertTriangle className="h-4 w-4 text-[#BE123C]" />
            )}
          </div>
          <p className="kpi-amount mt-2 text-[#BE123C]">{outOfStockCount}</p>
        </Card>
        <Card padding="md">
          <span className="field-label">Valor Inventario</span>
          <p className="kpi-amount mt-2">{formatCurrency(inventoryValue)}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card padding="md">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:max-w-md">
            <Input
              inputSize="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar SSD, RAM, cargador o SKU..."
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {["Todos", ...SPARE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  catFilter === cat
                    ? "bg-[#FFF0EB] text-[#FF4500] border border-[#FFCCBA]"
                    : "bg-[#E5E5E0] text-[#52524E] border border-transparent hover:bg-slate-200/70"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Table */}
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Repuesto / Accesorio</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead numeric>Mínimo</TableHead>
              <TableHead numeric>Stock Actual</TableHead>
              <TableHead numeric>Precio USD</TableHead>
              <TableHead numeric>Ref. VES</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((item) => {
              const info = getStockBadgeInfo(item.stock, item.minStock);
              return (
                <TableRow key={item.id}>
                  <TableCell className="sku-code font-semibold text-[#141414]">
                    {item.sku}
                  </TableCell>
                  <TableCell className="font-semibold text-[#141414]">
                    {item.name}
                  </TableCell>
                  <TableCell className="text-xs text-[#52524E]">
                    {item.category}
                  </TableCell>
                  <TableCell>
                    <Badge variant={info.variant}>{info.label}</Badge>
                  </TableCell>
                  <TableCell numeric className="text-[#8A8A84]">
                    {item.minStock}
                  </TableCell>
                  <TableCell numeric>
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustStock(item.id, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#D6D6CE] bg-white text-[#52524E] hover:border-[#FF4500]/40"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center font-mono">
                        {item.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustStock(item.id, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#D6D6CE] bg-white text-[#52524E] hover:border-[#FF4500]/40"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </TableCell>
                  <TableCell numeric>{formatCurrency(item.priceUsd)}</TableCell>
                  <TableCell numeric className="text-[#52524E]">
                    {formatCurrency(item.priceUsd * exchangeRate, "VES")}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Modal Nuevo Repuesto */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#D6D6CE] bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#D6D6CE] px-6 py-4">
              <h2>Nuevo Repuesto / Accesorio</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#52524E] hover:bg-[#E5E5E0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="SKU *"
                  placeholder="SKU-SSD-512"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  required
                />
                <div className="space-y-1.5">
                  <label className="field-label block">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Product["category"])
                    }
                    className="h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#141414] focus:border-[#FF4500] focus:outline-none"
                  >
                    {SPARE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <Input
                label="Descripción *"
                placeholder="SSD NVMe 512GB Gen4 o Pantalla 14 FHD IPS"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Precio USD *"
                  type="number"
                  step="0.01"
                  min="1"
                  value={priceUsd}
                  onChange={(e) => setPriceUsd(e.target.value)}
                  required
                />
                <Input
                  label="Stock"
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                />
                <Input
                  label="Mínimo"
                  type="number"
                  min="1"
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2.5 border-t border-[#E5E5E0] pt-4">
                <Button
                  variant="secondary"
                  shape="pill"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" shape="pill">
                  Guardar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
