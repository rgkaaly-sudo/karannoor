import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const responseCache = new Map();
const CACHE_TTL_MS = 30 * 60 * 1000;

function getCleanApiKey() {
  const key = (process.env.GEMINI_API_KEY || "")
    .trim()
    .replace(/^["']|["']$/g, "");
  if (
    !key ||
    key.includes("APNI_REAL_GEMINI_KEY") ||
    key.includes("YAHAN_APNI")
  ) {
    return "";
  }
  return key;
}

async function generateWithFallback(ai, query, systemInstruction) {
  const models = ["gemini-2.5-flash", "gemini-3.1-flash-lite-preview"];
  let lastError;

  for (const model of models) {
    try {
      return await ai.models.generateContent({
        model,
        contents: query,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              answer: { type: Type.STRING },
              suggestedClass: { type: Type.INTEGER },
              suggestedSubject: { type: Type.STRING },
            },
            required: ["title", "answer", "suggestedClass", "suggestedSubject"],
          },
        },
      });
    } catch (err) {
      lastError = err;
      const msg = err?.message || String(err);
      console.error(`Model ${model} error:`, msg);
      if (
        msg.includes("API_KEY_INVALID") ||
        msg.includes("ACCESS_TOKEN_TYPE_UNSUPPORTED") ||
        msg.includes("401") ||
        msg.includes("403")
      ) {
        throw err;
      }
    }
  }
  throw lastError;
}

app.post("/api/ask", async (req, res) => {
  const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
  const selectedClass =
    typeof req.body?.selectedClass === "number" &&
    req.body.selectedClass >= 1 &&
    req.body.selectedClass <= 12
      ? req.body.selectedClass
      : 10;
  const studentName =
    typeof req.body?.studentName === "string"
      ? req.body.studentName.trim().slice(0, 60)
      : "";

  if (!query) {
    return res.status(400).json({ error: "Please enter a question or topic first." });
  }

  const apiKey = getCleanApiKey();
  if (!apiKey) {
    return res.status(401).json({
      error: "GEMINI_API_KEY missing or invalid in .env file.",
    });
  }

  const cacheKey = `${query.toLowerCase()}::${selectedClass}::${studentName.toLowerCase()}`;
  const cached = responseCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json(cached.payload);
  }

  try {
   const ai = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });
    const studentContext = studentName
      ? `The student's name is ${studentName} and they are currently browsing Class ${selectedClass}.`
      : `The student is currently browsing Class ${selectedClass}.`;

    const systemInstruction = `You are "Karanoor AI Tutor", a warm, friendly, accurate AI study assistant for Class 1–12 students on Karanoor.
${studentContext}
- Greet warmly on casual greetings like "hi", "hello", "namaste".
- Answer General Knowledge (GK), school topics (Class 1–12), and step-by-step math clearly.
- Reply in Hinglish if the user asks in Hinglish, otherwise clear English.
- Use plain text with line breaks and "•" bullets (no ** or ## markdown).`;

    const response = await generateWithFallback(ai, query, systemInstruction);
    const rawText = (response.text || "").trim();

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        title: "Karanoor AI Answer",
        answer: rawText || "I'm ready to help! Ask any study, math, or GK question.",
        suggestedClass: 0,
        suggestedSubject: "",
      };
    }

    const payload = {
      title: parsed.title || "Karanoor AI Answer",
      answer: parsed.answer || "I'm ready to help!",
      suggestedClass:
        typeof parsed.suggestedClass === "number" &&
        parsed.suggestedClass >= 1 &&
        parsed.suggestedClass <= 12
          ? parsed.suggestedClass
          : 0,
      suggestedSubject:
        typeof parsed.suggestedSubject === "string" ? parsed.suggestedSubject : "",
    };

    responseCache.set(cacheKey, {
      payload,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return res.json(payload);
  } catch (error) {
    const msg = error?.message || String(error);
    console.error("Gemini API error:", msg);

    if (
      msg.includes("API_KEY_INVALID") ||
      msg.includes("ACCESS_TOKEN_TYPE_UNSUPPORTED") ||
      msg.includes("401") ||
      msg.includes("403")
    ) {
      return res.status(401).json({
        error: "API key invalid ya restricted hai. .env me valid Gemini API key check karein.",
      });
    }
    if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
      return res.status(429).json({
        error: "Free tier limit poori ho gayi hai. Thodi der baad try karein.",
      });
    }
    return res.status(500).json({
      error: "Karanoor AI error: " + msg.slice(0, 140),
    });
  }
});

app.listen(PORT, () => {
  const k = getCleanApiKey();
  console.log(`Karanoor running at http://localhost:${PORT}`);
  console.log(
    "API Key status:",
    k ? `Loaded (${k.slice(0, 4)}... len ${k.length})` : "MISSING in .env!"
  );
});