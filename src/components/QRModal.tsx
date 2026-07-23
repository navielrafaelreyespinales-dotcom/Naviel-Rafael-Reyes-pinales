import React, { useState } from "react";
import { MaterialItem } from "../types";
import { QrCode, ScanLine, X, CheckCircle2, Sparkles, Printer } from "lucide-react";

interface QRModalProps {
  material?: MaterialItem | null;
  isOpen: boolean;
  onClose: () => void;
  isScannerMode?: boolean;
  onScannedSuccess?: (scannedSku: string) => void;
}

export const QRModal: React.FC<QRModalProps> = ({
  material,
  isOpen,
  onClose,
  isScannerMode = false,
  onScannedSuccess,
}) => {
  if (!isOpen) return null;

  const [scanInput, setScanInput] = useState("");
  const [scanResult, setScanResult] = useState<string | null>(null);

  const handleSimulateScan = () => {
    if (!scanInput) return;
    setScanResult(`¡Código de Barras / QR ${scanInput} validado en inventario!`);
    onScannedSuccess?.(scanInput);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold"
        >
          <X className="w-5 h-5" />
        </button>

        {!isScannerMode && material ? (
          <div className="text-center space-y-3">
            <h3 className="font-bold text-sm text-slate-900">{material.name}</h3>
            <p className="text-[11px] font-mono font-bold text-blue-900">{material.sku}</p>

            {/* Visual QR Code Card */}
            <div className="p-4 bg-slate-50 rounded-2xl w-48 h-48 mx-auto flex flex-col items-center justify-center shadow-inner border border-slate-200">
              <QrCode className="w-32 h-32 text-slate-900" />
              <p className="text-[9px] font-mono font-extrabold text-slate-800 mt-1">
                {material.qrCode}
              </p>
            </div>

            <div className="text-xs text-slate-600 space-y-1 font-medium">
              <p>Ubicación: <strong className="text-slate-900">{material.location}</strong></p>
              <p>Stock Disponible: <strong className="text-emerald-700 font-bold">{material.currentStock} {material.unit}</strong></p>
            </div>

            <button
              onClick={() => alert("Etiqueta con Código QR enviada a la impresora del almacén.")}
              className="w-full py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <Printer className="w-4 h-4" /> Imprimir Etiqueta QR
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto text-blue-900">
              <ScanLine className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="font-bold text-sm text-slate-900">Escáner de Código QR y Barras</h3>
            <p className="text-xs text-slate-500 font-medium">
              Simulador de cámara y pistola de lectura para recepción y despacho rápido en almacén.
            </p>

            <div className="space-y-2">
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="Escanea o escribe el SKU (ej. RAW-ACER-A36-12M)..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono text-center focus:outline-none focus:border-blue-600"
              />
              <button
                onClick={handleSimulateScan}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all"
              >
                Validar Lectura QR
              </button>
            </div>

            {scanResult && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{scanResult}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
