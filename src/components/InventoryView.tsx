import React, { useState } from "react";
import { MaterialItem, CompanyProfile, StockMovement } from "../types";
import {
  Search,
  Filter,
  Package,
  QrCode,
  ArrowRightLeft,
  Plus,
  Minus,
  AlertTriangle,
  Sparkles,
  Calendar,
  Layers,
  MapPin,
  ScanLine,
} from "lucide-react";

interface InventoryViewProps {
  materials: MaterialItem[];
  activeCompany: CompanyProfile;
  onUpdateMaterialStock: (id: string, newStock: number, notes: string) => void;
  onTransferStock: (id: string, qty: number, from: string, to: string) => void;
  onOpenQrModal: (material: MaterialItem) => void;
  onOpenScanSimulator: () => void;
  onQuickReorder: (material: MaterialItem) => void;
  onAddMaterial?: (newMat: Partial<MaterialItem>) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  materials,
  activeCompany,
  onUpdateMaterialStock,
  onTransferStock,
  onOpenQrModal,
  onOpenScanSimulator,
  onQuickReorder,
  onAddMaterial,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [adjustingMaterial, setAdjustingMaterial] = useState<MaterialItem | null>(null);
  const [adjustQty, setAdjustQty] = useState<number>(0);
  const [adjustType, setAdjustType] = useState<"IN" | "OUT">("IN");
  const [adjustNotes, setAdjustNotes] = useState("");

  // New Material Form Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMatName, setNewMatName] = useState("");
  const [newMatSku, setNewMatSku] = useState("");
  const [newMatCategory, setNewMatCategory] = useState("");
  const [newMatUnit, setNewMatUnit] = useState("Unidades");
  const [newMatStock, setNewMatStock] = useState(100);
  const [newMatMinStock, setNewMatMinStock] = useState(20);
  const [newMatMaxStock, setNewMatMaxStock] = useState(500);
  const [newMatPrice, setNewMatPrice] = useState(50);
  const [newMatDaily, setNewMatDaily] = useState(5);
  const [newMatLocation, setNewMatLocation] = useState("Almacén Principal");

  const categories = ["ALL", ...(activeCompany.aiConfig.categories || [])];

  const filteredMaterials = materials.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === "ALL" || m.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleApplyAdjustment = () => {
    if (!adjustingMaterial || adjustQty <= 0) return;
    const current = adjustingMaterial.currentStock;
    const updated = adjustType === "IN" ? current + adjustQty : Math.max(0, current - adjustQty);
    onUpdateMaterialStock(adjustingMaterial.id, updated, adjustNotes || `Ajuste manual ${adjustType}`);
    setAdjustingMaterial(null);
    setAdjustQty(0);
    setAdjustNotes("");
  };

  const handleCreateMaterialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatName.trim()) return;

    if (onAddMaterial) {
      onAddMaterial({
        name: newMatName.trim(),
        sku: newMatSku.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        category: newMatCategory || (activeCompany.aiConfig.categories?.[0] || "General"),
        unit: newMatUnit,
        currentStock: newMatStock,
        minStock: newMatMinStock,
        maxStock: newMatMaxStock,
        unitPrice: newMatPrice,
        dailyConsumption: newMatDaily,
        location: newMatLocation,
      });
    }

    setShowAddModal(false);
    setNewMatName("");
    setNewMatSku("");
  };

  return (
    <div className="space-y-6">
      
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            Inventario Inteligente de Materia Prima
            <span className="text-xs bg-blue-50 text-blue-800 font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
              {materials.length} Insumos
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Existencias, ritmo de consumo diario, cálculo predictivo de agotamiento y control por almacenes.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            Registrar Materia Prima
          </button>

          <button
            onClick={onOpenScanSimulator}
            className="px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all"
          >
            <ScanLine className="w-4 h-4 text-emerald-400" />
            Escáner QR / Código de Barras
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por SKU, nombre de material o ubicación..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto scrollbar-none">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          {categories.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? "bg-blue-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cat === "ALL" ? "Todas las Categorías" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Material / SKU</th>
                <th className="py-3.5 px-4">Categoría</th>
                <th className="py-3.5 px-4">Stock Actual</th>
                <th className="py-3.5 px-4">Consumo Diario</th>
                <th className="py-3.5 px-4">Agotamiento Estimado</th>
                <th className="py-3.5 px-4">Ubicación</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMaterials.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 text-xs">
                    No se encontraron materias primas con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredMaterials.map((mat) => {
                  const daysLeft = Math.round(
                    mat.currentStock / (mat.dailyConsumption || 1)
                  );
                  const isLow = mat.currentStock <= mat.minStock;

                  return (
                    <tr
                      key={mat.id}
                      className="hover:bg-slate-50 transition-colors group"
                    >
                      <td className="py-3.5 px-4 font-medium text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() => onOpenQrModal(mat)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-500 hover:text-blue-900 border border-slate-200 transition-colors"
                            title="Ver Código QR"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                          <div>
                            <p className="font-bold text-slate-900 text-xs">{mat.name}</p>
                            <p className="text-[10px] font-mono font-semibold text-blue-900">
                              {mat.sku} • ${mat.unitPrice} / {mat.unit}
                            </p>
                            {mat.batchNumber && (
                              <p className="text-[9px] text-amber-700 font-semibold flex items-center gap-1 mt-0.5">
                                <Calendar className="w-2.5 h-2.5" /> Lote: {mat.batchNumber} (Vence: {mat.expirationDate})
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold">
                          {mat.category}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono font-extrabold text-xs ${
                              isLow ? "text-rose-700" : "text-slate-900"
                            }`}
                          >
                            {mat.currentStock.toLocaleString()} {mat.unit}
                          </span>
                          {isLow && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[9px] font-bold border border-rose-200 flex items-center gap-0.5">
                              <AlertTriangle className="w-2.5 h-2.5" /> Bajo Min
                            </span>
                          )}
                        </div>
                        <div className="w-24 bg-slate-100 rounded-full h-1.5 mt-1 overflow-hidden border border-slate-200">
                          <div
                            className={`h-full ${
                              isLow ? "bg-rose-500" : "bg-emerald-500"
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                (mat.currentStock / mat.maxStock) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-slate-600 font-medium">
                        {mat.dailyConsumption} {mat.unit} / día
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`font-bold ${
                            daysLeft <= 7
                              ? "text-rose-700"
                              : daysLeft <= 14
                              ? "text-amber-700"
                              : "text-emerald-700"
                          }`}
                        >
                          ~{daysLeft} Días Restantes
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 text-[11px] flex items-center gap-1 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {mat.location}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setAdjustingMaterial(mat);
                              setAdjustQty(10);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-[11px] font-bold transition-colors"
                          >
                            Ajustar Stock
                          </button>
                          {isLow && (
                            <button
                              onClick={() => onQuickReorder(mat)}
                              className="px-3 py-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-[11px] font-bold shadow-sm transition-all flex items-center gap-1"
                            >
                              <Sparkles className="w-3 h-3 text-emerald-400" />
                              Pedir Reposición
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Stock Adjustment Modal */}
      {adjustingMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">
              Ajuste de Stock: {adjustingMaterial.name}
            </h3>
            <p className="text-xs text-slate-600">
              Stock actual: <strong className="text-slate-900">{adjustingMaterial.currentStock} {adjustingMaterial.unit}</strong>
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setAdjustType("IN")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  adjustType === "IN"
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                    : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                }`}
              >
                + Entrada (Recepción)
              </button>
              <button
                onClick={() => setAdjustType("OUT")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  adjustType === "OUT"
                    ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                    : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                }`}
              >
                - Salida (Consumo)
              </button>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Cantidad de {adjustingMaterial.unit}:
              </label>
              <input
                type="number"
                value={adjustQty}
                onChange={(e) => setAdjustQty(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Motivo / Nota de Movimiento:
              </label>
              <input
                type="text"
                value={adjustNotes}
                onChange={(e) => setAdjustNotes(e.target.value)}
                placeholder="Ejemplo: Entrada de lote de proveedor o consumo de producción..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setAdjustingMaterial(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold hover:bg-slate-200"
              >
                Cancelar
              </button>
              <button
                onClick={handleApplyAdjustment}
                className="px-4 py-2 rounded-xl bg-blue-900 text-white text-xs font-bold hover:bg-blue-800 shadow-md"
              >
                Guardar Ajuste
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Material Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-600" />
                Registrar Nueva Materia Prima
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMaterialSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nombre del Insumo / Materia Prima:
                </label>
                <input
                  type="text"
                  required
                  value={newMatName}
                  onChange={(e) => setNewMatName(e.target.value)}
                  placeholder="Ej. Resina de Polietileno HD-50"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Código SKU / Referencia:
                  </label>
                  <input
                    type="text"
                    value={newMatSku}
                    onChange={(e) => setNewMatSku(e.target.value)}
                    placeholder="Ej. POL-HD-5001"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Categoría:
                  </label>
                  <input
                    type="text"
                    value={newMatCategory}
                    onChange={(e) => setNewMatCategory(e.target.value)}
                    placeholder="Ej. Polímeros / Resinas"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Unidad:
                  </label>
                  <select
                    value={newMatUnit}
                    onChange={(e) => setNewMatUnit(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                  >
                    <option value="Unidades">Unidades</option>
                    <option value="Kg">Kg</option>
                    <option value="Toneladas">Toneladas</option>
                    <option value="Litros">Litros</option>
                    <option value="Metros">Metros</option>
                    <option value="Piezas">Piezas</option>
                    <option value="Cajas">Cajas</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Stock Inicial:
                  </label>
                  <input
                    type="number"
                    value={newMatStock}
                    onChange={(e) => setNewMatStock(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Costo Unit. ($):
                  </label>
                  <input
                    type="number"
                    value={newMatPrice}
                    onChange={(e) => setNewMatPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Stock Mínimo:
                  </label>
                  <input
                    type="number"
                    value={newMatMinStock}
                    onChange={(e) => setNewMatMinStock(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Stock Máximo:
                  </label>
                  <input
                    type="number"
                    value={newMatMaxStock}
                    onChange={(e) => setNewMatMaxStock(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Consumo Diario:
                  </label>
                  <input
                    type="number"
                    value={newMatDaily}
                    onChange={(e) => setNewMatDaily(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Ubicación / Nave de Almacén:
                </label>
                <input
                  type="text"
                  value={newMatLocation}
                  onChange={(e) => setNewMatLocation(e.target.value)}
                  placeholder="Ej. Nave B - Anaquel 14"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold hover:bg-slate-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 shadow-md"
                >
                  Guardar Materia Prima
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
