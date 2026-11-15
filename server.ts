import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada en las variables de entorno del servidor.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/polish-copy", async (req, res) => {
    try {
      const {
        name,
        rawName,
        email,
        address,
        city,
        category,
        specialtyTagline,
        offeringsCount = 5,
      } = req.body ?? {};

      if (!name && !rawName) {
        return res.status(400).json({ error: "Se requiere el nombre del negocio para generar el copy." });
      }

      const ai = getGeminiClient();

      const prompt = `Eres un director creativo gastronómico en Venezuela. Tienes información limitada de un negocio proveniente de una hoja de cálculo y debes redactar el copy completo de su microsite comercial en español venezolano elegante, persuasivo y realista.

Datos del negocio:
- Nombre comercial actual: ${name || rawName}
- Razón social original: ${rawName || name}
- Correo de contacto (puede contener pistas de marca): ${email || "No disponible"}
- Dirección: ${address || "Zona comercial"}
- Ciudad / Estado: ${city || "Venezuela"}
- Categoría estimada: ${category || "Gastronomía"}
- Especialidad actual: ${specialtyTagline || "Especialidades de la casa"}

Instrucciones:
1. Mantén el nombre comercial claro y atractivo (sin siglas legales como C.A., S.A., etc. a menos que sea parte esencial).
2. Redacta una categoría gastronómica precisa, un tagline corto de especialidad, un titular principal (heroHeadline) de alto impacto mencionando la ciudad o zona cuando aplique, y un subtítulo descriptivo (heroSubtitle) apetitoso.
3. Incluye exactamente 4 características diferenciales cortas (features).
4. Propón ${Math.min(Math.max(Number(offeringsCount) || 5, 3), 5)} platos/productos realistas y coherentes con el nombre y pistas del negocio (distribuidos entre categorías "cocina", "postres" y "bebidas") con precios razonables en USD (entre 2.0 y 28.0).
5. Redacta 2 reseñas breves y naturales de clientes locales de esa ciudad.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "Responde únicamente con JSON válido siguiendo el esquema solicitado. Usa español natural y tono gastronómico profesional sin emojis excesivos ni clichés.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              category: { type: Type.STRING },
              specialtyTagline: { type: Type.STRING },
              heroHeadline: { type: Type.STRING },
              heroSubtitle: { type: Type.STRING },
              features: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              offerings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    price: { type: Type.NUMBER },
                    category: { type: Type.STRING },
                  },
                  required: ["name", "description", "price", "category"],
                },
              },
              reviews: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    author: { type: Type.STRING },
                    text: { type: Type.STRING },
                    relativeTime: { type: Type.STRING },
                  },
                  required: ["author", "text", "relativeTime"],
                },
              },
            },
            required: [
              "name",
              "category",
              "specialtyTagline",
              "heroHeadline",
              "heroSubtitle",
              "features",
              "offerings",
              "reviews",
            ],
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);

      return res.json({ copy: parsed });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Error inesperado al generar el copy con IA.";
      console.error("Error in /api/polish-copy:", error);
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
