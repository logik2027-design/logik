"use client";

import * as React from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Minus,
  Download,
  ExternalLink,
  X,
} from "lucide-react";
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
import {
  EXCHANGE_RATE_VES,
  getStockBadgeInfo,
  type Product,
} from "@/lib/mock-data";
import { cn, formatCurrency } from "@/lib/utils";

type StockFilter = "Todos" | "Stock OK" | "Stock Bajo" | "Sin Stock";

export default function InventarioPage() {
  const { products, addProduct, adjustStock } = useStore();
  const [search, setSearch] = React.useState("");
  const [stockFilter, setStockFilter] = React.useState<StockFilter>("Todos");
  const [modalOpen, setModalOpen] = React.useState(false);

  // New product form
  const [sku, setSku] = React.useState("");
  const [serial, setSerial] = React.useState("");
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState<Product["category"]>("Laptops");
  const [priceUsd, setPriceUsd] = React.useState("");
  const [stock, setStock] = React.useState("1");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const stockInfo = getStockBadgeInfo(p.stock, p.minStock);
      const matchesFilter =
        stockFilter === "Todos" || stockInfo.label === stockFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.serial && p.serial.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [products, search, stockFilter]);

  const handleExportCsv = () => {
    downloadCsv(
      "inventario-logik.csv",
      ["SKU", "Serial", "Producto", "Categoría", "Grado", "Stock", "Precio USD", "Ref VES"],
      filtered.map((p) => [
        p.sku,
        p.serial ?? "",
        p.name,
        p.category,
        p.grade ?? "",
        p.stock,
        p.priceUsd.toFixed(2),
        (p.priceUsd * EXCHANGE_RATE_VES).toFixed(2),
      ])
    );
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(priceUsd);
    if (!sku.trim() || !name.trim() || Number.isNaN(price) || price <= 0) return;
    addProduct({
      sku,
      serial,
      name,
      category,
      grade: category === "Laptops" ? "Grado A+" : undefined,
      priceUsd: price,
      stock: Number(stock) || 1,
      minStock: 2,
    });
    setSku("");
    setSerial("");
    setName("");
    setPriceUsd("");
    setStock("1");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Inventario · LogiK</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Laptops empresariales certificadas, repuestos de taller y precios en
            divisas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/catalogo" target="_blank">
            <Button variant="secondary" shape="pill">
              <ExternalLink className="h-4 w-4" />
              Catálogo Público
            </Button>
          </Link>
          <Button variant="secondary" shape="pill" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Exportar CSV
          </Button>
          <Button
            variant="primary"
            shape="pill"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Nuevo Producto
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card padding="md">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:max-w-md">
            <Input
              inputSize="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por equipo, SKU, Serial o categoría..."
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(["Todos", "Stock OK", "Stock Bajo", "Sin Stock"] as StockFilter[]).map(
              (filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setStockFilter(filter)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                    stockFilter === filter
                      ? "bg-[#EBF2FF] text-[#0052FF] border border-[#BFDBFE]"
                      : "bg-[#F1F5F9] text-[#475569] border border-transparent hover:bg-slate-200/70"
                  )}
                >
                  {filter}
                </button>
              )
            )}
          </div>
        </div>
      </Card>

      {/* Inventory Table */}
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU / Serial</TableHead>
              <TableHead>Equipo / Producto</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead numeric>Stock</TableHead>
              <TableHead numeric>Precio USD</TableHead>
              <TableHead numeric>Ref. VES</TableHead>
              <TableHead numeric>Ficha</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((product) => {
              const stockInfo = getStockBadgeInfo(
                product.stock,
                product.minStock
              );
              return (
                <TableRow key={product.id}>
                  <TableCell>
                    <p className="sku-code font-semibold text-[#0A0A0A]">
                      {product.sku}
                    </p>
                    {product.serial && (
                      <p className="font-mono text-[10px] text-[#94A3B8]">
                        S/N {product.serial}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="font-semibold max-w-[280px]">
                    <p className="truncate text-[#0A0A0A]">{product.name}</p>
                    {product.grade && (
                      <span className="font-mono text-[10px] font-semibold text-[#0052FF]">
                        {product.grade} · Certificado LogiK
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-[#475569]">
                    {product.category}
                  </TableCell>
                  <TableCell>
                    <Badge variant={stockInfo.variant}>{stockInfo.label}</Badge>
                  </TableCell>
                  <TableCell numeric>
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustStock(product.id, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0052FF]/40"
                        aria-label="Restar stock"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center font-mono">
                        {product.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustStock(product.id, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0052FF]/40"
                        aria-label="Sumar stock"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </TableCell>
                  <TableCell numeric>{formatCurrency(product.priceUsd)}</TableCell>
                  <TableCell numeric className="text-[#475569]">
                    {formatCurrency(product.priceUsd * EXCHANGE_RATE_VES, "VES")}
                  </TableCell>
                  <TableCell numeric>
                    {product.catalogSlug ? (
                      <Link
                        href={`/catalogo/${product.catalogSlug}`}
                        target="_blank"
                      >
                        <Button variant="ghost" size="sm">
                          Ver ficha
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </Link>
                    ) : (
                      <span className="text-xs text-[#94A3B8]">—</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Modal Nuevo Producto */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h2>Nuevo Producto en Inventario</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="SKU *"
                  placeholder="SKU-LNV-T14G3"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  required
                />
                <Input
                  label="Serial (Opcional)"
                  placeholder="PF4X19MN"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                />
              </div>

              <Input
                label="Nombre del Equipo / Producto *"
                placeholder="Lenovo ThinkPad T14 Gen 3 (i5 · 16GB · 512GB)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569]">
                    Categoría
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Product["category"])
                    }
                    className="h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
                  >
                    <option value="Laptops">Laptops</option>
                    <option value="Almacenamiento">Almacenamiento</option>
                    <option value="Memoria RAM">Memoria RAM</option>
                    <option value="Energía">Energía</option>
                    <option value="Servicios">Servicios</option>
                  </select>
                </div>
                <Input
                  label="Precio USD *"
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder="480.00"
                  value={priceUsd}
                  onChange={(e) => setPriceUsd(e.target.value)}
                  required
                />
                <Input
                  label="Stock Inicial"
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2.5 border-t border-[#F1F5F9] pt-4">
                <Button
                  variant="secondary"
                  shape="pill"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" shape="pill">
                  Guardar Producto
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
