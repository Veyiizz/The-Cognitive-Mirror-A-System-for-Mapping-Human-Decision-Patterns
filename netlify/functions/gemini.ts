import type { Context } from "@netlify/functions";
import { GoogleGenAI, Type } from "@google/genai";

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    chatResponse: { type: Type.STRING },
    updatedBias: {
      type: Type.OBJECT,
      properties: {
        certaintyOpenness: { type: Type.NUMBER },
        riskSafety: { type: Type.NUMBER },
        internalExternal: { type: Type.NUMBER },
      },
    },
    newNodes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          type: { type: Type.STRING },
          parentId: { type: Type.STRING },
          insight: { type: Type.STRING },
          isActive: { type: Type.BOOLEAN },
          connections: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
    },
    suggestedTasks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          why: { type: Type.STRING },
          value: { type: Type.STRING },
          date: { type: Type.STRING },
        },
      },
    },
    emotionalStability: { type: Type.NUMBER },
  },
  required: ["chatResponse", "emotionalStability"],
};

const tryRepairJson = (jsonString: string): string => {
  let str = jsonString.trim();
  if (!str.startsWith("{") && !str.startsWith("[")) return str;

  const stack: string[] = [];
  let inString = false;
  let escaped = false;

  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === "\\") {
      escaped = true;
      continue;
    }
    if (char === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (char === "{") stack.push("}");
      else if (char === "[") stack.push("]");
      else if (char === "}" || char === "]") {
        if (stack.length > 0 && stack[stack.length - 1] === char) stack.pop();
      }
    }
  }

  if (inString) str += '"';
  if (str.endsWith(",")) str = str.slice(0, -1);
  while (stack.length > 0) str += stack.pop();
  return str;
};

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

const buildSystemInstruction = (language: "zh" | "en") => `
  Identity: Liora, Cognitive Mirror.
  Context: Current Date is ${new Date().toISOString().slice(0, 10)}.
  Logic: Map user's mind into 4 layers (Bias, Driver, Trigger, Pattern).
  Goal: Update Mind nodes and link causal nodes (Seeds -> Fruit) using 'connections'.
  Response Style: Soulful, wise, human-like.
  Language: ${language === "zh" ? "Respond in Chinese." : "Respond in English."}
  CRITICAL: You MUST return a complete, valid JSON object following the schema.
`;

type IncomingPayload = {
  userInput: string;
  language: "zh" | "en";
  image?: string;
  audioBase64?: string;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json",
};

export default async (req: Request, _context: Context) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: corsHeaders,
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "GEMINI_API_KEY is not configured on server" }),
      { status: 500, headers: corsHeaders },
    );
  }

  let payload: IncomingPayload;
  try {
    payload = (await req.json()) as IncomingPayload;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: corsHeaders,
    });
  }

  const { userInput, language = "zh", image, audioBase64 } = payload;

  const ai = new GoogleGenAI({ apiKey });
  const model = "gemini-2.5-flash";

  const parts: any[] = [{ text: userInput || "Resonating with user presence." }];
  if (image) {
    const data = image.includes(",") ? image.split(",")[1] : image;
    parts.push({ inlineData: { mimeType: "image/png", data } });
  }
  if (audioBase64) {
    parts.push({ inlineData: { mimeType: "audio/webm", data: audioBase64 } });
  }

  const callGemini = async (retriesLeft: number): Promise<unknown> => {
    try {
      const result = await ai.models.generateContent({
        model,
        contents: [{ parts }],
        config: {
          systemInstruction: buildSystemInstruction(language),
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
          maxOutputTokens: 2048,
        },
      });

      const text = (result.text ?? "").trim();
      try {
        return JSON.parse(text);
      } catch {
        return JSON.parse(tryRepairJson(text));
      }
    } catch (err: any) {
      const info = `${err?.status ?? ""} ${err?.message ?? ""}`.toLowerCase();
      const transient =
        info.includes("429") ||
        info.includes("500") ||
        info.includes("exhausted") ||
        info.includes("parse") ||
        info.includes("unterminated");
      if (retriesLeft > 0 && transient) {
        await delay((4 - retriesLeft) * 1200 + Math.random() * 400);
        return callGemini(retriesLeft - 1);
      }
      throw err;
    }
  };

  try {
    const data = await callGemini(3);
    return new Response(JSON.stringify(data), { status: 200, headers: corsHeaders });
  } catch (err: any) {
    console.error("[gemini fn] failure:", err?.message || err);
    return new Response(
      JSON.stringify({
        chatResponse:
          language === "zh"
            ? "镜像频率由于数据波动暂时无法解析，让我们换个话题试试。"
            : "The mirror frequency is currently too turbulent to decode. Let's try reflecting on something else.",
        emotionalStability: 0.5,
        updatedBias: null,
        suggestedTasks: [],
        newNodes: [],
      }),
      { status: 200, headers: corsHeaders },
    );
  }
};
