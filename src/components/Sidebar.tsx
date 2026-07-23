import React from "react";
import {
  LayoutDashboard,
  PackageCheck,
  ShoppingCart,
  Users,
  TrendingUp,
  FileText,
  Leaf,
  History,
  Bot,
  Sparkles,
} from "lucide-react";

export type NavTab =
  | "dashboard"
  | "inventory"
  | "purchasing"
  | "suppliers"
  | "predictions"
  | "documents"
  | "sustainability"
  | "audit"
  | "onboarding";

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  pendingApprovalsCount: number;
  criticalStockCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  pendingApprovalsCount,
  criticalStockCount,
}) => {
  const menuItems: {
    id: NavTab;
    label: string;
    icon: React.ElementType;
    badge?: number;
    badgeColor?: string;
    isAi?: boolean;
  }[] = [
    { id: "dashboard", label: "Panel Principal", icon: LayoutDashboard },
    {
      id: "inventory",
      label: "Inventario Inteligente",
      icon: PackageCheck,
      badge: criticalStockCount > 0 ? criticalStockCount : undefined,
      badgeColor: "bg-rose-500",
    },
    {
      id: "purchasing",
      label: "Compras y Aprobaciones",
      icon: ShoppingCart,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
      badgeColor: "bg-amber-500",
    },
    { id: "suppliers", label: "Proveedores & Comparador", icon: Users, isAi: true },
    { id: "predictions", label: "Predicción y Simulación", icon: TrendingUp, isAi: true },
    { id: "documents", label: "Gestión Documental IA", icon: FileText, isAi: true },
    { id: "sustainability", label: "Sostenibilidad y CO2", icon: Leaf },
    { id: "audit", label: "Auditoría y Reportes", icon: History },
    { id: "onboarding", label: "Configuración IA", icon: Bot, isAi: true },
  ];

  return (
    <aside className="w-full md:w-64 bg-white border-r border-slate-200 shrink-0 flex flex-col justify-between py-4 px-3">
      <div className="space-y-1">
        <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
          Navegación del Sistema
        </p>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? "bg-blue-900 text-white shadow-md shadow-blue-900/20"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive
                      ? "text-white"
                      : item.isAi
                      ? "text-blue-600"
                      : "text-slate-500"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {item.isAi && !isActive && (
                  <Sparkles className="w-3 h-3 text-blue-600 opacity-80" />
                )}
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 text-[10px] font-bold rounded-full text-white ${
                      item.badgeColor || "bg-blue-600"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* AI Assistant Banner Footer */}
      <div className="mt-6 p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-xs shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Bot className="w-4 h-4 text-blue-700" />
          <span className="font-bold text-blue-950 text-[11px]">Motor de IA Activo</span>
        </div>
        <p className="text-[10px] text-blue-800 leading-relaxed font-medium">
          Analizando patrones de consumo y precios de mercado en tiempo real.
        </p>
      </div>
    </aside>
  );
};
