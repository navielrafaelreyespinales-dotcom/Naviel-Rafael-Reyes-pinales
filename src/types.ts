export type UserRole = "admin" | "comprador" | "gerente" | "almacen";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

export interface CompanyProfile {
  id: string;
  name: string;
  manufactureType: string; // e.g. "Maquinaria Agrícola", "Aeronáutica", "Alimentos", "Farmacéutica"
  industryCategory: string;
  warehouseCount: number;
  aiConfig: AIConfig;
}

export interface AIConfig {
  industryName: string;
  categories: string[];
  kpis: {
    id: string;
    label: string;
    value: string;
    change: string;
    status?: "good" | "warning" | "danger" | "neutral";
  }[];
  specializedWidgets: string[]; // e.g., ["almacenes_transferencia", "control_fechas_vencimiento", "impacto_ambiental"]
  alertThresholdDays: number;
  recommendedMaterials?: Array<{
    name: string;
    category: string;
    unit: string;
    estPrice: number;
  }>;
}

export interface MaterialItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unit: string;
  dailyConsumption: number;
  unitPrice: number;
  location: string;
  lastSupplierId: string;
  lastSupplierName: string;
  batchNumber?: string;
  expirationDate?: string; // YYYY-MM-DD
  ecoScore: number; // 0-100
  qrCode: string;
  notes?: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  country: string;
  rating: number; // 1-5
  leadTimeDays: number;
  qualityScore: number; // % 0-100
  riskLevel: "Bajo" | "Medio" | "Alto";
  unitPriceHistory: { date: string; price: number }[];
  productsOffered: string[];
  sustainabilityScore: number; // 0-100
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  materialId: string;
  materialName: string;
  quantity: number;
  unitPrice: number;
  totalCost: number;
  supplierId: string;
  supplierName: string;
  status: "Draft" | "Pending_Approval" | "Approved" | "In_Transit" | "Received" | "Rejected";
  requestedBy: string;
  approvedBy?: string;
  createdAt: string;
  expectedDelivery: string;
  notes?: string;
  aiRiskAnalysis?: string;
}

export interface StockMovement {
  id: string;
  materialId: string;
  materialName: string;
  type: "IN" | "OUT" | "TRANSFER";
  quantity: number;
  warehouseFrom?: string;
  warehouseTo?: string;
  date: string;
  performedBy: string;
  notes?: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  type: "Factura" | "Cotización" | "Contrato" | "Ficha Técnica";
  uploadDate: string;
  supplierName?: string;
  totalAmount?: number;
  status: "Processing" | "Parsed" | "Error";
  extractedItemsCount?: number;
  aiSummary?: string;
  extractedDetails?: any;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  action: string;
  details: string;
}

export interface ForecastPoint {
  day: string;
  stock: number;
}
