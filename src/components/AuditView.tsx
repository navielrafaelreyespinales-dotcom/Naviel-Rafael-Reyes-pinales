import React from "react";
import { AuditLog } from "../types";
import { History, Download, ShieldCheck, FileSpreadsheet, FileCode } from "lucide-react";

interface AuditViewProps {
  logs: AuditLog[];
}

export const AuditView: React.FC<AuditViewProps> = ({ logs }) => {
  const [exportNotification, setExportNotification] = React.useState<string | null>(null);

  const handleExport = (format: string) => {
    setExportNotification(`Reporte consolidado exportado exitosamente en formato ${format}.`);
    setTimeout(() => setExportNotification(null), 4000);
  };

  return (
    <div className="space-y-6">
      {exportNotification && (
        <div className="p-4 rounded-xl bg-emerald-500 text-white font-bold text-xs flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-100" />
            <span>{exportNotification}</span>
          </div>
          <button
            onClick={() => setExportNotification(null)}
            className="text-white hover:text-emerald-200 text-xs underline"
          >
            Cerrar
          </button>
        </div>
      )}
      
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            Registro de Auditoría y Reportes Ejecutivos
            <span className="text-xs bg-blue-50 text-blue-800 font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
              Seguridad ISO 27001
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Historial inmutable de movimientos, aprobaciones presupuestarias y acciones ejecutadas por la IA.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => handleExport("PDF")}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-2 transition-all border border-slate-200"
          >
            <Download className="w-4 h-4 text-rose-600" /> Exportar PDF
          </button>
          <button
            onClick={() => handleExport("Excel")}
            className="px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Exportar Excel
          </button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-5">Fecha y Hora</th>
                <th className="py-3.5 px-5">Usuario</th>
                <th className="py-3.5 px-5">Rol</th>
                <th className="py-3.5 px-5">Acción</th>
                <th className="py-3.5 px-5">Detalle Operacional</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-5 font-mono text-slate-500 text-[11px] font-medium">
                    {log.timestamp}
                  </td>
                  <td className="py-4 px-5 font-bold text-slate-900">
                    {log.user}
                  </td>
                  <td className="py-4 px-5">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200 text-[10px] font-bold capitalize">
                      {log.role}
                    </span>
                  </td>
                  <td className="py-4 px-5 font-bold text-emerald-700">
                    {log.action}
                  </td>
                  <td className="py-4 px-5 text-slate-600 font-medium">
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
