import React, { useState } from "react";
import { Supplier, MaterialItem } from "../types";
import {
  Users,
  Star,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Bot,
  FileText,
  Building,
  Globe,
  DollarSign,
  Send,
  Loader2,
  CheckCircle2,
  Scale,
} from "lucide-react";

interface SuppliersViewProps {
  suppliers: Supplier[];
  materials: MaterialItem[];
  onAddSupplier?: (newSupplier: Partial<Supplier>) => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  suppliers,
  materials,
  onAddSupplier,
}) => {
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialItem>(
    materials[0] || { id: "m1", name: "Placa de Acero A36", unitPrice: 1250 }
  );
  const [compareQty, setCompareQty] = useState(25);
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<any | null>(null);

  // Add Supplier Modal State
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [newSupName, setNewSupName] = useState("");
  const [newSupCountry, setNewSupCountry] = useState("México");
  const [newSupContact, setNewSupContact] = useState("");
  const [newSupEmail, setNewSupEmail] = useState("");
  const [newSupPhone, setNewSupPhone] = useState("");
  const [newSupLeadTime, setNewSupLeadTime] = useState(5);
  const [newSupQuality, setNewSupQuality] = useState(95);
  const [newSupRisk, setNewSupRisk] = useState<"Bajo" | "Medio" | "Alto">("Bajo");
  const [newSupProducts, setNewSupProducts] = useState("");

  const handleCreateSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupName.trim()) return;

    if (onAddSupplier) {
      onAddSupplier({
        name: newSupName.trim(),
        country: newSupCountry.trim(),
        contactName: newSupContact.trim() || "Contacto Principal",
        email: newSupEmail.trim() || "ventas@proveedor.com",
        phone: newSupPhone.trim() || "+52 55 1234 5678",
        leadTimeDays: newSupLeadTime,
        qualityScore: newSupQuality,
        rating: 4.8,
        riskLevel: newSupRisk,
        productsOffered: newSupProducts.split(",").map((p) => p.trim()).filter(Boolean),
        sustainabilityScore: 88,
        unitPriceHistory: [{ date: "Actual", price: 100 }],
      });
    }

    setShowAddSupplierModal(false);
    setNewSupName("");
    setNewSupProducts("");
  };

  // Negotiation Modal
  const [showNegotiateModal, setShowNegotiateModal] = useState(false);
  const [selectedSupplierForNeg, setSelectedSupplierForNeg] = useState<Supplier>(
    suppliers[0]
  );
  const [targetPrice, setTargetPrice] = useState(1150);
  const [isGeneratingNegotiation, setIsGeneratingNegotiation] = useState(false);
  const [negotiationLetter, setNegotiationLetter] = useState<any | null>(null);

  const handleRunComparison = async () => {
    setIsComparing(true);
    setComparisonResult(null);

    try {
      const response = await fetch("/api/ai/compare-suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialName: selectedMaterial.name,
          targetQuantity: compareQty,
          suppliers: suppliers.map((s) => ({
            id: s.id,
            name: s.name,
            unitPrice: selectedMaterial.unitPrice,
            leadTimeDays: s.leadTimeDays,
            qualityScore: s.qualityScore,
            riskLevel: s.riskLevel,
            country: s.country,
            sustainabilityScore: s.sustainabilityScore,
          })),
        }),
      });

      const data = await response.json();
      setComparisonResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsComparing(false);
    }
  };

  const handleRunNegotiation = async () => {
    setIsGeneratingNegotiation(true);
    setNegotiationLetter(null);

    try {
      const response = await fetch("/api/ai/negotiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierName: selectedSupplierForNeg.name,
          materialName: selectedMaterial.name,
          targetPrice,
          quantity: compareQty,
          language: "Español",
        }),
      });

      const data = await response.json();
      setNegotiationLetter(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingNegotiation(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            Gestión de Proveedores y Comparador IA
            <span className="text-xs bg-blue-50 text-blue-800 font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
              {suppliers.length} Registrados
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Historial de calidad, tiempos de tránsito, matrices multicriterio y generación asistida de negociaciones.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            onClick={() => setShowAddSupplierModal(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all"
          >
            <Building className="w-4 h-4" />
            Registrar Proveedor
          </button>

          <button
            onClick={() => {
              setShowCompareModal(true);
              handleRunComparison();
            }}
            className="px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all"
          >
            <Scale className="w-4 h-4 text-emerald-400" />
            Matriz Comparativa IA
          </button>
        </div>
      </div>

      {/* Supplier Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map((sup) => (
          <div
            key={sup.id}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 transition-all shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{sup.name}</h3>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
                    <Globe className="w-3 h-3 text-slate-400" /> {sup.country} • Contacto: {sup.contactName}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    sup.riskLevel === "Bajo"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-amber-50 text-amber-800 border border-amber-200"
                  }`}
                >
                  Riesgo {sup.riskLevel}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 my-3 p-3 rounded-xl bg-slate-50 text-center border border-slate-200">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Calificación</p>
                  <p className="font-extrabold text-amber-600 text-xs flex items-center justify-center gap-0.5 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {sup.rating}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Tiempo Entrega</p>
                  <p className="font-extrabold text-slate-900 text-xs mt-0.5">{sup.leadTimeDays} días</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Calidad %</p>
                  <p className="font-extrabold text-emerald-700 text-xs mt-0.5">{sup.qualityScore}%</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Catálogo / Productos
                </p>
                <div className="flex flex-wrap gap-1">
                  {sup.productsOffered.map((p, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium text-[10px] border border-slate-200"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
              <a
                href={`mailto:${sup.email}`}
                className="text-[11px] font-semibold text-blue-900 hover:underline"
              >
                {sup.email}
              </a>
              <button
                onClick={() => {
                  setSelectedSupplierForNeg(sup);
                  setShowNegotiateModal(true);
                  handleRunNegotiation();
                }}
                className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 text-[11px] font-bold transition-all border border-blue-200 flex items-center gap-1.5"
              >
                <Bot className="w-3.5 h-3.5 text-blue-700" />
                Negociar x IA
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* AI Comparison Modal */}
      {showCompareModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-blue-900" />
                <h3 className="font-bold text-base text-slate-900">
                  Comparador Inteligente Multicriterio de Proveedores
                </h3>
              </div>
              <button
                onClick={() => setShowCompareModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Materia Prima a Evaluar:
                </label>
                <select
                  value={selectedMaterial.id}
                  onChange={(e) => {
                    const found = materials.find((m) => m.id === e.target.value);
                    if (found) setSelectedMaterial(found);
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Cantidad Requerida:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={compareQty}
                    onChange={(e) => setCompareQty(Number(e.target.value))}
                    className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-600"
                  />
                  <button
                    onClick={handleRunComparison}
                    className="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shrink-0 shadow-sm"
                  >
                    Re-Evaluar
                  </button>
                </div>
              </div>
            </div>

            {isComparing ? (
              <div className="py-12 text-center text-xs text-slate-500 space-y-2">
                <Loader2 className="w-8 h-8 text-blue-900 animate-spin mx-auto" />
                <p className="font-medium">Gemini IA está ponderando Precio, Tiempo, Calidad y Riesgo Operacional...</p>
              </div>
            ) : comparisonResult ? (
              <div className="space-y-4 text-xs">
                {/* Rationale Banner */}
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
                  <p className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" /> Dictamen y Recomendación de la IA
                  </p>
                  <p className="text-xs leading-relaxed text-emerald-800 font-medium">
                    {comparisonResult.recommendationRationale}
                  </p>
                </div>

                {/* Table of evaluations */}
                <div className="space-y-2">
                  {comparisonResult.evaluations?.map((ev: any, idx: number) => {
                    const isBest = ev.supplierId === comparisonResult.recommendedSupplierId;
                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-2xl border transition-all ${
                          isBest
                            ? "bg-white border-emerald-500 shadow-md ring-1 ring-emerald-500/20"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">{ev.supplierName}</span>
                            {isBest && (
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-extrabold">
                                ★ Mejor Opción
                              </span>
                            )}
                          </div>
                          <span className="font-mono font-extrabold text-emerald-700 text-sm">
                            ${ev.totalCost?.toLocaleString()} USD
                          </span>
                        </div>

                        <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-600 font-medium">
                          <span>Puntaje Ponderado: <strong className="text-slate-900 font-bold">{ev.score}/100</strong></span>
                          <span>Ventajas: <strong className="text-emerald-700 font-semibold">{ev.pros?.join(", ")}</strong></span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* AI Assisted Negotiation Modal */}
      {showNegotiateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Bot className="w-5 h-5 text-blue-900" />
                Borrador de Negociación Asistida por IA
              </h3>
              <button
                onClick={() => setShowNegotiateModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 font-medium">
              Proveedor: <strong className="text-slate-900">{selectedSupplierForNeg.name}</strong> • Material: <strong className="text-slate-900">{selectedMaterial.name}</strong>
            </p>

            {isGeneratingNegotiation ? (
              <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                <Loader2 className="w-6 h-6 text-blue-900 animate-spin mx-auto" />
                <p className="font-medium">Redactando carta de propuesta comercial por volumen...</p>
              </div>
            ) : negotiationLetter ? (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Asunto del Correo:
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={negotiationLetter.subject}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Cuerpo del Mensaje Generado:
                  </label>
                  <textarea
                    readOnly
                    value={negotiationLetter.body}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 h-40 leading-relaxed font-sans focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `${negotiationLetter.subject}\n\n${negotiationLetter.body}`
                      );
                      alert("¡Texto copiado al portapapeles!");
                    }}
                    className="px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs shadow-md transition-all"
                  >
                    Copiar Borrador
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Add Supplier Modal */}
      {showAddSupplierModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Building className="w-5 h-5 text-emerald-600" />
                Registrar Nuevo Proveedor
              </h3>
              <button
                onClick={() => setShowAddSupplierModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSupplierSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nombre de la Empresa o Razon Social:
                </label>
                <input
                  type="text"
                  required
                  value={newSupName}
                  onChange={(e) => setNewSupName(e.target.value)}
                  placeholder="Ej. SteelCorp Internacional S.A. de C.V."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    País de Origen:
                  </label>
                  <input
                    type="text"
                    value={newSupCountry}
                    onChange={(e) => setNewSupCountry(e.target.value)}
                    placeholder="Ej. México"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Persona de Contacto:
                  </label>
                  <input
                    type="text"
                    value={newSupContact}
                    onChange={(e) => setNewSupContact(e.target.value)}
                    placeholder="Ej. Lic. Ana Ramírez"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Correo de Ventas / Cotizaciones:
                  </label>
                  <input
                    type="email"
                    value={newSupEmail}
                    onChange={(e) => setNewSupEmail(e.target.value)}
                    placeholder="ventas@steelcorp.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Teléfono:
                  </label>
                  <input
                    type="text"
                    value={newSupPhone}
                    onChange={(e) => setNewSupPhone(e.target.value)}
                    placeholder="+52 55 9876 5432"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Tiempo Entrega (días):
                  </label>
                  <input
                    type="number"
                    value={newSupLeadTime}
                    onChange={(e) => setNewSupLeadTime(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Calidad (%):
                  </label>
                  <input
                    type="number"
                    value={newSupQuality}
                    onChange={(e) => setNewSupQuality(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Nivel de Riesgo:
                  </label>
                  <select
                    value={newSupRisk}
                    onChange={(e: any) => setNewSupRisk(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                  >
                    <option value="Bajo">Bajo</option>
                    <option value="Medio">Medio</option>
                    <option value="Alto">Alto</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Catálogo / Productos que Suministra (separados por coma):
                </label>
                <input
                  type="text"
                  value={newSupProducts}
                  onChange={(e) => setNewSupProducts(e.target.value)}
                  placeholder="Ej. Lámina A36, Perfiles H, Viguetas"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddSupplierModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold hover:bg-slate-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 shadow-md"
                >
                  Guardar Proveedor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
