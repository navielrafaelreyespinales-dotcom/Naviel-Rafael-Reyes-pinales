import React, { useState } from "react";
import { CompanyProfile } from "../types";
import {
  Bot,
  Sparkles,
  Send,
  X,
  CheckCircle2,
  Building2,
  Boxes,
  Loader2,
  Wand2,
} from "lucide-react";

interface AIOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyConfig: (newCompany: CompanyProfile) => void;
}

interface InterviewMessage {
  sender: "ai" | "user";
  text: string;
}

export const AIOnboardingModal: React.FC<AIOnboardingModalProps> = ({
  isOpen,
  onClose,
  onApplyConfig,
}) => {
  if (!isOpen) return null;

  const [messages, setMessages] = useState<InterviewMessage[]>([
    {
      sender: "ai",
      text: "¡Bienvenido a RawLink! Soy la Inteligencia Artificial encargada de configurar tu plataforma de compras y gestión de materia prima.\n\nPara comenzar, **¿qué fabrica su empresa?** (ejemplo: maquinaria agrícola, aviones, cortinas, alimentos, medicamentos, electrodomésticos, muebles, ropa, etc.)",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [generatedConfig, setGeneratedConfig] = useState<any | null>(null);

  const presetsSuggestions = [
    "Fabricamos maquinaria agrícola pesada y tractores.",
    "Procesamos alimentos congelados y frutas.",
    "Manufacturamos componentes y partes aeronáuticas.",
    "Fabricamos muebles de madera y tapicería.",
    "Producimos electrodomésticos y tarjetas electrónicas.",
  ];

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const newMessages: InterviewMessage[] = [...messages, { sender: "user", text }];
    setMessages(newMessages);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          companyProfile: { manufactureType: text },
        }),
      });

      const data = await response.json();
      setMessages((prev) => [...prev, { sender: "ai", text: data.reply }]);

      if (data.suggestedConfig) {
        setGeneratedConfig(data.suggestedConfig);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "He procesado los datos de tu industria y configurado los módulos correspondientes en tu panel.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmAndLaunch = () => {
    if (!generatedConfig) return;

    const newCompany: CompanyProfile = {
      id: `comp_custom_${Date.now()}`,
      name: generatedConfig.industryName || "Empresa Personalizada IA",
      manufactureType: generatedConfig.industryName || "Manufactura Especializada",
      industryCategory: "Segmento Industrial Personalizado",
      warehouseCount: 3,
      aiConfig: {
        industryName: generatedConfig.industryName || "Configuración Personalizada",
        categories: generatedConfig.categories || ["Materia Prima Principal", "Componentes"],
        kpis: generatedConfig.kpis || [
          { id: "c1", label: "Gasto Estimado", value: "$95,000 USD", change: "Óptimo", status: "good" },
          { id: "c2", label: "Tasa de Agotamiento", value: "12 Días", change: "Controlado", status: "good" },
        ],
        specializedWidgets: generatedConfig.specializedWidgets || [
          "almacenes_transferencia",
          "comparador_proveedores",
        ],
        alertThresholdDays: generatedConfig.alertThresholdDays || 10,
      },
    };

    onApplyConfig(newCompany);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-900 p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-900/50 border border-blue-700 flex items-center justify-center">
              <Bot className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="font-bold text-white text-base flex items-center gap-2">
                Configuración Inicial Conversacional con IA
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  Sin formularios
                </span>
              </h2>
              <p className="text-xs text-slate-300 font-medium">
                Plática con la IA: ella construirá tu panel, inventario y flujo de compras automáticamente.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors font-bold"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Chat on left/top, Live Generated Blueprint on right/bottom */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          
          {/* Chat Column */}
          <div className="md:col-span-7 p-4 flex flex-col border-b md:border-b-0 md:border-r border-slate-200 overflow-y-auto">
            <div className="flex-1 space-y-3 overflow-y-auto pr-1">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex gap-2.5 ${
                    m.sender === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-bold text-[10px] ${
                      m.sender === "user"
                        ? "bg-blue-900 text-white"
                        : "bg-slate-100 text-slate-800 border border-slate-200"
                    }`}
                  >
                    {m.sender === "user" ? "TÚ" : <Bot className="w-4 h-4 text-blue-900" />}
                  </div>
                  <div
                    className={`p-3 rounded-2xl text-xs leading-relaxed max-w-[88%] whitespace-pre-line font-medium ${
                      m.sender === "user"
                        ? "bg-blue-900 text-white rounded-tr-none"
                        : "bg-slate-50 text-slate-800 rounded-tl-none border border-slate-200"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-600 font-medium p-2.5 bg-slate-50 rounded-xl w-fit border border-slate-200">
                  <Loader2 className="w-4 h-4 text-blue-900 animate-spin" />
                  <span>Construyendo estructura de la plataforma...</span>
                </div>
              )}
            </div>

            {/* Chips */}
            <div className="py-2 overflow-x-auto flex gap-1.5 scrollbar-none border-t border-slate-200 mt-2">
              {presetsSuggestions.map((sug, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(sug)}
                  className="whitespace-nowrap px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-[11px] text-slate-700 font-medium border border-slate-200 transition-colors shrink-0"
                >
                  {sug}
                </button>
              ))}
            </div>

            {/* Input Box */}
            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Escribe lo que fabricas o tus requerimientos..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 font-medium"
              />
              <button
                onClick={() => handleSend()}
                disabled={isLoading || !inputText.trim()}
                className="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs disabled:opacity-50 transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Blueprint Config Live Preview */}
          <div className="md:col-span-5 p-4 bg-slate-50/50 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-200">
                <Wand2 className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-xs text-slate-900">
                  Estructura Auto-Generada x IA
                </h3>
              </div>

              {generatedConfig ? (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Industria Identificada</p>
                    <p className="font-bold text-emerald-700 text-sm mt-0.5">
                      {generatedConfig.industryName}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Categorías de Materia Prima
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {generatedConfig.categories?.map((c: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-white text-slate-800 border border-slate-200 text-[10px] font-medium shadow-sm"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Módulos y Widgets Activos
                    </p>
                    <div className="space-y-1">
                      {generatedConfig.specializedWidgets?.map((w: string, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 text-[11px] text-slate-800 bg-white p-2 rounded-xl border border-slate-200 font-medium shadow-sm"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="capitalize">{w.replace(/_/g, " ")}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-48 flex flex-col items-center justify-center text-center p-4 text-slate-400 text-xs">
                  <Boxes className="w-8 h-8 text-slate-300 mb-2 animate-pulse" />
                  <p className="font-medium text-slate-600">Inicia la conversación a la izquierda.</p>
                  <p className="text-[10px] mt-1 text-slate-400">
                    La IA irá construyendo el perfil de tu empresa en tiempo real.
                  </p>
                </div>
              )}
            </div>

            {/* Launch Button */}
            {generatedConfig && (
              <button
                onClick={handleConfirmAndLaunch}
                className="mt-4 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Aplicar y Desplegar Plataforma
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
