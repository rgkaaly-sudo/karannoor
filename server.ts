import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim().replace(/^["']|["']$/g, "");
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface CachedAnswer {
  title: string;
  answer: string;
  suggestedClass: number;
  suggestedSubject: string;
  expiresAt: number;
}

const responseCache = new Map<string, CachedAnswer>();
const CACHE_TTL_MS = 30 * 60 * 1000;

function isRealtimeQuery(query: string): boolean {
  return /\b(cricket|ipl|wpl|bbl|psl|t20|odi|test match|score|live|match|today|aaj|kal|news|weather|mausam|price|rate|gold|petrol|latest|current|recent|winner|won|world cup|champion|football|fifa|kabaddi|election|result|2025|2026)\b/i.test(
    query
  );
}

interface ChatTurn {
  role: "user" | "model";
  parts: [{ text: string }];
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: string | ChatTurn[],
  systemInstruction: string,
  useSearch: boolean
) {
  const modelsToTry = ["gemini-3.1-flash-lite", "gemini-4-hydrogen"];
  let lastError: unknown;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: "Short, clear heading for the answer card.",
                },
                answer: {
                  type: Type.STRING,
                  description:
                    "Friendly, accurate plain-text answer with clean line breaks and • bullets. No markdown ** or ##.",
                },
                suggestedClass: {
                  type: Type.INTEGER,
                  description:
                    "Relevant class 1-12 if this is a school syllabus topic, or 0 if not specific to a class.",
                },
                suggestedSubject: {
                  type: Type.STRING,
                  description:
                    "Relevant subject name matching the suggestedClass, or empty string if not applicable.",
                },
              },
              required: [
                "title",
                "answer",
                "suggestedClass",
                "suggestedSubject",
              ],
            },
          },
        });
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isAuth =
          msg.includes("401") ||
          msg.includes("UNAUTHENTICATED") ||
          msg.includes("API_KEY") ||
          msg.includes("API key not valid") ||
          msg.includes("ACCESS_TOKEN_TYPE_UNSUPPORTED") ||
          msg.includes("PERMISSION_DENIED") ||
          msg.includes("403");
        if (isAuth) {
          throw err;
        }

        const isDailyQuota =
          msg.includes("PerDay") || msg.includes("GenerateRequestsPerDay");
        const isRateLimit =
          msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED");

        if (
          useSearch &&
          (isRateLimit ||
            msg.includes("response_mime_type") ||
            msg.includes("responseMimeType") ||
            msg.includes("Tool use with"))
        ) {
          try {
            return await ai.models.generateContent({
              model,
              contents,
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
                  required: [
                    "title",
                    "answer",
                    "suggestedClass",
                    "suggestedSubject",
                  ],
                },
              },
            });
          } catch (noSearchErr) {
            lastError = noSearchErr;
            break;
          }
        }

        if (isDailyQuota || isRateLimit) {
          // Move immediately to fallback model rather than retrying same exhausted model
          break;
        }

        const isTransient =
          msg.includes("503") ||
          msg.includes("UNAVAILABLE") ||
          msg.includes("fetch failed");

        if (!isTransient || attempt === 2) {
          throw err;
        }
        await sleep(600 * attempt);
      }
    }
  }

  throw lastError;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/ask", async (req, res) => {
    const rawQuery =
      typeof req.body?.query === "string" ? req.body.query.trim() : "";
    const studentClass =
      typeof req.body?.selectedClass === "number" &&
      req.body.selectedClass >= 1 &&
      req.body.selectedClass <= 16
        ? req.body.selectedClass
        : 10;
    const studentName =
      typeof req.body?.studentName === "string"
        ? req.body.studentName.trim().slice(0, 60)
        : "";
    const collegeCourse =
      typeof req.body?.collegeCourse === "string"
        ? req.body.collegeCourse.trim().slice(0, 80)
        : "";
    const classDetail =
      typeof req.body?.classDetail === "string"
        ? req.body.classDetail.trim().slice(0, 80)
        : "";

    if (!rawQuery) {
      res
        .status(400)
        .json({ error: "Please enter a question or topic first." });
      return;
    }

    if (rawQuery.length > 500) {
      res.status(400).json({
        error: "Question is too long. Please keep it under 500 characters.",
      });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history)
      ? req.body.history
      : [];
    const safeHistory: ChatTurn[] = rawHistory
      .filter(
        (item: unknown): item is { role: "user" | "model"; text: string } =>
          typeof item === "object" &&
          item !== null &&
          ((item as { role?: unknown }).role === "user" ||
            (item as { role?: unknown }).role === "model") &&
          typeof (item as { text?: unknown }).text === "string" &&
          (item as { text: string }).text.trim().length > 0
      )
      .slice(-8)
      .map((item: { role: "user" | "model"; text: string }) => ({
        role: item.role,
        parts: [{ text: item.text.trim().slice(0, 1200) }],
      }));

    const skipCache = safeHistory.length > 0 || isRealtimeQuery(rawQuery);
    const cacheKey = `${rawQuery.toLowerCase()}::${studentClass}::${collegeCourse.toLowerCase()}::${classDetail.toLowerCase()}::${studentName.toLowerCase()}`;
    if (!skipCache) {
      const cached = responseCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        res.json({
          title: cached.title,
          answer: cached.answer,
          suggestedClass: cached.suggestedClass,
          suggestedSubject: cached.suggestedSubject,
        });
        return;
      }
    }

    try {
      const ai = getGeminiClient();

      const baseLevelText =
        studentClass === 13
          ? "College (B.Tech / Engineering)"
          : studentClass === 14
          ? "College (B.Sc)"
          : studentClass === 15
          ? "College (B.Com / BBA)"
          : studentClass === 16
          ? "College (B.A. / Competitive Exams)"
          : `Class ${studentClass}`;

      const collegeDesc = collegeCourse
        ? classDetail
          ? `College (${collegeCourse} - ${classDetail})`
          : `College (${collegeCourse})`
        : classDetail
        ? `${baseLevelText} (${classDetail})`
        : baseLevelText;

      const levelText =
        studentClass >= 13
          ? collegeDesc
          : classDetail
          ? `Class ${studentClass} (${classDetail})`
          : baseLevelText;

      const studentContext = studentName
        ? `The user's name is ${studentName} and they are currently studying in ${levelText}.`
        : `The user is currently studying in ${levelText}.`;

      const systemInstruction = `You are "Karanoor AI", a warm, intelligent, conversational AI assistant (just like ChatGPT/Gemini) built into Karanoor.
${studentContext}

You MUST handle ALL types of requests naturally, thoroughly, and conversationally — NEVER refuse non-school topics:
1. Natural Conversation & Follow-ups:
   - Remember previous messages in the conversation! If the user asks follow-ups like "aur detail me batao", "uska score kya hai", "hindi me likho", "explain simply", "next question", answer directly using the chat context.
   - Reply warmly to greetings ("hi", "hello", "namaste", "kaise ho", "thanks").
2. Cricket, Sports, Live Scores, News, Movies, Coding, Essays & Everything Else:
   - Answer cricket (matches, players, IPL, World Cup, records), all sports, technology, coding, essays, letters, translations, daily life advice, recipes, and general knowledge naturally and helpfully.
   - Use Google Search whenever real-time or latest facts are needed.
3. Class 1–12 & College Subjects (B.Tech, B.Sc, B.Com, B.A.) & Math:
   - Explain clearly with definitions, formulas, code/examples, and step-by-step solutions.
   - ONLY when the query clearly relates to a school class (1–12) or college level (13=B.Tech, 14=B.Sc, 15=B.Com/BBA, 16=B.A./Exams), set suggestedClass (1 to 16) and suggestedSubject (1–5: "English", "Mathematics", "Science / EVS", "Hindi", "GK"; 6–10: "Mathematics", "Science", "Social Science", "English", "Computer"; 11–12: "Physics", "Chemistry", "Mathematics", "Biology", "Commerce", "English"; 13: "Data Structures & Algorithms", "Engineering Mathematics", "DBMS & SQL", "Operating Systems", "Web Development"; 14: "Physics (Honors)", "Chemistry", "Calculus & Linear Algebra", "Biotechnology", "Computer Science"; 15: "Financial Accounting", "Macroeconomics", "Business Law", "Corporate Finance", "Marketing Management"; 16: "Indian Polity & Constitution", "Modern History", "Economics & Current Affairs", "Quantitative Aptitude", "Logical Reasoning"). Otherwise set suggestedClass to 0 and suggestedSubject to "".
4. Language Matching:
   - Match the user's language! If they write in Hinglish or Hindi, reply naturally in friendly Hinglish/Hindi. Otherwise reply in clear English.

Formatting rules:
- Use clean plain text in "answer" (NO markdown asterisks like **bold** or # headings). Use clean paragraphs, line breaks, and "•" bullets.
- Give complete, genuinely helpful answers (short when a quick answer is best, detailed when they ask for essays, explanations, lists, or follow-ups).`;

      const contents: string | ChatTurn[] =
        safeHistory.length > 0
          ? [...safeHistory, { role: "user", parts: [{ text: rawQuery }] }]
          : rawQuery;

      const response = await generateWithRetry(ai, contents, systemInstruction, isRealtimeQuery(rawQuery));

      const rawText = (response.text ?? "").trim();
      let parsed: {
        title?: string;
        answer?: string;
        suggestedClass?: number;
        suggestedSubject?: string;
      };

      try {
        parsed = JSON.parse(rawText);
      } catch {
        const cleanPlain = rawText
          .replace(/\*\*(.*?)\*\*/g, "$1")
          .replace(/^#+\s*/gm, "");
        parsed = {
          title: rawQuery.length <= 45 ? rawQuery : "Karanoor AI Answer",
          answer:
            cleanPlain ||
            "I'm here to help! Ask about studies, cricket, news, GK, or anything else.",
          suggestedClass: 0,
          suggestedSubject: "",
        };
      }

      const payload = {
        title: parsed.title || "Karanoor AI Answer",
        answer:
          (parsed.answer || "I'm ready to help! Ask me anything.")
            .replace(/\*\*(.*?)\*\*/g, "$1"),
        suggestedClass:
          typeof parsed.suggestedClass === "number" &&
          parsed.suggestedClass >= 1 &&
          parsed.suggestedClass <= 16
            ? parsed.suggestedClass
            : 0,
        suggestedSubject:
          typeof parsed.suggestedSubject === "string"
            ? parsed.suggestedSubject
            : "",
      };

      if (!skipCache) {
        responseCache.set(cacheKey, {
          ...payload,
          expiresAt: Date.now() + CACHE_TTL_MS,
        });
      }

      res.json(payload);
    } catch (error) {
      console.error("Gemini API error:", error);
      const message =
        error instanceof Error ? error.message : "Unable to reach Karanoor AI right now.";
      const isAuthError =
        message.includes("401") ||
        message.includes("UNAUTHENTICATED") ||
        message.includes("API_KEY") ||
        message.includes("API key not valid") ||
        message.includes("ACCESS_TOKEN_TYPE_UNSUPPORTED") ||
        message.includes("PERMISSION_DENIED") ||
        message.includes("403");
      const isRateLimit =
        message.includes("429") || message.includes("RESOURCE_EXHAUSTED");

      if (isAuthError) {
        res.status(401).json({
          error:
            "AI service key is missing, restricted, or invalid. Please check your key in the Settings > Secrets panel.",
        });
        return;
      }

      if (isRateLimit) {
        res.status(429).json({
          error:
            "Free-tier AI quota limit reached. Please wait a bit or select a billing-enabled API key in the Settings > Secrets panel.",
        });
        return;
      }

      res.status(500).json({
        error: "Karanoor AI is temporarily busy. Please try again in a moment.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build files not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Karanoor server running on http://0.0.0.0:${PORT}`);
  });
}

createServer();
