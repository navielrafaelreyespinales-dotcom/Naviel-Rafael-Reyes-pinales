import React, { useState } from "react";
import { DocumentItem } from "../types";
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  Sparkles,
  Loader2,
  Plus,
  FileCheck,
  Bot,
  Layers,
  ArrowRight,
} from "lucide-react";

interface DocumentsViewProps {
  documents: DocumentItem[];
  onAddExtractedOrder: (extractedData: any) => void;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  documents,
  onAddExtractedOrder,
}) => {
  const [docList, setDocList] = useState<DocumentItem[]>(documents);

  React.useEffect(() => {
    setDocList(documents);
  }, [documents]);
  const [inputText, setInputText] = useState("");
  const [selectedDocType, setSelectedDocType] = useState<"Factura" | "Cotización" | "Contrato">("Factura");
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastExtracted, setLastExtracted] = useState<any | null>(null);

  const sampleTexts = [
    {
      title: "Factura de Aceros (PDF / Texto)",
      type: "Factura",
      text: "Factura FAC-2026-8891. Siderúrgica del Norte S.A. Fecha: 2026-07-20. Ítem: Placa de Acero Estructural A36 (12mm), Cantidad: 25 Toneladas, Precio Unitario: $1250 USD. Subtotal: $31,250 USD. IVA: $5,000 USD. Total: $36,250 USD.",
    },
    {
      title: "Cotización de Motores (Alemania)",
      type: "Cotización",
      text: "Quotation DE-992. Global Engines Ltd. Item: Diesel Engine 180HP 6-Cil, Quantity: 6 units @ $6200 USD each. Total: $37,200 USD. Delivery lead time: 18 days.",
    },
  ];

  const handleProcessDocument = async (customText?: string) => {
    const textToParse = (customText || inputText).trim();
    if (!textToParse || isProcessing) return;

    setIsProcessing(true);
    setLastExtracted(null);

    try {
      const response = await fetch("/api/ai/document-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentText: textToParse,
          documentType: selectedDocType,
        }),
      });

      const data = await response.json();
      setLastExtracted(data);

      const newDoc: DocumentItem = {
        id: `doc_${Date.now()}`,
        name: `${data.documentType || "Documento"}_${data.documentNumber || "OCR"}.pdf`,
        type: data.documentType || selectedDocType,
        uploadDate: new Date().toISOString().split("T")[0],
        supplierName: data.supplierName,
        totalAmount: data.totalAmount,
        status: "Parsed",
        extractedItemsCount: data.items?.length || 1,
        aiSummary: data.summaryNote || "Información extraída con éxito por la IA.",
        extractedDetails: data,
      };

      setDocList([newDoc, ...docList]);
      setInputText("");
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            Gestión Documental Inteligente con IA
            <span className="text-xs bg-blue-50 text-blue-800 font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
              Lectura OCR & Extracción
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Carga o pega facturas, cotizaciones y fichas técnicas. La IA extrae automáticamente montos, ítems y proveedores.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Drag/Drop & Text Extractor */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <UploadCloud className="w-5 h-5 text-blue-900" />
            <h3 className="font-bold text-sm text-slate-900">Procesar Nuevo Documento</h3>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Tipo de Documento:
            </label>
            <select
              value={selectedDocType}
              onChange={(e: any) => setSelectedDocType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="Factura">Factura de Compra</option>
              <option value="Cotización">Cotización de Proveedor</option>
              <option value="Contrato">Contrato Marco / Ficha Técnica</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Pegar Texto o Seleccionar Muestra:
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Pega aquí el contenido de la factura o cotización..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 h-28 focus:outline-none focus:bg-white focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Muestras Rápidas:
            </p>
            <div className="flex flex-col gap-1.5">
              {sampleTexts.map((st, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInputText(st.text);
                    handleProcessDocument(st.text);
                  }}
                  className="text-left p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] text-slate-700 transition-colors flex items-center justify-between font-medium"
                >
                  <span>{st.title}</span>
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => handleProcessDocument()}
            disabled={isProcessing || !inputText.trim()}
            className="w-full py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 transition-all"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                Extrayendo Datos con IA...
              </>
            ) : (
              <>
                <Bot className="w-4 h-4 text-emerald-400" />
                Extraer Información
              </>
            )}
          </button>
        </div>

        {/* Right Column: Processed Documents & Extraction Preview */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Extracted Details Box */}
          {lastExtracted && (
            <div className="p-6 rounded-2xl bg-white border border-emerald-500 shadow-md ring-1 ring-emerald-500/20 space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-bold text-sm text-slate-900">
                    Datos Extraídos Exitosamente
                  </h3>
                </div>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-300">
                  Confianza: {lastExtracted.aiConfidence || "99%"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Proveedor</p>
                  <p className="font-bold text-slate-900">{lastExtracted.supplierName || "Detectado"}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Monto Total Extraído</p>
                  <p className="font-mono font-extrabold text-emerald-700 text-sm">
                    ${lastExtracted.totalAmount?.toLocaleString()} USD
                  </p>
                </div>
              </div>

              {lastExtracted.items && lastExtracted.items.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Ítems Detectados:
                  </p>
                  <div className="space-y-1">
                    {lastExtracted.items.map((it: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between text-slate-800 font-medium"
                      >
                        <span>{it.materialName} ({it.quantity} unid.)</span>
                        <span className="font-mono font-bold text-blue-900">${it.totalPrice}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => onAddExtractedOrder(lastExtracted)}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2"
              >
                <ArrowRight className="w-4 h-4" />
                Convertir en Orden de Compra Oficial
              </button>
            </div>
          )}

          {/* Processed Documents List */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Historial de Documentos Procesados</h3>

            <div className="space-y-2">
              {docList.map((doc) => (
                <div
                  key={doc.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-900 shrink-0" />
                    <div>
                      <p className="font-bold text-slate-900">{doc.name}</p>
                      <p className="text-[10px] text-slate-500 font-medium">
                        {doc.supplierName} • {doc.uploadDate}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-mono font-extrabold text-emerald-700">
                      ${doc.totalAmount?.toLocaleString()} USD
                    </p>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200 font-bold">
                      Procesado
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
