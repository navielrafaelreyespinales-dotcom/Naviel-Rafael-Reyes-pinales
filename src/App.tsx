import React, { useState, useEffect } from "react";
import {
  UserSession,
  CompanyProfile,
  MaterialItem,
  Supplier,
  PurchaseOrder,
  StockMovement,
  DocumentItem,
  AuditLog,
} from "./types";
import {
  PRESET_COMPANIES,
  INITIAL_MATERIALS,
  INITIAL_SUPPLIERS,
  INITIAL_ORDERS,
  INITIAL_MOVEMENTS,
  INITIAL_DOCUMENTS,
  INITIAL_AUDIT_LOGS,
} from "./data/mockData";

import { Header } from "./components/Header";
import { Sidebar, NavTab } from "./components/Sidebar";
import { DashboardView } from "./components/DashboardView";
import { InventoryView } from "./components/InventoryView";
import { PurchasingView } from "./components/PurchasingView";
import { SuppliersView } from "./components/SuppliersView";
import { PredictionsView } from "./components/PredictionsView";
import { DocumentsView } from "./components/DocumentsView";
import { SustainabilityView } from "./components/SustainabilityView";
import { AuditView } from "./components/AuditView";
import { AIOnboardingModal } from "./components/AIOnboardingModal";
import { AIFloatingChat } from "./components/AIFloatingChat";
import { QRModal } from "./components/QRModal";
import { AuthScreen } from "./components/AuthScreen";

export default function App() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return Boolean(localStorage.getItem("rawlink_auth_user"));
  });

  // Session State
  const [userSession, setUserSession] = useState<UserSession>(() => {
    const saved = localStorage.getItem("rawlink_auth_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      id: "usr_1",
      name: "Usuario Administrador",
      email: "usuario@empresa.com",
      role: "admin",
      avatar: "U",
    };
  });

  // Active Company State - empty clean slate unless created by user
  const [companies, setCompanies] = useState<CompanyProfile[]>(() => {
    const saved = localStorage.getItem("rawlink_auth_company");
    if (saved) {
      try {
        return [JSON.parse(saved)];
      } catch (e) {}
    }
    return [];
  });

  const [activeCompany, setActiveCompany] = useState<CompanyProfile>(() => {
    const saved = localStorage.getItem("rawlink_auth_company");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      id: "comp_user",
      name: "Mi Empresa Industrial",
      manufactureType: "General",
      industryCategory: "Manufactura e Industria",
      warehouseCount: 1,
      aiConfig: {
        industryName: "Manufactura General",
        categories: ["Materia Prima Principal", "Insumos Secundarios", "Empaque y Embalaje"],
        kpis: [],
        specializedWidgets: ["almacenes_transferencia"],
        alertThresholdDays: 10,
      },
    };
  });

  // Active View Tab
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");

  // Domain Data State - CLEAN SLATE
  const [materials, setMaterials] = useState<MaterialItem[]>(() => {
    const saved = localStorage.getItem("rawlink_materials");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem("rawlink_suppliers");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  const [orders, setOrders] = useState<PurchaseOrder[]>(() => {
    const saved = localStorage.getItem("rawlink_orders");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Sync materials, suppliers, orders to localStorage when updated
  useEffect(() => {
    localStorage.setItem("rawlink_materials", JSON.stringify(materials));
  }, [materials]);

  useEffect(() => {
    localStorage.setItem("rawlink_suppliers", JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem("rawlink_orders", JSON.stringify(orders));
  }, [orders]);

  // Modals state
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [qrModalMaterial, setQrModalMaterial] = useState<MaterialItem | null>(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isScannerMode, setIsScannerMode] = useState(false);

  // Handle switching active company
  const handleSelectCompany = (comp: CompanyProfile) => {
    setActiveCompany(comp);
    localStorage.setItem("rawlink_auth_company", JSON.stringify(comp));
    addAuditLog("Cambio de Perfil de Empresa", `Se cambió al entorno de ${comp.name}.`);
  };

  // Handle User Account Creation & Authentication
  const handleAuthenticate = (
    user: UserSession,
    company: CompanyProfile,
    _startWithCleanSlate: boolean
  ) => {
    setUserSession(user);
    setActiveCompany(company);
    setCompanies([company]);
    setIsAuthenticated(true);

    localStorage.setItem("rawlink_auth_user", JSON.stringify(user));
    localStorage.setItem("rawlink_auth_company", JSON.stringify(company));

    // Always start with clean slate for user's custom created account/company
    setMaterials([]);
    setSuppliers([]);
    setOrders([]);
    setMovements([]);
    setDocuments([]);
    localStorage.removeItem("rawlink_materials");
    localStorage.removeItem("rawlink_suppliers");
    localStorage.removeItem("rawlink_orders");

    setAuditLogs([
      {
        id: `log_${Date.now()}`,
        timestamp: new Date().toLocaleString([], {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }),
        user: user.name,
        role: user.role,
        action: "Registro de Cuenta y Empresa",
        details: `Creó su entorno de trabajo personalizado para ${company.name} (${company.manufactureType}).`,
      },
    ]);
  };

  const handleLogout = () => {
    localStorage.removeItem("rawlink_auth_user");
    localStorage.removeItem("rawlink_auth_company");
    setIsAuthenticated(false);
  };

  // Action: Add new Material Item
  const handleAddMaterial = (newMatData: Partial<MaterialItem>) => {
    const created: MaterialItem = {
      id: `mat_${Date.now()}`,
      name: newMatData.name || "Nuevo Insumo",
      sku: newMatData.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      category: newMatData.category || "General",
      unit: newMatData.unit || "Unidades",
      currentStock: newMatData.currentStock ?? 100,
      minStock: newMatData.minStock ?? 20,
      maxStock: newMatData.maxStock ?? 500,
      unitPrice: newMatData.unitPrice ?? 50,
      dailyConsumption: newMatData.dailyConsumption ?? 5,
      location: newMatData.location || "Almacén Principal",
      lastSupplierId: newMatData.lastSupplierId || "sup_1",
      lastSupplierName: newMatData.lastSupplierName || "Proveedor Principal",
      ecoScore: newMatData.ecoScore ?? 85,
      qrCode: `QR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    };

    setMaterials((prev) => [created, ...prev]);
    addAuditLog(
      "Alta de Materia Prima",
      `Registró el insumo ${created.name} (${created.sku}) en el inventario.`
    );
  };

  // Action: Add new Supplier
  const handleAddSupplier = (newSupData: Partial<Supplier>) => {
    const created: Supplier = {
      id: `sup_${Date.now()}`,
      name: newSupData.name || "Nuevo Proveedor",
      country: newSupData.country || "México",
      contactName: newSupData.contactName || "Contacto Principal",
      email: newSupData.email || "ventas@proveedor.com",
      phone: newSupData.phone || "+52 55 0000 0000",
      rating: newSupData.rating ?? 4.8,
      leadTimeDays: newSupData.leadTimeDays ?? 5,
      qualityScore: newSupData.qualityScore ?? 95,
      riskLevel: newSupData.riskLevel || "Bajo",
      unitPriceHistory: newSupData.unitPriceHistory || [{ date: "Actual", price: 100 }],
      productsOffered: newSupData.productsOffered || ["General"],
      sustainabilityScore: newSupData.sustainabilityScore ?? 85,
    };

    setSuppliers((prev) => [created, ...prev]);
    addAuditLog(
      "Alta de Proveedor",
      `Registró al proveedor ${created.name} (${created.country}).`
    );
  };

  // Helper to add audit logs
  const addAuditLog = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toLocaleString([], {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
      user: userSession.name,
      role: userSession.role,
      action,
      details,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Action: Approve PO
  const handleApproveOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: "Approved", approvedBy: userSession.name }
          : o
      )
    );
    const target = orders.find((o) => o.id === orderId);
    addAuditLog(
      "Aprobación de Orden de Compra",
      `Aprobó la OC ${target?.poNumber || orderId} por $${target?.totalCost.toLocaleString()} USD.`
    );
  };

  // Action: Reject PO
  const handleRejectOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: "Rejected" } : o))
    );
    const target = orders.find((o) => o.id === orderId);
    addAuditLog(
      "Rechazo de Orden de Compra",
      `Rechazó la OC ${target?.poNumber || orderId}.`
    );
  };

  // Action: Create PO
  const handleCreateOrder = (newOrderData: Partial<PurchaseOrder>) => {
    const created: PurchaseOrder = {
      id: `po_${Date.now()}`,
      poNumber: newOrderData.poNumber || `OC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      materialId: newOrderData.materialId || materials[0]?.id,
      materialName: newOrderData.materialName || materials[0]?.name,
      quantity: newOrderData.quantity || 10,
      unitPrice: newOrderData.unitPrice || 100,
      totalCost: newOrderData.totalCost || 1000,
      supplierId: newOrderData.supplierId || suppliers[0]?.id,
      supplierName: newOrderData.supplierName || suppliers[0]?.name,
      status: "Pending_Approval",
      requestedBy: userSession.name,
      createdAt: new Date().toISOString().split("T")[0],
      expectedDelivery: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
      notes: newOrderData.notes,
      aiRiskAnalysis: newOrderData.aiRiskAnalysis,
    };

    setOrders((prev) => [created, ...prev]);
    addAuditLog(
      "Nueva Orden de Compra",
      `Creó la solicitud ${created.poNumber} para ${created.materialName}.`
    );
  };

  // Action: Quick Reorder from AI
  const handleQuickReorder = (mat: MaterialItem) => {
    const qty = mat.maxStock - mat.currentStock || 20;
    const total = mat.unitPrice * qty;

    const newPo: PurchaseOrder = {
      id: `po_ai_${Date.now()}`,
      poNumber: `OC-2026-AI${Math.floor(100 + Math.random() * 900)}`,
      materialId: mat.id,
      materialName: mat.name,
      quantity: qty,
      unitPrice: mat.unitPrice,
      totalCost: total,
      supplierId: mat.lastSupplierId || suppliers[0].id,
      supplierName: mat.lastSupplierName || suppliers[0].name,
      status: "Pending_Approval",
      requestedBy: "RawLink IA Auto-Reorder",
      createdAt: new Date().toISOString().split("T")[0],
      expectedDelivery: new Date(Date.now() + 5 * 86400000).toISOString().split("T")[0],
      notes: "Sugerencia de reposición automática activada por nivel crítico de stock.",
      aiRiskAnalysis: "Recomendación de reposición prioritaria para evitar paro de producción.",
    };

    setOrders((prev) => [newPo, ...prev]);
    setActiveTab("purchasing");
    addAuditLog(
      "Reposición Automática IA",
      `Sugerida OC ${newPo.poNumber} para ${mat.name} (${qty} ${mat.unit}).`
    );
  };

  // Action: Update Material Stock
  const handleUpdateMaterialStock = (id: string, newStock: number, notes: string) => {
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, currentStock: newStock } : m))
    );
    const target = materials.find((m) => m.id === id);
    addAuditLog(
      "Ajuste de Stock",
      `Ajustó existencia de ${target?.name} a ${newStock} ${target?.unit}. (${notes})`
    );
  };

  // Action: Add Extracted Order from OCR Document
  const handleAddExtractedOrder = (extractedData: any) => {
    if (!extractedData) return;
    const item = extractedData.items?.[0] || {};
    handleCreateOrder({
      materialName: item.materialName || "Material Extraído de Factura",
      quantity: item.quantity || 10,
      unitPrice: item.unitPrice || 100,
      totalCost: extractedData.totalAmount || 1000,
      supplierName: extractedData.supplierName || "Proveedor Extraído",
      notes: `Factura ${extractedData.documentNumber || ""} procesada mediante OCR IA.`,
    });
    setActiveTab("purchasing");
  };

  // Apply new custom company from AI Onboarding
  const handleApplyOnboardingConfig = (newCompany: CompanyProfile) => {
    setCompanies((prev) => [newCompany, ...prev]);
    setActiveCompany(newCompany);
    addAuditLog(
      "Auto-Configuración IA",
      `Desplegó nuevo entorno de industria: ${newCompany.name}.`
    );
  };

  const pendingApprovalsCount = orders.filter((o) => o.status === "Pending_Approval").length;
  const criticalStockCount = materials.filter((m) => m.currentStock <= m.minStock).length;

  if (!isAuthenticated) {
    return <AuthScreen onAuthenticate={handleAuthenticate} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased">
      
      {/* Top App Bar */}
      <Header
        userSession={userSession}
        setUserSession={setUserSession}
        activeCompany={activeCompany}
        companies={companies}
        onSelectCompany={handleSelectCompany}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
        activeAlertsCount={criticalStockCount}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          pendingApprovalsCount={pendingApprovalsCount}
          criticalStockCount={criticalStockCount}
        />

        {/* View Router */}
        <main className="flex-1 min-w-0">
          {activeTab === "dashboard" && (
            <DashboardView
              activeCompany={activeCompany}
              materials={materials}
              orders={orders}
              suppliers={suppliers}
              userRole={userSession.role}
              onNavigateTo={setActiveTab}
              onApproveOrder={handleApproveOrder}
              onRejectOrder={handleRejectOrder}
              onQuickReorder={handleQuickReorder}
            />
          )}

          {activeTab === "inventory" && (
            <InventoryView
              materials={materials}
              activeCompany={activeCompany}
              onUpdateMaterialStock={handleUpdateMaterialStock}
              onTransferStock={() => {}}
              onOpenQrModal={(m) => {
                setQrModalMaterial(m);
                setIsScannerMode(false);
                setIsQrModalOpen(true);
              }}
              onOpenScanSimulator={() => {
                setQrModalMaterial(null);
                setIsScannerMode(true);
                setIsQrModalOpen(true);
              }}
              onQuickReorder={handleQuickReorder}
              onAddMaterial={handleAddMaterial}
            />
          )}

          {activeTab === "purchasing" && (
            <PurchasingView
              orders={orders}
              materials={materials}
              suppliers={suppliers}
              userRole={userSession.role}
              onApproveOrder={handleApproveOrder}
              onRejectOrder={handleRejectOrder}
              onCreateOrder={handleCreateOrder}
            />
          )}

          {activeTab === "suppliers" && (
            <SuppliersView
              suppliers={suppliers}
              materials={materials}
              onAddSupplier={handleAddSupplier}
            />
          )}

          {activeTab === "predictions" && (
            <PredictionsView materials={materials} suppliers={suppliers} />
          )}

          {activeTab === "documents" && (
            <DocumentsView
              documents={documents}
              onAddExtractedOrder={handleAddExtractedOrder}
            />
          )}

          {activeTab === "sustainability" && (
            <SustainabilityView
              activeCompany={activeCompany}
              materials={materials}
              suppliers={suppliers}
            />
          )}

          {activeTab === "audit" && <AuditView logs={auditLogs} />}

          {activeTab === "onboarding" && (
            <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
              <h2 className="text-xl font-bold text-white">Configuración Conversacional de IA</h2>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Lanza la entrevista interactiva con Gemini para ajustar la plataforma automáticamente a la estructura de tu empresa.
              </p>
              <button
                onClick={() => setIsOnboardingOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg"
              >
                Abrir Asistente Conversacional
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Floating AI Chat Assistant */}
      <AIFloatingChat
        activeCompany={activeCompany}
        materials={materials}
        suppliers={suppliers}
        orders={orders}
        userRole={userSession.role}
        onExecuteAction={(action, payload) => {
          if (action === "OPEN_COMPARATOR") setActiveTab("suppliers");
          if (action === "CREATE_REORDER" && materials[0]) handleQuickReorder(materials[0]);
        }}
      />

      {/* Conversational AI Onboarding Modal */}
      <AIOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onApplyConfig={handleApplyOnboardingConfig}
      />

      {/* QR Label / Barcode Scanner Modal */}
      <QRModal
        isOpen={isQrModalOpen}
        material={qrModalMaterial}
        isScannerMode={isScannerMode}
        onClose={() => setIsQrModalOpen(false)}
      />
    </div>
  );
}
