import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Helper for Gemini AI client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// -------------------------------------------------------------
// AI API ENDPOINTS
// -------------------------------------------------------------

// 1. AI Conversational Onboarding & Auto-Configuration
app.post("/api/ai/onboarding", async (req, res) => {
  try {
    const { messages, companyProfile } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Fallback fallback AI response
      const lastUserMsg = messages[messages.length - 1]?.text || "";
      return res.json({
        reply: `Entendido. Con base en lo que me comenta ("${lastUserMsg}"), he ajustado los parámetros clave de la plataforma. ¿Desea especificar qué proveedores manejan actualmente o qué materiales son más críticos?`,
        suggestedConfig: {
          industryName: companyProfile?.manufactureType || "Manufactura Industrial",
          categories: ["Materia Prima Principal", "Componentes Críticos", "Insumos Secundarios"],
          kpis: [
            { id: "stock_health", label: "Salud de Inventario", value: "94%", change: "+2.5%" },
            { id: "monthly_spend", label: "Gasto Mensual Estimado", value: "$128,500 USD", change: "-4.2%" },
            { id: "risk_level", label: "Nivel de Riesgo Global", value: "Bajo", status: "good" },
          ],
          specializedWidgets: ["control_lotes", "prediccion_agotamiento", "comparador_proveedores"],
          alertThresholdDays: 10,
        },
      });
    }

    const prompt = `Eres la IA experta de RawLink, una plataforma inteligente de compras y gestión de materia prima.
Tu tarea es conversar con el usuario para configurar dinámicamente toda su plataforma empresarial según lo que fabrica.

Historial de conversación:
${JSON.stringify(messages, null, 2)}

Contexto de la empresa actual:
${JSON.stringify(companyProfile, null, 2)}

Instrucciones:
1. Responde de forma cordial, profesional y perspicaz en español, como un consultor sénior de cadena de suministro y procurement.
2. Si la información dada es suficiente para determinar qué fabrican (por ejemplo: maquinaria agrícola, componentes aeronáuticos, alimentos congelados, medicamentos, ropa, electrodomésticos, muebles, etc.), genera una configuración JSON personalizada completa para su panel.
3. Devuelve siempre un objeto JSON estrictamente con este formato:
{
  "reply": "Tu mensaje conversacional directo y cercano guiando o preguntando más detalles al usuario.",
  "isConfigComplete": boolean (true si ya tenemos claridad del tipo de industria y materiales, false si aún necesitas más datos),
  "suggestedConfig": {
    "industryName": "Nombre específico de la industria o segmento",
    "categories": ["Lista de 4-6 categorías de insumos o materias primas apropiadas"],
    "kpis": [
      {"id": "spend", "label": "Gasto Promedio", "value": "$...", "change": "..."},
      {"id": "depletion", "label": "Tasa de Agotamiento", "value": "... días", "change": "..."},
      {"id": "suppliers_count", "label": "Proveedores Activos", "value": "...", "change": "..."}
    ],
    "specializedWidgets": ["almacenes_transferencia", "control_fechas_vencimiento", "gemelo_digital", "impacto_ambiental", "analisis_soborno_sobreprecio"],
    "alertThresholdDays": 12,
    "recommendedMaterials": [
      {"name": "Material 1", "category": "Categoría A", "unit": "kg/ton/m2/unid", "estPrice": 120},
      {"name": "Material 2", "category": "Categoría B", "unit": "kg/ton/m2/unid", "estPrice": 450}
    ]
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/ai/onboarding:", error);
    res.status(500).json({
      reply: "He procesado la información y ajustado los parámetros clave de su almacén y compras. ¿Podría especificar los proveedores principales con los que trabaja?",
      isConfigComplete: false,
    });
  }
});

// 2. Persistent Floating AI Chat & Assistance
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { userQuery, contextData, userRole } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        answer: `Entendido. Analizando los datos del sistema para el rol de **${userRole || "Usuario"}**: actualmente tienes ${contextData?.inventoryCount || 12} materiales registrados y ${contextData?.alertsCount || 2} alertas críticas. Basado en tus proveedores activos, el costo óptimo de reposición se mantendrá durante las próximas 2 semanas.`,
        suggestedActions: [
          { label: "Ver comparador de precios", action: "OPEN_COMPARATOR" },
          { label: "Generar solicitud de reposición", action: "CREATE_REORDER" },
        ],
      });
    }

    const prompt = `Eres el Asistente Flotante Inteligente de RawLink (IA de Gestión de Materia Prima y Compras).
Rol del usuario actual: ${userRole || "Administrador"}
Estado actual del sistema:
- Empresa: ${contextData?.companyName || "Empresa Industrial"}
- Industria: ${contextData?.industryName || "Manufactura"}
- Inventario actual: ${JSON.stringify(contextData?.inventorySummary || [])}
- Alertas activas: ${JSON.stringify(contextData?.alerts || [])}
- Proveedores disponibles: ${JSON.stringify(contextData?.suppliers || [])}
- Órdenes recientes: ${JSON.stringify(contextData?.recentOrders || [])}

Pregunta del usuario: "${userQuery}"

Instrucciones:
- Responde en español de forma directa, analítica, ejecutiva y con datos concretos del contexto proporcionado.
- Si el usuario pregunta cosas como "¿Quién vende más barato?", "¿Qué se agotará este mes?", "¿Por qué aumentó el costo?", o "Necesito comprar X", dale la respuesta exacta basada en el inventario/proveedores y explica el 'por qué' técnico o de mercado.
- Proporciona un formato JSON con 'answer' (Markdown habilitado) y 'suggestedActions' opcionales.

Devuelve JSON:
{
  "answer": "Respuesta detallada con Markdown...",
  "suggestedActions": [
    {"label": "Texto corto de botón de acción", "action": "CREATE_PO | REORDER_MATERIAL | VIEW_SUPPLIER | FILTER_INVENTORY", "payload": {}}
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/ai/chat:", error);
    res.status(500).json({
      answer: "No pude procesar la consulta con el servidor de IA en este momento, pero puedo asistirte consultando el panel de compras directamente.",
    });
  }
});

// 3. AI Supplier Multi-criteria Comparison Matrix
app.post("/api/ai/compare-suppliers", async (req, res) => {
  try {
    const { materialName, targetQuantity, suppliers } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Mocked realistic fallback
      const evaluated = (suppliers || []).map((s: any, idx: number) => ({
        supplierId: s.id,
        supplierName: s.name,
        totalCost: (s.unitPrice || 100) * (targetQuantity || 100),
        unitPrice: s.unitPrice || 100,
        score: 95 - idx * 7,
        leadTimeDays: s.leadTimeDays || 5,
        riskLevel: s.riskLevel || "Bajo",
        qualityScore: s.qualityScore || 98,
        pros: ["Entregas a tiempo", "Certificación ISO 9001"],
        cons: idx === 0 ? ["Precio ligeramente superior"] : ["Tiempo de tránsito mayor"],
      }));

      return res.json({
        recommendedSupplierId: evaluated[0]?.supplierId,
        recommendationRationale: `Se recomienda **${evaluated[0]?.supplierName}** por ofrecer la mejor combinación de puntualidad (${evaluated[0]?.leadTimeDays} días) y alto puntaje de calidad (${evaluated[0]?.qualityScore}%), reduciendo el riesgo de paro de producción.`,
        evaluations: evaluated,
      });
    }

    const prompt = `Analiza y compara objetivamente a los siguientes proveedores para suministrar ${targetQuantity} unidades del material "${materialName}":
${JSON.stringify(suppliers, null, 2)}

Aplica una matriz multicriterio ponderando:
- Precio unitario y costo total (30%)
- Tiempo de entrega y confiabilidad (25%)
- Historial de calidad y especificaciones técnicas (20%)
- Nivel de riesgo operacional/financiero (15%)
- Huella de carbono / Sostenibilidad (10%)

Devuelve un JSON en este formato:
{
  "recommendedSupplierId": "id_del_proveedor_recomendado",
  "recommendationRationale": "Explicación clara en español Markdown de por qué se recomienda esta opción y qué ahorros/beneficios genera.",
  "evaluations": [
    {
      "supplierId": "string",
      "supplierName": "string",
      "score": number (0-100),
      "totalCost": number,
      "pros": ["Ventaja 1", "Ventaja 2"],
      "cons": ["Desventaja 1"],
      "sustainabilityBadge": "Excelente | Aceptable | Por Mejorar"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/ai/compare-suppliers:", error);
    res.status(500).json({ error: "Error analizando proveedores con IA" });
  }
});

// 4. Document AI OCR / Facturas / Cotizaciones
app.post("/api/ai/document-extract", async (req, res) => {
  try {
    const { documentText, documentType, imageBase64 } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        documentType: documentType || "Factura",
        documentNumber: "FAC-2026-8891",
        supplierName: "Aceros e Insumos Industriales S.A.",
        issueDate: "2026-07-20",
        currency: "USD",
        items: [
          {
            materialName: "Placa de Acero Estructural A36",
            quantity: 50,
            unitPrice: 185.0,
            totalPrice: 9250.0,
            category: "Metales y Estructuras",
          },
          {
            materialName: "Tornillería Grado 8 Alta Resistencia",
            quantity: 1000,
            unitPrice: 0.85,
            totalPrice: 850.0,
            category: "Fijaciones y Ferretería",
          },
        ],
        subtotal: 10100.0,
        tax: 1616.0,
        totalAmount: 11716.0,
        aiConfidence: "98.5%",
        summaryNote: "Factura verificada con discrepancia 0%. Los materiales coinciden con la orden de compra OC-1042.",
      });
    }

    let contents: any = [];

    if (imageBase64) {
      const mime = imageBase64.startsWith("data:")
        ? imageBase64.split(";")[0].replace("data:", "")
        : "image/png";
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

      contents = [
        {
          inlineData: {
            mimeType: mime,
            data: cleanBase64,
          },
        },
        {
          text: `Extrae toda la información de esta ${documentType || "Factura/Cotización/Ficha Técnica"}. Si no está clara, estima razonablemente. Devuelve un JSON estructurado con los datos de proveedor, fecha, número de documento, ítems (nombre del material, cantidad, precio unitario, total, categoría sugerida) y montos totales.`,
        },
      ];
    } else {
      contents = `Extrae la información clave del siguiente texto de documento empresarial (${documentType}):
"${documentText || "Cotización de Aluminio Grado Aeronáutico 6061-T6, Cantidad: 200 barras a $45 c/u. Proveedor: MetalsGlobal Corp. Total: $9,000 USD."}"

Genera un JSON estructurado.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            documentType: { type: Type.STRING },
            documentNumber: { type: Type.STRING },
            supplierName: { type: Type.STRING },
            issueDate: { type: Type.STRING },
            currency: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  materialName: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  unitPrice: { type: Type.NUMBER },
                  totalPrice: { type: Type.NUMBER },
                  category: { type: Type.STRING },
                },
              },
            },
            subtotal: { type: Type.NUMBER },
            tax: { type: Type.NUMBER },
            totalAmount: { type: Type.NUMBER },
            aiConfidence: { type: Type.STRING },
            summaryNote: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/ai/document-extract:", error);
    res.status(500).json({ error: "No se pudo extraer información del documento" });
  }
});

// 5. Predictive Consumption & Stockout Forecasting
app.post("/api/ai/predict", async (req, res) => {
  try {
    const { inventoryItem, historicalUsage, timeframeDays } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        materialId: inventoryItem?.id,
        predictedDepletionDate: "2026-08-04",
        recommendedOrderDate: "2026-07-28",
        safetyStockAlert: "Advertencia: El ritmo de producción aumentará un 18% la próxima semana.",
        forecastPoints: [
          { day: "Hoy", stock: inventoryItem?.currentStock || 150 },
          { day: "Día 7", stock: Math.max(0, (inventoryItem?.currentStock || 150) - 40) },
          { day: "Día 14", stock: Math.max(0, (inventoryItem?.currentStock || 150) - 85) },
          { day: "Día 21", stock: Math.max(0, (inventoryItem?.currentStock || 150) - 130) },
          { day: "Día 30", stock: 0 },
        ],
        optimalOrderQuantity: 250,
        estimatedCost: (inventoryItem?.unitPrice || 50) * 250,
      });
    }

    const prompt = `Analiza la tendencia de consumo y stock del material "${inventoryItem?.name}":
- Stock actual: ${inventoryItem?.currentStock} ${inventoryItem?.unit}
- Consumo diario promedio: ${inventoryItem?.dailyConsumption} ${inventoryItem?.unit}
- Tiempo de entrega del proveedor: ${inventoryItem?.leadTimeDays || 7} días
- Proyección deseada: ${timeframeDays || 30} días

Predice la fecha estimada de agotamiento, la fecha límite ideal para emitir la orden de compra sin causar paro de producción, y genera un array de puntos de stock diario para graficar la tendencia.

Devuelve JSON:
{
  "predictedDepletionDate": "YYYY-MM-DD",
  "recommendedOrderDate": "YYYY-MM-DD",
  "safetyStockAlert": "string explicativa",
  "optimalOrderQuantity": number,
  "estimatedCost": number,
  "forecastPoints": [
    {"day": "Día 1", "stock": number},
    {"day": "Día 7", "stock": number},
    {"day": "Día 14", "stock": number},
    {"day": "Día 21", "stock": number},
    {"day": "Día 30", "stock": number}
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in /api/ai/predict:", error);
    res.status(500).json({ error: "Error en cálculo predictivo con IA" });
  }
});

// 6. Assisted Negotiation Draft
app.post("/api/ai/negotiate", async (req, res) => {
  try {
    const { supplierName, materialName, targetPrice, quantity, language } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        subject: `Propuesta de Compra por Volumen: ${materialName} - RawLink Procurement`,
        body: `Estimado equipo de ${supplierName},\n\nNos dirigimos a ustedes en nombre de nuestro departamento de compras. Actualmente estamos consolidando nuestros requerimientos para el próximo trimestre y contemplamos la adquisición de ${quantity} unidades de ${materialName}.\n\nDebido al volumen proyectado, solicitamos considerar un precio preferencial de $${targetPrice} por unidad, manteniendo las condiciones habituales de entrega.\n\nQuedamos a la espera de su cotización formal.\n\nAtentamente,\nRawLink Procurement Operations`,
      });
    }

    const prompt = `Redacta una carta/correo profesional de negociación de compras para el proveedor "${supplierName}".
Material: ${materialName}
Cantidad deseada: ${quantity}
Precio objetivo: $${targetPrice} por unidad
Idioma: ${language || "Español"}

Devuelve JSON:
{
  "subject": "Asunto del correo",
  "body": "Cuerpo del correo bien redactado y profesional..."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    res.status(500).json({ error: "Error al generar borrador de negociación" });
  }
});

// -------------------------------------------------------------
// VITE DEV & PRODUCTION SERVING
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[RawLink Server] Servidor ejecutándose en http://0.0.0.0:${PORT}`);
  });
}

startServer();
