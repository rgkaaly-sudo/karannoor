import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
    .replace(/^GEMINI_API_KEY\s*=\s*/i, "")
    .replace(/^["']|["']$/g, "")
    .trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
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

function getGroqApiKey(): string {
  return (process.env.GROQ_API_KEY || "")
    .trim()
    .replace(/^GROQ_API_KEY\s*=\s*/i, "")
    .replace(/^["']|["']$/g, "")
    .trim();
}

async function askGroqFallback(
  query: string,
  history: ChatTurn[],
  systemInstruction: string
): Promise<string> {
  const groqKey = getGroqApiKey();
  if (!groqKey) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  const messages = [
    { role: "system", content: systemInstruction },
    ...history.map((turn) => ({
      role: turn.role === "model" ? "assistant" : "user",
      content: turn.parts[0]?.text || "",
    })),
    { role: "user", content: query },
  ];

  const models = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];
  let lastErr: unknown;

  for (const model of models) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.5,
        max_tokens: 1400,
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (text) return text;
    }

    const errText = await res.text().catch(() => "");
    lastErr = new Error(`Groq API error (${res.status}): ${errText.slice(0, 220)}`);
    if (res.status === 401 || res.status === 403) {
      throw lastErr;
    }
  }

  throw lastErr || new Error("Groq AI request failed.");
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface AiSource {
  title: string;
  uri: string;
}

interface CachedAnswer {
  title: string;
  answer: string;
  suggestedClass: number;
  suggestedSubject: string;
  sources: AiSource[];
  expiresAt: number;
}

const responseCache = new Map<string, CachedAnswer>();
const CACHE_TTL_MS = 30 * 60 * 1000;

function isSimpleGreeting(query: string): boolean {
  return /^(hi+|hello+|hey+|namaste|hlo+|good\s*(morning|afternoon|evening|night)|thanks|thank\s*you|shukriya|dhanyawad|bye|ok|okay)[!.\s]*$/i.test(
    query.trim()
  );
}

function isTimeOnlyQuery(query: string): boolean {
  const q = query.trim().toLowerCase();
  const asksTimeOrDate =
    /\b(time|clock|baje|samay|waqt|date|tarikh|tareekh|today'?s?\s*date|day\s*today|aaj\s*kya\s*din|aaj\s*ka\s*din)\b/i.test(
      q
    );
  const asksOtherLiveInfo =
    /\b(news|khabar|match|score|ipl|weather|mausam|president|prisedant|pm|cm|accident|aksidant|price|rate|gold|petrol)\b/i.test(
      q
    );
  return asksTimeOrDate && !asksOtherLiveInfo;
}

function needsWebSearch(query: string): boolean {
  if (isSimpleGreeting(query) || isTimeOnlyQuery(query)) {
    return false;
  }
  return /\b(news|khabar|taja|taaza|latest|current|crint|recent|today|aaj|kal|parso|abhi|live|score|cricket|ipl|wpl|bbl|psl|t20|odi|test|match|world\s*cup|winner|won|champion|football|fifa|kabaddi|weather|mausam|rain|temperature|price|rate|gold|silver|petrol|diesel|stock|share|election|result|president|prisedant|rashtrapati|prime\s*minister|pradhan\s*mantri|chief\s*minister|mukhyamantri|pm|cm|governor|ceo|minister|accident|aksidant|incident|hadse|hadsa|death|died|married|arrest|viral|update|search|serch|who\s+is|kaun\s+hai|kon\s+hai|kya\s+hua|hua\s+tha|2025|2026|2027)\b/i.test(
    query
  );
}

function formatRealtimeContext(clientTimeZone: string): string {
  const now = new Date();
  const istFormatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(now);

  let localLine = "";
  if (clientTimeZone && clientTimeZone !== "Asia/Kolkata") {
    try {
      const localFormatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: clientTimeZone,
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(now);
      localLine = ` | User local time (${clientTimeZone}): ${localFormatted}`;
    } catch {
      localLine = "";
    }
  }

  return `India Standard Time (IST / Asia/Kolkata): ${istFormatted}${localLine}`;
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
): Promise<{ response: Awaited<ReturnType<GoogleGenAI["models"]["generateContent"]>>; usedLiveSearch: boolean }> {
  const modelsToTry = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"];
  let lastError: unknown;
  let sawRateLimitWithSearch = false;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
          },
        });
        return { response, usedLiveSearch: useSearch };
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

        if (isDailyQuota) {
          if (useSearch) sawRateLimitWithSearch = true;
          break;
        }

        if (isRateLimit) {
          if (useSearch) sawRateLimitWithSearch = true;
          if (attempt === 1) {
            await sleep(700);
            continue;
          }
          break;
        }

        const isTransient =
          msg.includes("503") ||
          msg.includes("UNAVAILABLE") ||
          msg.includes("fetch failed");

        if (!isTransient || attempt === 2) {
          if (model !== modelsToTry[modelsToTry.length - 1]) {
            break;
          }
          throw err;
        }
        await sleep(600 * attempt);
      }
    }
  }

  // If Google Search grounding itself exhausted free-tier quota, retry standard Gemini generation
  if (useSearch && sawRateLimitWithSearch) {
    for (const model of ["gemini-3.5-flash-lite", "gemini-4-hydrogen"]) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: { systemInstruction },
        });
        return { response, usedLiveSearch: false };
      } catch (fallbackErr) {
        lastError = fallbackErr;
      }
    }
  }

  throw lastError;
}

function cleanPlainText(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/^#+\s*/gm, "")
    .trim();
}

function parseStructuredAnswer(
  rawText: string,
  fallbackQuery: string
): {
  title: string;
  answer: string;
  suggestedClass: number;
  suggestedSubject: string;
} {
  const defaultTitle =
    fallbackQuery.length <= 45 ? fallbackQuery : "Karanoor AI Answer";

  // Try JSON first in case model returned JSON
  if (rawText.startsWith("{")) {
    try {
      const jsonParsed = JSON.parse(rawText);
      if (jsonParsed && typeof jsonParsed.answer === "string") {
        const cls = Number(jsonParsed.suggestedClass || 0);
        return {
          title:
            typeof jsonParsed.title === "string" && jsonParsed.title.trim()
              ? jsonParsed.title.trim()
              : defaultTitle,
          answer: cleanPlainText(jsonParsed.answer),
          suggestedClass: cls >= 1 && cls <= 16 ? cls : 0,
          suggestedSubject:
            typeof jsonParsed.suggestedSubject === "string"
              ? jsonParsed.suggestedSubject.trim()
              : "",
        };
      }
    } catch {
      // Fall through to structured line parsing
    }
  }

  const titleMatch = rawText.match(/^TITLE:\s*(.+)$/im);
  const classMatch = rawText.match(/^CLASS:\s*(\d+)/im);
  const subjectMatch = rawText.match(/^SUBJECT:\s*(.*)$/im);
  const answerMatch = rawText.match(/ANSWER:\s*([\s\S]*)$/i);

  const parsedClass = classMatch ? Number(classMatch[1]) : 0;
  const safeClass = parsedClass >= 1 && parsedClass <= 16 ? parsedClass : 0;
  const rawSubject = subjectMatch ? subjectMatch[1].trim() : "";
  const safeSubject =
    safeClass > 0 && !/^(none|n\/a|null|-)$/i.test(rawSubject)
      ? rawSubject
      : "";

  let answerBody = answerMatch ? answerMatch[1].trim() : rawText;
  if (!answerMatch) {
    answerBody = answerBody
      .replace(/^TITLE:.*$/gim, "")
      .replace(/^CLASS:.*$/gim, "")
      .replace(/^SUBJECT:.*$/gim, "")
      .trim();
  }

  return {
    title: titleMatch?.[1]?.trim() || defaultTitle,
    answer:
      cleanPlainText(answerBody) ||
      "I'm here to help! Ask about studies, news, GK, time, or anything else.",
    suggestedClass: safeClass,
    suggestedSubject: safeSubject,
  };
}

function extractGroundingSources(response: unknown): AiSource[] {
  const resObj = response as {
    candidates?: Array<{
      groundingMetadata?: {
        groundingChunks?: Array<{
          web?: { uri?: string; title?: string };
        }>;
      };
    }>;
  };
  const chunks = resObj?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];

  const seen = new Set<string>();
  const sources: AiSource[] = [];

  for (const chunk of chunks) {
    const uri = chunk?.web?.uri?.trim();
    if (!uri || seen.has(uri)) continue;
    seen.add(uri);
    const title = (chunk?.web?.title || "").trim() || uri;
    sources.push({ title, uri });
    if (sources.length >= 4) break;
  }

  return sources;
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
    const clientTimeZone =
      typeof req.body?.clientTimeZone === "string"
        ? req.body.clientTimeZone.trim().slice(0, 60)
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

    const useSearch = needsWebSearch(rawQuery);
    const skipCache =
      safeHistory.length > 0 || useSearch || isTimeOnlyQuery(rawQuery);
    const cacheKey = `${rawQuery.toLowerCase()}::${studentClass}::${collegeCourse.toLowerCase()}::${classDetail.toLowerCase()}::${studentName.toLowerCase()}`;
    if (!skipCache) {
      const cached = responseCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        res.json({
          title: cached.title,
          answer: cached.answer,
          suggestedClass: cached.suggestedClass,
          suggestedSubject: cached.suggestedSubject,
          sources: cached.sources,
        });
        return;
      }
    }

    try {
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

      const realtimeClock = formatRealtimeContext(clientTimeZone);

      const systemInstruction = `You are "Karanoor AI", a warm, intelligent, conversational AI assistant (just like ChatGPT/Gemini) built into Karanoor.
${studentContext}
Current Real-Time Clock: ${realtimeClock}

CRITICAL RULES FOR REAL-TIME ACCURACY & WEB SEARCH:
1. Date & Time Accuracy:
   - Whenever the user asks for the current time, date, day, "abhi kya time hua", "aaj kya date hai", "kal kya tha", or anything time-sensitive, ALWAYS use the exact Current Real-Time Clock above (defaulting to India Standard Time / IST unless they ask for another city/country). Never guess a different date or time.
2. Live News, Current Leaders & Recent Events (Google Search):
   - You have the Google Search tool enabled. For ANY question about current officeholders (e.g., current President, Prime Minister, Chief Minister, Governor, CEO), recent news, yesterday's/today's incidents, accidents, sports/cricket scores, prices, or current affairs, ALWAYS search the web using properly spelled English and/or Hindi search terms (even if the user wrote phonetic or misspelled Hinglish like "aksidant" = accident, "crint prisedant" = current president, "serch" = search).
   - Base your answer on the live search results and the Current Real-Time Clock above—never rely on outdated memory for current facts.
   - If the user asks about a supposed recent news event or accident and live Google Search finds no verified report confirming it, tell the user clearly and honestly after searching that no verified recent news report was found (do not invent fake news).
3. Natural Conversation & All Topics:
   - Remember previous messages in the conversation for follow-ups ("aur detail me batao", "hindi me likho", "uska score kya hai").
   - Answer studies (Class 1-12 & College), coding, math, essays, GK, sports, news, and daily questions helpfully.
   - Match the user's language (friendly Hinglish/Hindi if they write in Hinglish/Hindi; clear English otherwise).

OUTPUT FORMAT (follow this exact plain-text structure, NO markdown **bold** or ## headings):
TITLE: <short 2-6 word title>
CLASS: <1 to 16 ONLY if clearly a school/college syllabus topic (13=B.Tech, 14=B.Sc, 15=B.Com/BBA, 16=B.A./Exams), otherwise 0>
SUBJECT: <matching subject name if CLASS > 0, otherwise empty>
ANSWER:
<your complete, accurate plain-text answer with clean paragraphs and • bullets>

Subject names allowed when CLASS > 0:
- 1–5: "English", "Mathematics", "Science / EVS", "Hindi", "GK"
- 6–10: "Mathematics", "Science", "Social Science", "English", "Computer"
- 11–12: "Physics", "Chemistry", "Mathematics", "Biology", "Commerce", "English"
- 13: "Data Structures & Algorithms", "Engineering Mathematics", "DBMS & SQL", "Operating Systems", "Web Development"
- 14: "Physics (Honors)", "Chemistry", "Calculus & Linear Algebra", "Biotechnology", "Computer Science"
- 15: "Financial Accounting", "Macroeconomics", "Business Law", "Corporate Finance", "Marketing Management"
- 16: "Indian Polity & Constitution", "Modern History", "Economics & Current Affairs", "Quantitative Aptitude", "Logical Reasoning"`;

      const contents: string | ChatTurn[] =
        safeHistory.length > 0
          ? [...safeHistory, { role: "user", parts: [{ text: rawQuery }] }]
          : rawQuery;

      let rawText = "";
      let sources: AiSource[] = [];
      let usedLiveSearch = false;

      const hasGeminiKey = Boolean(
        process.env.GEMINI_API_KEY?.trim()
          .replace(/^GEMINI_API_KEY\s*=\s*/i, "")
          .replace(/^["']|["']$/g, "")
          .trim()
      );
      const hasGroqKey = Boolean(getGroqApiKey());

      if (hasGeminiKey) {
        try {
          const ai = getGeminiClient();
          const { response, usedLiveSearch: liveSearchOk } =
            await generateWithRetry(ai, contents, systemInstruction, useSearch);
          rawText = (response.text ?? "").trim();
          sources = extractGroundingSources(response);
          usedLiveSearch = liveSearchOk;
        } catch (geminiErr) {
          const gMsg =
            geminiErr instanceof Error ? geminiErr.message : String(geminiErr);
          const canFallbackToGroq =
            hasGroqKey &&
            (gMsg.includes("429") ||
              gMsg.includes("RESOURCE_EXHAUSTED") ||
              gMsg.includes("503") ||
              gMsg.includes("UNAVAILABLE"));
          if (!canFallbackToGroq) {
            throw geminiErr;
          }
          console.warn("Gemini quota/availability fallback -> Groq:", gMsg.slice(0, 180));
          rawText = await askGroqFallback(
            rawQuery,
            safeHistory,
            systemInstruction
          );
          usedLiveSearch = false;
        }
      } else if (hasGroqKey) {
        rawText = await askGroqFallback(rawQuery, safeHistory, systemInstruction);
        usedLiveSearch = false;
      } else {
        throw new Error("GEMINI_API_KEY is not configured.");
      }

      const parsed = parseStructuredAnswer(rawText, rawQuery);
      const answerWithNote =
        useSearch && !usedLiveSearch
          ? `${parsed.answer}\n\n(Note: Live web search quota is temporarily full, so this reply uses general knowledge and the real-time clock without live web results.)`
          : parsed.answer;

      const payload = {
        title: parsed.title,
        answer: answerWithNote,
        suggestedClass: parsed.suggestedClass,
        suggestedSubject: parsed.suggestedSubject,
        sources,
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
            "AI service key is missing, restricted, or invalid. Please check GEMINI_API_KEY in Settings > Secrets or your hosting Environment variables.",
        });
        return;
      }

      if (isRateLimit) {
        const retryMatch = message.match(/retry in\s+([\d.]+s)/i);
        const retryHint = retryMatch ? ` Retry in ${retryMatch[1]}.` : "";
        res.status(429).json({
          error: `Free-tier AI quota limit reached.${retryHint} Wait a moment, use a billing-enabled Gemini key, or add a free GROQ_API_KEY in Environment variables.`,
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
