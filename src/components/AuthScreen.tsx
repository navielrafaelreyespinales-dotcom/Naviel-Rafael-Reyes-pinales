import React, { useState } from "react";
import { UserSession, CompanyProfile, UserRole } from "../types";
import {
  Boxes,
  Building2,
  User,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Factory,
  ShieldCheck,
  PlusCircle,
  LogIn,
} from "lucide-react";

interface AuthScreenProps {
  onAuthenticate: (
    user: UserSession,
    company: CompanyProfile,
    startWithCleanSlate: boolean
  ) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticate }) => {
  const [isRegisterMode, setIsRegisterMode] = useState(true);

  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("admin");
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("Metalmecánica y Maquinaria");
  const [cleanSlateOption, setCleanSlateOption] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const nameToUse = fullName.trim() || "Usuario Administrador";
    const emailToUse = email.trim() || "usuario@empresa.com";
    const companyNameToUse = companyName.trim() || "Mi Empresa Industrial";

    const user: UserSession = {
      id: `usr_${Date.now()}`,
      name: nameToUse,
      email: emailToUse,
      role: role,
      avatar: nameToUse.charAt(0).toUpperCase(),
    };

    const companyId = `comp_${Date.now()}`;
    const company: CompanyProfile = {
      id: companyId,
      name: companyNameToUse,
      manufactureType: industry,
      industryCategory: industry,
      warehouseCount: 2,
      aiConfig: {
        industryName: industry,
        categories: getCategoriesForIndustry(industry),
        kpis: [],
        specializedWidgets: ["almacenes_transferencia", "control_fechas_vencimiento"],
        alertThresholdDays: 10,
      },
    };

    onAuthenticate(user, company, cleanSlateOption);
  };

  const getCategoriesForIndustry = (ind: string) => {
    if (ind.includes("Metal")) return ["Láminas y Placas", "Perfiles y Tubos", "Componentes Hidráulicos", "Fijaciones y Tornillería"];
    if (ind.includes("Alimentos")) return ["Insumos Agrícolas", "Empaques Grado Alimenticio", "Preservantes", "Etiquetas y Envases"];
    if (ind.includes("Textil")) return ["Telas e Hilos", "Tintes y Químicos", "Botones y Cierres", "Empaque Textil"];
    if (ind.includes("Plásticos")) return ["Resinas Poliméricas", "Masterbatch", "Aditivos", "Moldes y Cajas"];
    return ["Materia Prima Principal", "Insumos Secundarios", "Empaque y Embalaje", "Refacciones"];
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans antialiased text-slate-900">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 grid grid-cols-1 md:grid-cols-12">
        
        {/* Left Side: Brand & Value Prop Banner */}
        <div className="md:col-span-5 bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-12 -left-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-800 border border-blue-700 flex items-center justify-center shadow-lg">
                <Boxes className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <span className="font-black text-2xl tracking-tight text-white block">
                  RAWLINK
                </span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-800/80 text-emerald-300 border border-blue-700 inline-flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" /> IA CORE
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-4">
              <h1 className="text-2xl font-black text-white leading-tight">
                Plataforma de Control de Materia Prima e Inventario
              </h1>
              <p className="text-xs text-blue-200 leading-relaxed font-medium">
                Crea tu cuenta personalizada. Llena la información de tu propia empresa, materias primas, proveedores y órdenes de compra paso a paso.
              </p>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-slate-200">
                  <strong>Entorno Privado:</strong> Tu propia cuenta con datos configurados por ti.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-slate-200">
                  <strong>Control Total Paso a Paso:</strong> Agrega tus insumos, existencias y costos reales.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-slate-200">
                  <strong>Asistente Predictivo IA:</strong> Anticipa desabastos y sugiere compras optimizadas.
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-8 border-t border-blue-800/60 text-[11px] text-blue-300 flex items-center justify-between">
            <span>RAWLINK v2.5 Enterprise</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="md:col-span-7 p-6 sm:p-8 bg-white flex flex-col justify-between">
          <div>
            {/* Header Tabs */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {isRegisterMode ? "Crear Cuenta de Empresa" : "Iniciar Sesión"}
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {isRegisterMode
                    ? "Ingresa tus datos personales y los de tu negocio"
                    : "Accede con tus credenciales guardadas"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsRegisterMode(!isRegisterMode)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
              >
                {isRegisterMode ? "Ya tengo cuenta" : "Crear nueva cuenta"}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* User Personal Info */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  1. Información del Usuario
                </p>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Nombre Completo:
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. Ing. Carlos Mendoza"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Correo Electrónico:
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="carlos@miempresa.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Contraseña:
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Rol Operativo:
                  </label>
                  <select
                    value={role}
                    onChange={(e: any) => setRole(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                  >
                    <option value="admin">Administrador (Acceso completo)</option>
                    <option value="comprador">Comprador / Abastecimiento</option>
                    <option value="gerente">Gerente de Operaciones</option>
                    <option value="almacen">Encargado de Almacén e Inventario</option>
                  </select>
                </div>
              </div>

              {/* Company Info */}
              {isRegisterMode && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    2. Configuración de tu Empresa
                  </p>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Nombre de la Empresa o Fábrica:
                    </label>
                    <div className="relative">
                      <Factory className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Ej. Industrias Metalúrgicas del Norte"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Sector / Industria Principal:
                    </label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
                    >
                      <option value="Metalmecánica y Maquinaria">Metalmecánica y Maquinaria</option>
                      <option value="Agroindustria y Procesamiento">Agroindustria y Procesamiento</option>
                      <option value="Textil y Confección">Textil y Confección</option>
                      <option value="Plásticos y Empaques">Plásticos y Empaques</option>
                      <option value="Química y Farmacéutica">Química y Farmacéutica</option>
                      <option value="Construcción y Materiales">Construcción y Materiales</option>
                      <option value="Automotriz y Ensamblaje">Automotriz y Ensamblaje</option>
                    </select>
                  </div>

                  {/* Clean Slate vs Sample Data Option */}
                  <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-2 mt-3">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cleanSlateOption}
                        onChange={(e) => setCleanSlateOption(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-blue-900 focus:ring-blue-800"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">
                          Iniciar con mi propia información (Sin datos pregrabados)
                        </span>
                        <span className="text-[11px] text-slate-600 block mt-0.5 font-medium leading-relaxed">
                          Te daremos un espacio limpio para que vayas registrando tus propias materias primas, proveedores y órdenes paso a paso.
                        </span>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 transition-all mt-4"
              >
                {isRegisterMode ? (
                  <>
                    <PlusCircle className="w-4 h-4 text-emerald-400" />
                    Crear mi Cuenta e Ingresar
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 text-emerald-400" />
                    Ingresar a mi Cuenta
                  </>
                )}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <p className="text-[10px] text-center text-slate-400 mt-6 font-medium">
            Al registrarte aceptas los términos de gestión de abastecimiento industrial seguro RAWLINK.
          </p>
        </div>
      </div>
    </div>
  );
};
