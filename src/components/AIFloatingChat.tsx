import React, { useState, useRef, useEffect } from "react";
import { CompanyProfile, MaterialItem, Supplier, PurchaseOrder } from "../types";
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Loader2,
  TrendingDown,
  ShoppingCart,
  Zap,
} from "lucide-react";

interface AIFloatingChatProps {
  activeCompany: CompanyProfile;
  materials: MaterialItem[];
  suppliers: Supplier[];
  orders: PurchaseOrder[];
  userRole: string;
  onExecuteAction?: (action: string, payload: any) => void;
}

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  suggestedActions?: { label: string; action: string; payload?: any }[];
  timestamp: string;
}

export const AIFloatingChat: React.FC<AIFloatingChatProps> = ({
  activeCompany,
  materials,
  suppliers,
  orders,
  userRole,
  onExecuteAction,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg_init",
      sender: "ai",
      text: `¡Hola! Soy tu **Asistente Inteligente RawLink**. 

Tengo visibilidad en tiempo real de tu almacén de **${activeCompany.name}** (${materials.length} materias primas, ${suppliers.length} proveedores activos).

¿En qué puedo ayudarte hoy?`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const quickChips =
    materials.length > 0
      ? [
          `¿Quién provee ${materials[0].name}?`,
          "¿Qué materias primas están en nivel crítico?",
          "Sugerir orden de compra automática",
          "Analizar rendimiento de mis proveedores",
        ]
      : [
          "¿Cómo agrego mis materias primas?",
          "¿Cómo me ayuda la IA a gestionar mis compras?",
          `Sugerir catálogo de insumos para ${activeCompany.name}`,
          "¿Cómo registrar mis proveedores?",
        ];

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userQuery: query,
          userRole,
          contextData: {
            companyName: activeCompany.name,
            industryName: activeCompany.aiConfig.industryName,
            inventorySummary: materials.map((m) => ({
              id: m.id,
              name: m.name,
              stock: m.currentStock,
              unit: m.unit,
              unitPrice: m.unitPrice,
              supplier: m.lastSupplierName,
              depletionDays: Math.round(m.currentStock / (m.dailyConsumption || 1)),
            })),
            suppliers: suppliers.map((s) => ({
              id: s.id,
              name: s.name,
              leadTime: s.leadTimeDays,
              quality: s.qualityScore,
              risk: s.riskLevel,
            })),
            recentOrders: orders.slice(0, 3).map((o) => ({
              poNumber: o.poNumber,
              material: o.materialName,
              cost: o.totalCost,
              status: o.status,
            })),
          },
        }),
      });

      const data = await response.json();
      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: "ai",
        text: data.answer || "He analizado el sistema y procesado tu requerimiento.",
        suggestedActions: data.suggestedActions,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai_err_${Date.now()}`,
          sender: "ai",
          text: "Hubo un inconveniente al consultar con la IA. No obstante, tu panel de inventario y compras se encuentra actualizado en tiempo real.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs shadow-2xl hover:scale-105 active:scale-95 transition-all border border-blue-700 group"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-emerald-400" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          </div>
          <span>Chat IA con Datos Reales</span>
          <Sparkles className="w-4 h-4 text-emerald-400 group-hover:rotate-12 transition-transform" />
        </button>
      ) : (
        <div className="w-[360px] sm:w-[420px] h-[520px] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="bg-blue-900 p-3.5 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-800 border border-blue-700 flex items-center justify-center">
                <Bot className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="font-bold text-xs text-white flex items-center gap-1.5">
                  RawLink IA Copilot
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </p>
                <p className="text-[10px] text-blue-200">
                  {activeCompany.name} • {userRole}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-blue-800 text-blue-200 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 text-xs bg-slate-50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${
                  m.sender === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    m.sender === "user"
                      ? "bg-blue-900 text-white font-bold"
                      : "bg-white text-blue-900 border border-slate-200 shadow-sm"
                  }`}
                >
                  {m.sender === "user" ? (
                    <User className="w-3.5 h-3.5" />
                  ) : (
                    <Bot className="w-3.5 h-3.5" />
                  )}
                </div>

                <div className={`max-w-[85%] space-y-1.5`}>
                  <div
                    className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      m.sender === "user"
                        ? "bg-blue-900 text-white rounded-tr-none shadow-sm"
                        : "bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-sm"
                    }`}
                  >
                    <div className="whitespace-pre-line">{m.text}</div>
                  </div>

                  {m.suggestedActions && m.suggestedActions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {m.suggestedActions.map((act, i) => (
                        <button
                          key={i}
                          onClick={() => onExecuteAction?.(act.action, act.payload)}
                          className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 text-[11px] font-bold flex items-center gap-1 transition-all"
                        >
                          <Zap className="w-3 h-3 text-blue-700" />
                          {act.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <span className="text-[9px] text-slate-400 block px-1 font-medium">
                    {m.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200 w-fit shadow-sm">
                <Loader2 className="w-3.5 h-3.5 text-blue-700 animate-spin" />
                <span>Analizando datos de compras e inventario...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Chips */}
          <div className="px-3 py-2 bg-slate-100 border-t border-slate-200 overflow-x-auto flex items-center gap-1.5 scrollbar-none">
            {quickChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(chip)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white hover:bg-slate-200 text-[10px] text-slate-700 font-semibold border border-slate-200 transition-colors shrink-0 shadow-sm"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Pregunta a la IA sobre precios, desabasto o compras..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600"
            />
            <button
              onClick={() => handleSend()}
              disabled={isLoading || !inputQuery.trim()}
              className="p-2 rounded-xl bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white transition-all shadow-md"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
