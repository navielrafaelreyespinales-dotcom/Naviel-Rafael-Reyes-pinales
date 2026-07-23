import React, { useState } from "react";
import { UserSession, CompanyProfile, UserRole } from "../types";
import {
  Sparkles,
  Building2,
  UserCheck,
  Bell,
  ChevronDown,
  PlusCircle,
  Bot,
  ShieldAlert,
  Boxes,
  LogOut,
  User,
} from "lucide-react";

interface HeaderProps {
  userSession: UserSession;
  setUserSession: React.Dispatch<React.SetStateAction<UserSession>>;
  activeCompany: CompanyProfile;
  companies: CompanyProfile[];
  onSelectCompany: (company: CompanyProfile) => void;
  onOpenOnboarding: () => void;
  activeAlertsCount: number;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  userSession,
  setUserSession,
  activeCompany,
  companies,
  onSelectCompany,
  onOpenOnboarding,
  activeAlertsCount,
  onLogout,
}) => {
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showAlertsMenu, setShowAlertsMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const roles: { role: UserRole; label: string; desc: string }[] = [
    { role: "admin", label: "Administrador", desc: "Control total y configuración global" },
    { role: "comprador", label: "Comprador", desc: "Gestión de cotizaciones, POs y proveedores" },
    { role: "gerente", label: "Gerente", desc: "Aprobaciones de presupuesto y reportes" },
    { role: "almacen", label: "Almacén", desc: "Entradas, salidas y transferencias" },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 text-slate-900 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand & Active Industry */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.location.reload()}>
            <div className="w-9 h-9 rounded-xl bg-blue-900 flex items-center justify-center shadow-md text-white">
              <Boxes className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-blue-900">
                  RAWLINK
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-blue-600" /> IA CORE
                </span>
              </div>
            </div>
          </div>

          <div className="h-5 w-px bg-slate-200 hidden sm:block" />

          {/* Company Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setShowCompanyMenu(!showCompanyMenu);
                setShowRoleMenu(false);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 border border-slate-200 transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 text-blue-800" />
              <div className="text-left hidden md:block">
                <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider leading-none">Empresa Activa</p>
                <p className="font-bold text-slate-900 leading-tight truncate max-w-[140px]">
                  {activeCompany.name}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 ml-1" />
            </button>

            {showCompanyMenu && (
              <div className="absolute left-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <p className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Cambiar de Industria / Perfil
                </p>
                <div className="space-y-1">
                  {companies.map((comp) => (
                    <button
                      key={comp.id}
                      onClick={() => {
                        onSelectCompany(comp);
                        setShowCompanyMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                        activeCompany.id === comp.id
                          ? "bg-blue-50 text-blue-900 border border-blue-200 font-bold"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <div>
                        <p className="font-bold text-slate-900">{comp.name}</p>
                        <p className="text-[10px] text-slate-500">{comp.manufactureType}</p>
                      </div>
                      {activeCompany.id === comp.id && (
                        <span className="w-2 h-2 rounded-full bg-blue-600" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="my-2 border-t border-slate-100" />

                <button
                  onClick={() => {
                    setShowCompanyMenu(false);
                    onOpenOnboarding();
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <Bot className="w-4 h-4 text-emerald-400" />
                  Configurar nueva empresa con IA
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Controls: IA Onboarding Trigger, Role Switcher, Alerts, User */}
        <div className="flex items-center gap-2.5">
          {/* Conversational AI Onboarding Button */}
          <button
            onClick={onOpenOnboarding}
            className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 text-xs font-bold transition-all shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>Asistente IA Auto-Configuración</span>
          </button>

          {/* Active Alerts Button */}
          <div className="relative">
            <button
              onClick={() => {
                setShowAlertsMenu(!showAlertsMenu);
                setShowCompanyMenu(false);
                setShowRoleMenu(false);
              }}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 relative border border-slate-200 transition-colors"
              title="Alertas e Indicadores"
            >
              <Bell className="w-4 h-4 text-slate-700" />
              {activeAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce shadow-sm">
                  {activeAlertsCount}
                </span>
              )}
            </button>

            {showAlertsMenu && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 z-50 animate-in fade-in duration-150">
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-rose-500" /> Alertas de Materia Prima
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold border border-rose-200">
                    {activeAlertsCount} Críticas
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-rose-50/60 border border-rose-200 text-slate-800">
                    <p className="font-bold text-rose-900">Riesgo de Agotamiento (Placa A36)</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Stock estimado para 7 días. La IA recomienda aprobar OC-2026-1042 hoy.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200 text-slate-800">
                    <p className="font-bold text-amber-900">Aumento de Precio Detectado</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Proveedor "FluidTech" subió bombas hidráulicas un +4.3%. Existen 2 alternativas más económicas.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Role Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                setShowRoleMenu(!showRoleMenu);
                setShowCompanyMenu(false);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 border border-blue-800 text-xs font-semibold text-white transition-colors shadow-sm"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              <div className="text-left hidden sm:block">
                <p className="text-[9px] text-blue-200 uppercase font-bold tracking-wider leading-none">Rol Actual</p>
                <p className="font-bold text-white leading-tight capitalize">
                  {userSession.role}
                </p>
              </div>
              <ChevronDown className="w-3 h-3 text-blue-200 ml-1" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in duration-150">
                <p className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Cambiar Rol de Usuario
                </p>
                <div className="space-y-1">
                  {roles.map((r) => (
                    <button
                      key={r.role}
                      onClick={() => {
                        setUserSession({ ...userSession, role: r.role });
                        setShowRoleMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                        userSession.role === r.role
                          ? "bg-blue-900 text-white font-bold"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <div>
                        <p className="font-bold capitalize">{r.label}</p>
                        <p className={`text-[10px] ${userSession.role === r.role ? "text-blue-200" : "text-slate-500"}`}>{r.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Avatar & Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowCompanyMenu(false);
                setShowRoleMenu(false);
                setShowAlertsMenu(false);
              }}
              className="w-9 h-9 rounded-full bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs flex items-center justify-center border border-blue-700 shadow-sm transition-all"
              title={userSession.name}
            >
              {userSession.avatar || userSession.name.charAt(0)}
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 z-50 animate-in fade-in duration-150">
                <div className="pb-3 border-b border-slate-100">
                  <p className="font-bold text-slate-900 text-xs">{userSession.name}</p>
                  <p className="text-[11px] text-slate-500 font-medium">{userSession.email}</p>
                  <span className="inline-block mt-1 text-[10px] bg-blue-50 text-blue-800 font-bold px-2 py-0.5 rounded-full border border-blue-200 capitalize">
                    {userSession.role} • {activeCompany.name}
                  </span>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      if (onLogout) onLogout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-rose-600" />
                    Cerrar Sesión / Cambiar Cuenta
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
