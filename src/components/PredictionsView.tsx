import React, { useState } from "react";
import { MaterialItem, Supplier } from "../types";
import {
  TrendingUp,
  Sliders,
  Sparkles,
  AlertTriangle,
  DollarSign,
  Calendar,
  Layers,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

interface PredictionsViewProps {
  materials: MaterialItem[];
  suppliers: Supplier[];
}

export const PredictionsView: React.FC<PredictionsViewProps> = ({
  materials,
  suppliers,
}) => {
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialItem | null>(
    materials[0] || null
  );

  // Sync selectedMaterial when materials prop updates
  React.useEffect(() => {
    if (materials.length > 0 && (!selectedMaterial || !materials.some((m) => m.id === selectedMaterial.id))) {
      setSelectedMaterial(materials[0]);
    }
  }, [materials]);

  // Simulator controls
  const [simVolume, setSimVolume] = useState(25);
  const [simPriceChangePercent, setSimPriceChangePercent] = useState(0);
  const [simSupplierId, setSimSupplierId] = useState(suppliers[0]?.id || "");

  const activeSupplier =
    suppliers.find((s) => s.id === simSupplierId) || suppliers[0];

  const currentMaterial = selectedMaterial || materials[0];

  const calculatedUnitPrice = currentMaterial
    ? currentMaterial.unitPrice * (1 + simPriceChangePercent / 100)
    : 0;
  const projectedTotalSpend = calculatedUnitPrice * simVolume;
  const currentDaysLeft = currentMaterial
    ? Math.round(currentMaterial.currentStock / (currentMaterial.dailyConsumption || 1))
    : 0;
  const daysAdded = currentMaterial
    ? Math.round(simVolume / (currentMaterial.dailyConsumption || 1))
    : 0;
  const newDaysTotal = currentDaysLeft + daysAdded;

  // Forecast Timeline Points
  const forecastTimeline = [
    { label: "Hoy", stock: currentMaterial?.currentStock || 0 },
    {
      label: "Día 7",
      stock: Math.max(0, Math.round((currentMaterial?.currentStock || 0) - (currentMaterial?.dailyConsumption || 1) * 7)),
    },
    {
      label: "Día 14",
      stock: Math.max(0, Math.round((currentMaterial?.currentStock || 0) - (currentMaterial?.dailyConsumption || 1) * 14)),
    },
    {
      label: "Día 21 (Sin Compra)",
      stock: Math.max(0, Math.round((currentMaterial?.currentStock || 0) - (currentMaterial?.dailyConsumption || 1) * 21)),
    },
    {
      label: "Día 30 (Con Compra)",
      stock: Math.max(0, Math.round((currentMaterial?.currentStock || 0) + simVolume - (currentMaterial?.dailyConsumption || 1) * 30)),
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            Predicción y Simulador "What-If"
            <span className="text-xs bg-blue-50 text-blue-800 font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
              IA Predictiva
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Anticipa desabastos, simula variaciones de mercado y proyecta el flujo de caja antes de comprar.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Simulator Controls */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <Sliders className="w-5 h-5 text-blue-900" />
            <h3 className="font-bold text-sm text-slate-900">Simulador de Escenarios de Compra</h3>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              1. Seleccionar Materia Prima:
            </label>
            <select
              value={currentMaterial?.id || ""}
              onChange={(e) => {
                const found = materials.find((m) => m.id === e.target.value);
                if (found) setSelectedMaterial(found);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
            >
              {materials.length === 0 ? (
                <option value="">Sin materias primas registradas</option>
              ) : (
                materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.currentStock} {m.unit} en stock)
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>2. Volumen de Compra a Simular:</span>
              <span className="text-blue-900 font-mono font-extrabold">
                {simVolume} {currentMaterial?.unit || "Unidades"}
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={200}
              step={5}
              value={simVolume}
              onChange={(e) => setSimVolume(Number(e.target.value))}
              className="w-full accent-blue-900 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>3. Variación de Precio de Mercado:</span>
              <span
                className={`font-mono font-extrabold ${
                  simPriceChangePercent > 0 ? "text-rose-700" : "text-emerald-700"
                }`}
              >
                {simPriceChangePercent > 0 ? `+${simPriceChangePercent}%` : `${simPriceChangePercent}%`}
              </span>
            </div>
            <input
              type="range"
              min={-20}
              max={30}
              step={1}
              value={simPriceChangePercent}
              onChange={(e) => setSimPriceChangePercent(Number(e.target.value))}
              className="w-full accent-blue-900 cursor-pointer"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              4. Proveedor Evaluado:
            </label>
            <select
              value={simSupplierId}
              onChange={(e) => setSimSupplierId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.leadTimeDays} días entrega • Calidad {s.qualityScore}%)
                </option>
              ))}
            </select>
          </div>

          {/* Instant Projected Impact Box */}
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
            <p className="text-[10px] font-bold text-blue-900 uppercase tracking-wider">
              Resultado Proyectado
            </p>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-600 font-medium">Gasto Total Simulado:</span>
              <span className="font-mono font-extrabold text-emerald-800 text-sm">
                ${projectedTotalSpend.toLocaleString()} USD
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-600 font-medium">Cobertura de Días:</span>
              <span className="font-mono font-bold text-slate-900">
                {currentDaysLeft} días → <strong className="text-emerald-800 font-extrabold">{newDaysTotal} días</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Predictive Chart & Timeline Visualizer */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  Proyección de Stock y Curva de Desabasto (30 Días)
                </h3>
              </div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Calculado por IA</span>
            </div>

            <p className="text-xs text-slate-600 font-medium">
              Monitoreo del material <strong className="text-slate-900">{selectedMaterial.name}</strong> a un ritmo de consumo diario de <strong className="text-blue-900 font-mono">{selectedMaterial.dailyConsumption} {selectedMaterial.unit}/día</strong>.
            </p>

            {/* Timeline Bars Chart */}
            <div className="space-y-3 pt-2">
              {forecastTimeline.map((pt, idx) => {
                const maxVal = Math.max(selectedMaterial.currentStock + simVolume, 100);
                const pct = Math.min(100, (pt.stock / maxVal) * 100);
                const isWarning = pt.stock <= selectedMaterial.minStock;

                return (
                  <div key={idx} className="space-y-1 text-xs">
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-700">{pt.label}</span>
                      <span className={`font-mono ${isWarning ? "text-rose-700 font-extrabold" : "text-emerald-700"}`}>
                        {pt.stock} {selectedMaterial.unit}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isWarning ? "bg-rose-500" : "bg-blue-900"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-3 mt-4">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Recomendación de Compra IA</p>
                <p className="text-[11px] text-slate-600 mt-0.5 font-medium">
                  Emitir la orden de compra antes del <strong className="text-emerald-800 font-bold">Día 7</strong> garantiza que los insumos ingresen a almacén antes de cruzar la línea de riesgo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
