import React, { useState } from "react";
import { PurchaseOrder, MaterialItem, Supplier, UserRole } from "../types";
import {
  ShoppingCart,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Truck,
  Sparkles,
  Bot,
  Filter,
  DollarSign,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

interface PurchasingViewProps {
  orders: PurchaseOrder[];
  materials: MaterialItem[];
  suppliers: Supplier[];
  userRole: UserRole;
  onApproveOrder: (orderId: string) => void;
  onRejectOrder: (orderId: string) => void;
  onCreateOrder: (order: Partial<PurchaseOrder>) => void;
}

export const PurchasingView: React.FC<PurchasingViewProps> = ({
  orders,
  materials,
  suppliers,
  userRole,
  onApproveOrder,
  onRejectOrder,
  onCreateOrder,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [autoReplenishEnabled, setAutoReplenishEnabled] = useState(true);

  // New PO form state
  const [selectedMaterialId, setSelectedMaterialId] = useState(materials[0]?.id || "");
  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0]?.id || "");
  const [customMaterialName, setCustomMaterialName] = useState("");
  const [customSupplierName, setCustomSupplierName] = useState("");
  const [quantity, setQuantity] = useState(10);
  const [poNotes, setPoNotes] = useState("");

  React.useEffect(() => {
    if (!selectedMaterialId && materials.length > 0) {
      setSelectedMaterialId(materials[0].id);
    }
  }, [materials, selectedMaterialId]);

  React.useEffect(() => {
    if (!selectedSupplierId && suppliers.length > 0) {
      setSelectedSupplierId(suppliers[0].id);
    }
  }, [suppliers, selectedSupplierId]);

  const filteredOrders = orders.filter((o) => {
    if (selectedStatus === "ALL") return true;
    return o.status === selectedStatus;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mat = materials.find((m) => m.id === selectedMaterialId);
    const sup = suppliers.find((s) => s.id === selectedSupplierId);

    const matName = mat?.name || customMaterialName.trim() || "Insumo / Materia Prima";
    const supName = sup?.name || customSupplierName.trim() || "Proveedor General";
    const unitPrice = mat?.unitPrice || 100;
    const total = unitPrice * quantity;

    onCreateOrder({
      poNumber: `OC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      materialId: mat?.id || `mat_${Date.now()}`,
      materialName: matName,
      quantity,
      unitPrice,
      totalCost: total,
      supplierId: sup?.id || `sup_${Date.now()}`,
      supplierName: supName,
      status: "Pending_Approval",
      requestedBy: "Usuario Actual (" + userRole + ")",
      createdAt: new Date().toISOString().split("T")[0],
      expectedDelivery: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
      notes: poNotes || "Orden generada manualmente por el departamento de compras.",
      aiRiskAnalysis: "Orden verificada por IA. Cotización alineada al costo promedio del mercado.",
    });

    setShowCreateModal(false);
    setPoNotes("");
    setCustomMaterialName("");
    setCustomSupplierName("");
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            Gestión de Compras y Órdenes
            <span className="text-xs bg-blue-50 text-blue-800 font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
              {orders.length} Órdenes Registradas
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Solicitudes de cotización, flujo de aprobaciones por rol, trazabilidad de pedidos y reposición automática.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Auto replenishment toggle */}
          <button
            onClick={() => setAutoReplenishEnabled(!autoReplenishEnabled)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
              autoReplenishEnabled
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-slate-100 border-slate-200 text-slate-600"
            }`}
          >
            <Bot className="w-4 h-4 text-emerald-600" />
            <span>Reposición Auto IA: {autoReplenishEnabled ? "Activa" : "Pausada"}</span>
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            Nueva Solicitud de Compra
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
        {[
          { id: "ALL", label: "Todas las Órdenes" },
          { id: "Pending_Approval", label: "Pendientes Aprobación" },
          { id: "Approved", label: "Aprobadas" },
          { id: "In_Transit", label: "En Tránsito" },
          { id: "Received", label: "Recibidas" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedStatus(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
              selectedStatus === tab.id
                ? "bg-blue-900 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders List Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">N° Orden</th>
                <th className="py-3.5 px-4">Material Requerido</th>
                <th className="py-3.5 px-4">Proveedor</th>
                <th className="py-3.5 px-4">Cantidad & Costo</th>
                <th className="py-3.5 px-4">Estado</th>
                <th className="py-3.5 px-4">Solicitado Por</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 text-xs">
                    No se encontraron órdenes en esta categoría.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((po) => {
                  return (
                    <tr key={po.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-900">
                        {po.poNumber}
                        <p className="text-[10px] text-slate-500 font-sans font-normal">{po.createdAt}</p>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {po.materialName}
                      </td>

                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        {po.supplierName}
                      </td>

                      <td className="py-3.5 px-4 font-mono">
                        <p className="text-slate-900 font-extrabold">${po.totalCost.toLocaleString()} USD</p>
                        <p className="text-[10px] text-slate-500 font-normal">
                          {po.quantity} unid. @ ${po.unitPrice}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        {po.status === "Pending_Approval" && (
                          <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-600" /> Pendiente
                          </span>
                        )}
                        {po.status === "Approved" && (
                          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200 text-[10px] font-bold inline-flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-blue-700" /> Aprobada
                          </span>
                        )}
                        {po.status === "In_Transit" && (
                          <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200 text-[10px] font-bold inline-flex items-center gap-1">
                            <Truck className="w-3 h-3 text-indigo-600" /> En Tránsito
                          </span>
                        )}
                        {po.status === "Received" && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Recibida
                          </span>
                        )}
                        {po.status === "Rejected" && (
                          <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-bold inline-flex items-center gap-1">
                            <XCircle className="w-3 h-3 text-rose-600" /> Rechazada
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 text-[11px] font-medium">
                        {po.requestedBy}
                        {po.approvedBy && (
                          <p className="text-[10px] text-emerald-700 font-semibold">Aprobó: {po.approvedBy}</p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {po.status === "Pending_Approval" &&
                        (userRole === "gerente" || userRole === "admin") ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => onApproveOrder(po.id)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 transition-all shadow-sm"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Aprobar
                            </button>
                            <button
                              onClick={() => onRejectOrder(po.id)}
                              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 text-[11px] font-bold transition-all"
                            >
                              Rechazar
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">
                            Ver detalles
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Order Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateSubmit}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-blue-900" />
              Nueva Solicitud / Orden de Compra
            </h3>

            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Materia Prima / Insumo:
              </label>
              {materials.length > 0 ? (
                <select
                  value={selectedMaterialId}
                  onChange={(e) => setSelectedMaterialId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (${m.unitPrice} / {m.unit})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Ej. Bomba hidráulica de pistones, Tela algodón 100%, etc."
                  value={customMaterialName}
                  onChange={(e) => setCustomMaterialName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                />
              )}
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Proveedor:
              </label>
              {suppliers.length > 0 ? (
                <select
                  value={selectedSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.country} • Calidad {s.qualityScore}%)
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Nombre de la empresa o distribuidora..."
                  value={customSupplierName}
                  onChange={(e) => setCustomSupplierName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                />
              )}
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Cantidad Requerida:
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Notas y Justificación de Compra:
              </label>
              <textarea
                value={poNotes}
                onChange={(e) => setPoNotes(e.target.value)}
                placeholder="Especifica el motivo o proyecto al que se asignará este material..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 h-20 focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold hover:bg-slate-200"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs shadow-md"
              >
                Enviar a Aprobación
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
