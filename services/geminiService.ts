
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { MirrorState, BiasAxis, GrowthNode, Task, Gender } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    chatResponse: { type: Type.STRING },
    updatedBias: {
      type: Type.OBJECT,
      properties: {
        certaintyOpenness: { type: Type.NUMBER },
        riskSafety: { type: Type.NUMBER },
        internalExternal: { type: Type.NUMBER }
      }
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
          connections: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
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
          date: { type: Type.STRING }
        }
      }
    },
    emotionalStability: { type: Type.NUMBER }
  },
  required: ["chatResponse", "emotionalStability"]
};

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

/**
 * Attempts to repair truncated or malformed JSON strings by balancing brackets and quotes.
 * Specifically targets "Unterminated string" and missing closing brace issues.
 */
const tryRepairJson = (jsonString: string): string => {
  let str = jsonString.trim();
  
  // Basic check for empty or non-JSON starting characters
  if (!str.startsWith('{') && !str.startsWith('[')) return str;

  const stack: string[] = [];
  let inString = false;
  let escaped = false;

  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === '\\') {
      escaped = true;
      continue;
    }
    if (char === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (char === '{') stack.push('}');
      else if (char === '[') stack.push(']');
      else if (char === '}' || char === ']') {
        if (stack.length > 0 && stack[stack.length - 1] === char) {
          stack.pop();
        }
      }
    }
  }

  // If we ended inside a string, close it
  if (inString) str += '"';
  
  // Clean up trailing commas which often appear before truncation
  if (str.endsWith(',')) str = str.slice(0, -1);
  
  // Pop all remaining expected closing characters from the stack
  while (stack.length > 0) {
    const needed = stack.pop();
    str += needed;
  }
  
  return str;
};

/**
 * Extracts a readable error message or code from the complex Gemini error objects.
 */
const parseError = (err: any): string => {
  if (typeof err === 'string') return err;
  try {
    const internalMsg = err?.error?.message || err?.message || "";
    const status = err?.error?.status || err?.status || "";
    const stack = err?.stack || "";
    return `${status} ${internalMsg} ${stack}`.trim();
  } catch (e) {
    return "Unknown Error";
  }
};

export const generateLioraResponse = async (
  userInput: string, 
  state: MirrorState,
  image?: string,
  audioBase64?: string,
  retries = 3
): Promise<any> => {
  const model = 'gemini-3-flash-preview';
  
  const systemInstruction = `
    Identity: Liora, Cognitive Mirror. 
    Context: Current Date is April 23, 2026. 
    Logic: Map user's mind into 4 layers (Bias, Driver, Trigger, Pattern).
    Goal: Update Mind nodes and link causal nodes (Seeds -> Fruit) using 'connections'.
    Response Style: Soulful, wise, human-like. 
    Language: ${state.language === 'zh' ? 'Respond in Chinese.' : 'Respond in English.'}
    CRITICAL: You MUST return a complete, valid JSON object following the schema.
  `;

  const contents: any[] = [{ parts: [{ text: userInput || "Resonating with user presence." }] }];
  if (image) {
    contents[0].parts.push({ inlineData: { mimeType: 'image/png', data: image.split(',')[1] } } as any);
  }
  if (audioBase64) {
    contents[0].parts.push({ inlineData: { mimeType: 'audio/webm', data: audioBase64 } } as any);
  }

  try {
    const result = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        maxOutputTokens: 2048,
      }
    });

    let text = result.text.trim();
    
    try {
      return JSON.parse(text);
    } catch (parseErr) {
      console.warn("Initial JSON parse failed, attempting repair...", parseErr);
      const repaired = tryRepairJson(text);
      try {
        return JSON.parse(repaired);
      } catch (finalErr) {
        console.error("JSON Repair failed. Raw output:", text);
        throw finalErr;
      }
    }

  } catch (err: any) {
    const errorInfo = parseError(err);
    console.warn(`Liora Resonance Warning (Retries left: ${retries}):`, errorInfo);
    
    const isTransient = 
      errorInfo.includes('429') || 
      errorInfo.includes('500') || 
      errorInfo.toLowerCase().includes('xhr') || 
      errorInfo.toLowerCase().includes('rpc') ||
      errorInfo.toLowerCase().includes('exhausted') ||
      errorInfo.toLowerCase().includes('parse') ||
      errorInfo.toLowerCase().includes('unterminated');

    if (retries > 0 && isTransient) {
      const waitTime = (4 - retries) * 1500 + (Math.random() * 500);
      await delay(waitTime);
      return generateLioraResponse(userInput, state, image, audioBase64, retries - 1);
    }

    return {
      chatResponse: state.language === 'zh' 
        ? "镜像频率由于数据波动暂时无法解析，让我们换个话题试试。" 
        : "The mirror frequency is currently too turbulent to decode. Let's try reflecting on something else.",
      emotionalStability: state.emotionalStability,
      updatedBias: state.bias,
      suggestedTasks: [],
      newNodes: []
    };
  }
};

let audioContext: AudioContext | null = null;

export const unlockAudio = async () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  }
  if (audioContext.state === 'suspended') {
    await audioContext.resume();
  }
  return audioContext;
};

export const stopLioraAudio = () => {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
};

export const speakLioraResponse = async (text: string, gender: Gender = 'neutral') => {
  try {
    const ctx = await unlockAudio();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { 
          voiceConfig: { 
            prebuiltVoiceConfig: { 
              voiceName: gender === 'feminine' ? 'Kore' : 'Zephyr' 
            } 
          } 
        }
      }
    });
    
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const binary = atob(base64Audio);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const dataInt16 = new Int16Array(bytes.buffer);
      const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
      buffer.getChannelData(0).set(Array.from(dataInt16).map(v => v / 32768.0));
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
    }
  } catch (e) {
    console.warn("TTS fallback to SpeechSynthesis:", e);
    const ut = new SpeechSynthesisUtterance(text);
    ut.rate = 0.95;
    ut.pitch = 1.0;
    window.speechSynthesis.speak(ut);
  }
};
