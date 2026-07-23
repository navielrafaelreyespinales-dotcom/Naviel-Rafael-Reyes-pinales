import React from "react";
import { CompanyProfile, MaterialItem, Supplier } from "../types";
import { Leaf, Award, Recycle, Sparkles, ShieldCheck, TreePine, BarChart3 } from "lucide-react";

interface SustainabilityViewProps {
  activeCompany: CompanyProfile;
  materials: MaterialItem[];
  suppliers: Supplier[];
}

export const SustainabilityView: React.FC<SustainabilityViewProps> = ({
  activeCompany,
  materials,
  suppliers,
}) => {
  const avgEcoScore = Math.round(
    materials.reduce((acc, m) => acc + (m.ecoScore || 80), 0) / (materials.length || 1)
  );

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold">
              Módulo ESG y Sustentabilidad
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            Sostenibilidad e Impacto Ambiental x IA
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Cálculo de huella de carbono estimada, materiales reciclables y alternativas sostenibles.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center shrink-0">
          <p className="text-[10px] font-bold text-slate-500 uppercase">Índice Ecológico Global</p>
          <p className="text-2xl font-black text-emerald-800 font-mono mt-0.5">{avgEcoScore} / 100</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Recycle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Reciclabilidad Insumos</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">84.5%</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-3.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
            <TreePine className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Emisiones CO2 Estimadas</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">14.2 Ton/Mes</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-3.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Proveedores Verdes</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">4 de 5 Certificados</p>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-slate-900">Evaluación Ambiental por Materia Prima</h3>
        <div className="space-y-3">
          {materials.map((m) => (
            <div
              key={m.id}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-bold text-slate-900">{m.name}</p>
                <p className="text-[10px] text-slate-500 font-medium">Proveedor: {m.lastSupplierName}</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Puntaje Eco</p>
                  <p className="font-mono font-extrabold text-emerald-700">{m.ecoScore || 80} / 100</p>
                </div>
                <div className="w-24 bg-slate-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full"
                    style={{ width: `${m.ecoScore || 80}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
