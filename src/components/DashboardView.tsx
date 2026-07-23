import React from "react";
import { CompanyProfile, MaterialItem, PurchaseOrder, Supplier, UserRole } from "../types";
import {
  TrendingUp,
  AlertTriangle,
  Sparkles,
  ShoppingBag,
  ArrowUpRight,
  ArrowDownRight,
  Box,
  ArrowRightLeft,
  CalendarCheck,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  Bot,
  Layers,
} from "lucide-react";

interface DashboardViewProps {
  activeCompany: CompanyProfile;
  materials: MaterialItem[];
  orders: PurchaseOrder[];
  suppliers: Supplier[];
  userRole: UserRole;
  onNavigateTo: (tab: any) => void;
  onApproveOrder: (orderId: string) => void;
  onRejectOrder: (orderId: string) => void;
  onQuickReorder: (material: MaterialItem) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  activeCompany,
  materials,
  orders,
  suppliers,
  userRole,
  onNavigateTo,
  onApproveOrder,
  onRejectOrder,
  onQuickReorder,
}) => {
  const totalStockValue = materials.reduce(
    (acc, m) => acc + m.currentStock * m.unitPrice,
    0
  );
  const criticalStockMaterials = materials.filter(
    (m) => m.currentStock <= m.minStock
  );
  const pendingOrders = orders.filter((o) => o.status === "Pending_Approval");

  // Calculate dynamic real-time KPIs
  const dynamicKpis = [
    {
      label: "Materias Primas Registradas",
      value: `${materials.length}`,
      change: materials.length === 0 ? "Sin insumos aún" : `${criticalStockMaterials.length} en bajo stock`,
      status: criticalStockMaterials.length > 0 ? "danger" : "good",
    },
    {
      label: "Valor del Inventario",
      value: `$${totalStockValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`,
      change: "En tiempo real",
      status: "good",
    },
    {
      label: "Órdenes Pendientes",
      value: `${pendingOrders.length}`,
      change: pendingOrders.length === 0 ? "Al día" : "Por aprobar",
      status: pendingOrders.length > 0 ? "warning" : "good",
    },
    {
      label: "Proveedores Registrados",
      value: `${suppliers.length}`,
      change: suppliers.length === 0 ? "Sin proveedores" : "Directorio activo",
      status: "good",
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* Industry Header Banner */}
      <div className="p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Bot className="w-48 h-48 text-indigo-400" />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-bold uppercase tracking-widest">
                {activeCompany.industryCategory || "Manufactura"}
              </span>
              <span className="text-slate-400 text-xs font-medium">• Entorno Personalizado</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              Panel Principal de {activeCompany.name}
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed font-normal">
              Sistema adaptado para la industria de <strong className="text-emerald-400 font-semibold">{activeCompany.aiConfig?.industryName || activeCompany.manufactureType || "Tu Sector"}</strong>. Registra tus materias primas y proveedores para comenzar.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigateTo("inventory")}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md"
            >
              <Box className="w-4 h-4" />
              Registrar Materia Prima
            </button>
            <button
              onClick={() => onNavigateTo("suppliers")}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md"
            >
              <Building2 className="w-4 h-4" />
              Registrar Proveedor
            </button>
          </div>
        </div>
      </div>

      {/* Critical Alert Bar */}
      {criticalStockMaterials.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-900 shadow-sm">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-100 text-rose-700 shrink-0">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-xs">
              <p className="font-extrabold text-rose-950">
                ¡Atención! {criticalStockMaterials.length} materias primas por debajo del inventario de seguridad.
              </p>
              <p className="text-rose-800 text-[11px] mt-0.5">
                Materiales críticos: {criticalStockMaterials.map((m) => m.name).join(", ")}.
              </p>
            </div>
          </div>
          <button
            onClick={() => onQuickReorder(criticalStockMaterials[0])}
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0 transition-all shadow-md"
          >
            Generar Reposición Automática IA
          </button>
        </div>
      )}

      {/* Industry-Adapted KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {dynamicKpis.map((kpi, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{kpi.label}</span>
              <div
                className={`p-1.5 rounded-lg text-xs font-bold ${
                  kpi.status === "danger"
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : kpi.status === "warning"
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <p className="text-3xl font-black text-slate-900 tracking-tight">{kpi.value}</p>
              <div className="flex items-center gap-1.5 mt-1 text-xs">
                <span className="text-slate-600 font-semibold">{kpi.change}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: AI Recommendations + Specialized Industry Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Proactive AI Feed & Pending Approvals */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Proactive AI Recommendations Feed */}
          <div className="p-6 rounded-2xl bg-blue-50 border border-blue-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-900 text-white flex items-center justify-center shadow-sm">
                  <Bot className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Asistente IA de Almacén</h3>
                  <p className="text-[11px] text-slate-600">Recomendaciones para {activeCompany.name}</p>
                </div>
              </div>
              <span className="text-[10px] bg-blue-100 text-blue-900 font-bold px-2.5 py-1 rounded-full border border-blue-200">
                IA Activa
              </span>
            </div>

            <div className="space-y-3">
              {materials.length === 0 ? (
                <div className="p-5 rounded-xl bg-white border border-blue-200 shadow-sm text-center space-y-3">
                  <div className="p-3 rounded-full bg-blue-50 w-12 h-12 mx-auto flex items-center justify-center text-blue-600">
                    <Box className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">Tu almacén está vacío</h4>
                    <p className="text-xs text-slate-600 max-w-md mx-auto mt-1">
                      Agrega tus materias primas e insumos o usa el chat con la IA para auto-generar tu catálogo según lo que fabrique <strong className="text-blue-900">{activeCompany.name}</strong>.
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <button
                      onClick={() => onNavigateTo("inventory")}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 shadow-sm"
                    >
                      + Registrar Primer Insumo
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-white border border-blue-200/80 shadow-sm flex items-start gap-3">
                  <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">Inventario Inicial Cargado</p>
                    <p className="text-slate-600 mt-0.5 leading-relaxed">
                      Tienes {materials.length} materia(s) prima(s) registrada(s). La IA está monitoreando los puntos de reorden para evitar desabasto.
                    </p>
                    <button
                      onClick={() => onNavigateTo("inventory")}
                      className="mt-2 text-[11px] font-bold text-blue-900 hover:text-blue-700 flex items-center gap-1"
                    >
                      Ver Tabla de Inventario →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pending Approval Purchase Orders (especially for Gerente & Admin) */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  Órdenes de Compra Pendientes de Aprobación
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-500">{pendingOrders.length} Pendientes</span>
            </div>

            {pendingOrders.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1.5" />
                <p className="font-bold text-slate-800">Todas las órdenes han sido procesadas.</p>
                <p className="text-[11px] text-slate-500 mt-0.5">No hay requerimientos en espera de presupuesto.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingOrders.map((po) => (
                  <div
                    key={po.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-blue-900">
                          {po.poNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold border border-amber-200">
                          Pendiente
                        </span>
                      </div>
                      <p className="font-bold text-slate-900 text-xs mt-1">{po.materialName}</p>
                      <p className="text-[11px] text-slate-600">
                        Proveedor: {po.supplierName} • Cantidad: {po.quantity} • Total:{" "}
                        <strong className="text-emerald-700 font-extrabold">${po.totalCost.toLocaleString()} USD</strong>
                      </p>
                      {po.aiRiskAnalysis && (
                        <p className="text-[10px] text-blue-900 bg-blue-100/60 p-2 rounded-lg mt-1.5 border border-blue-200 font-medium">
                          <strong>Análisis IA:</strong> {po.aiRiskAnalysis}
                        </p>
                      )}
                    </div>

                    {(userRole === "gerente" || userRole === "admin") && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => onApproveOrder(po.id)}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Aprobar
                        </button>
                        <button
                          onClick={() => onRejectOrder(po.id)}
                          className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-rose-100 text-slate-700 hover:text-rose-700 text-xs font-semibold transition-all border border-slate-300"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Industry Specialized Modules & Digital Twin / Warehouse Maps */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Digital Twin Warehouse & Transfers Widget */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-900" />
                <h3 className="font-bold text-sm text-slate-900">Gemelo Digital de Almacenes</h3>
              </div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{activeCompany.warehouseCount} Almacenes</span>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Estado de ocupación física y movimientos programados entre sedes:
            </p>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span className="text-slate-900">Almacén A (Estructuras y Metales)</span>
                  <span className="text-emerald-700">78% Capacidad</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-emerald-500 h-2 rounded-full w-[78%]" />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Ubicación: Sector Industrial Norte</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span className="text-slate-900">Almacén B (Hidráulica y Componentes)</span>
                  <span className="text-blue-700">62% Capacidad</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full w-[62%]" />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Ubicación: Nave Central de Producción</p>
              </div>
            </div>

            <button
              onClick={() => onNavigateTo("inventory")}
              className="mt-4 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-all"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-blue-800" />
              Simular Transferencia de Insumos
            </button>
          </div>

          {/* Quick AI Supplier Compare Launcher */}
          <div className="p-6 rounded-2xl bg-slate-900 text-white shadow-xl">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-sm text-white">Comparador Multicriterio IA</h3>
            </div>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              Compara precio, tiempos de tránsito, certificaciones de calidad e impacto ambiental entre proveedores en segundos.
            </p>
            <button
              onClick={() => onNavigateTo("suppliers")}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              Abrir Comparador de Proveedores
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
