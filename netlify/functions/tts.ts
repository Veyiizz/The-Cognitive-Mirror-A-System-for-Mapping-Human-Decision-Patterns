import type { Context } from "@netlify/functions";
import { GoogleGenAI, Modality } from "@google/genai";

type TTSPayload = {
  text: string;
  gender?: "neutral" | "feminine" | "masculine";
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

  let payload: TTSPayload;
  try {
    payload = (await req.json()) as TTSPayload;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: corsHeaders,
    });
  }

  const { text, gender = "neutral" } = payload;
  if (!text || !text.trim()) {
    return new Response(JSON.stringify({ error: "text is required" }), {
      status: 400,
      headers: corsHeaders,
    });
  }

  const ai = new GoogleGenAI({ apiKey });
  const voiceName = gender === "feminine" ? "Kore" : "Zephyr";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName } },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      return new Response(JSON.stringify({ error: "No audio returned" }), {
        status: 502,
        headers: corsHeaders,
      });
    }

    return new Response(
      JSON.stringify({ audioBase64: base64Audio, sampleRate: 24000 }),
      { status: 200, headers: corsHeaders },
    );
  } catch (err: any) {
    console.error("[tts fn] failure:", err?.message || err);
    return new Response(
      JSON.stringify({ error: "TTS upstream failure", detail: err?.message }),
      { status: 502, headers: corsHeaders },
    );
  }
};
