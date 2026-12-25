import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { AGENT_SYSTEM_PROMPT, AGENT_TOOLS } from "./src/lib/agent/schema.ts";

dotenv.config({ path: ".env.local" });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SCHEMAS: Record<string, unknown> = {
  asset: {
    name: "string",
    brand: "string",
    model: "string",
    series: "string",
    location: "string",
    status: "operational | maintenance | out_of_service",
    equipmentType: "Biomédico | Electrónica | Industrial",
  },
  maintenance: {
    equipmentId: "string",
    type: "preventive | corrective | calibration",
    scheduledDate: "ISO Date String",
    status: "pending | completed | overdue | cancelled",
  },
  training: {
    title: "string",
    trainer: "string",
    date: "ISO Date String",
    attendees: "string[]",
  },
};

function geminiEnabled() {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY");
}

function toGeminiTools() {
  return [
    {
      functionDeclarations: AGENT_TOOLS.map((tool) => ({
        name: tool.name,
        description: tool.description,
        parameters: {
          type: Type.OBJECT,
          properties: tool.parameters.properties,
          required: tool.parameters.required,
        },
      })),
    },
  ];
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "SIGEB", gemini: geminiEnabled() });
  });

  app.get("/api/agent/status", (_req, res) => {
    res.json({ gemini: geminiEnabled(), tools: AGENT_TOOLS.map((tool) => tool.name) });
  });

  app.get("/api/v1/capabilities", (_req, res) => {
    res.json({
      name: "SIGEB Agent API",
      chat: "/api/agent/chat",
      tools: AGENT_TOOLS,
      schemas: Object.keys(SCHEMAS),
    });
  });

  app.post("/api/agent/chat", async (req, res) => {
    if (!geminiEnabled()) {
      return res.json({ mode: "unavailable" });
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const history = Array.isArray(req.body.history) ? req.body.history : [];
      const incomingMessages = Array.isArray(req.body.messages) ? req.body.messages : [];
      const toolResults = Array.isArray(req.body.toolResults) ? req.body.toolResults : [];

      const contents = history.length
        ? [...history]
        : incomingMessages.map((message: { role: string; content: string }) => ({
            role: message.role === "assistant" ? "model" : "user",
            parts: [{ text: message.content }],
          }));

      if (toolResults.length) {
        contents.push({
          role: "user",
          parts: toolResults.map((item: { name: string; result: unknown }) => ({
            functionResponse: {
              name: item.name,
              response: item.result,
            },
          })),
        });
      }

      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: AGENT_SYSTEM_PROMPT,
          tools: toGeminiTools(),
        },
      });

      const functionCalls = response.functionCalls || [];
      const nextHistory = [
        ...contents,
        {
          role: "model",
          parts: response.candidates?.[0]?.content?.parts || [{ text: response.text || "" }],
        },
      ];

      if (functionCalls.length) {
        return res.json({
          mode: "gemini",
          history: nextHistory,
          toolCalls: functionCalls.map((call) => ({
            id: call.id,
            name: call.name,
            args: call.args || {},
          })),
        });
      }

      return res.json({
        mode: "gemini",
        history: nextHistory,
        text: response.text || "Listo.",
      });
    } catch (error) {
      console.error("[SIGEB agent]", error);
      return res.json({
        mode: "unavailable",
        error: error instanceof Error ? error.message : "Gemini no disponible",
      });
    }
  });

  app.post("/api/v1/ingest", async (req, res) => {
    const { type, data } = req.body;
    if (!type || !data) {
      return res.status(400).json({ error: "Falta type o data en el payload" });
    }
    if (!SCHEMAS[type] && type !== "record") {
      return res.status(400).json({ error: "Tipo no soportado", supported: [...Object.keys(SCHEMAS), "record"] });
    }
    res.json({
      status: "accepted",
      message: "Usa el asistente de la aplicación o /api/agent/chat para operar con datos reales de la sesión.",
      type,
      received_items: Array.isArray(data) ? data.length : 1,
      schema: SCHEMAS[type] || SCHEMAS.asset,
    });
  });

  app.get("/api/v1/schema/:functionality", (req, res) => {
    const schema = SCHEMAS[req.params.functionality];
    res.json(schema || { error: "Schema not found" });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SIGEB Server running on http://localhost:${PORT}`);
    console.log(`Asistente: http://localhost:${PORT}/api/agent/status`);
  });
}

startServer();
