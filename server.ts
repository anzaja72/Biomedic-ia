import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Derive __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for JSON payloads
  app.use(express.json({ limit: '10mb' }));

  // --- API ENDPOINTS FOR IA AGENT ---

  /**
   * Endpoint para recibir datos masivos desde un agente de IA
   * Ejemplo de payload: { "type": "asset", "data": { ... } }
   */
  app.post("/api/v1/ingest", async (req, res) => {
    const { type, data } = req.body;
    
    if (!type || !data) {
      return res.status(400).json({ error: "Missing type or data in payload" });
    }

    console.log(`[AI Agent] Received ingestion request for: ${type}`);
    
    // Aquí el agente puede implementar lógica de validación o inserción directa
    // Por seguridad en este entorno, retornamos el esquema esperado
    res.json({ 
      status: "received", 
      message: `Data for ${type} processed conceptually.`,
      received_items: Array.isArray(data) ? data.length : 1
    });
  });

  app.get("/api/v1/schema/:functionality", (req, res) => {
    const { functionality } = req.params;
    const schemas: any = {
      asset: {
        name: "string",
        brand: "string",
        model: "string",
        series: "string",
        location: "string",
        status: "operational | maintenance | out_of_service",
        equipmentType: "Biomédico | Electrónica | Industrial"
      },
      maintenance: {
        equipmentId: "string (Firebase ID)",
        type: "preventive | corrective | calibration",
        scheduledDate: "ISO Date String",
        status: "pending | completed"
      }
    };

    res.json(schemas[functionality] || { error: "Schema not found" });
  });

  // --- VITE MIDDLEWARE ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SIGEB Server running on http://localhost:${PORT}`);
    console.log(`AI Agent API Documentation: http://localhost:${PORT}/api/v1/schema/asset`);
  });
}

startServer();
