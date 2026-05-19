import { MirrorState, Gender } from "../types";

const API_BASE = "/api";

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

type LioraResponse = {
  chatResponse: string;
  updatedBias?: MirrorState["bias"];
  newNodes?: MirrorState["nodes"];
  suggestedTasks?: MirrorState["tasks"];
  emotionalStability: number;
};

const fallback = (state: MirrorState): LioraResponse => ({
  chatResponse:
    state.language === "zh"
      ? "镜像频率由于数据波动暂时无法解析，让我们换个话题试试。"
      : "The mirror frequency is currently too turbulent to decode. Let's try reflecting on something else.",
  emotionalStability: state.emotionalStability,
  updatedBias: state.bias,
  suggestedTasks: [],
  newNodes: [],
});

const buildStatePayload = (state: MirrorState) => ({
  language: state.language,
  bias: state.bias,
  emotionalStability: state.emotionalStability,
  drivers: state.drivers,
  switchTriggers: state.switchTriggers,
  predictivePatterns: state.predictivePatterns,
  nodes: (state.nodes ?? []).map((n) => ({
    id: n.id,
    label: n.label,
    isActive: n.isActive,
    connections: n.connections,
  })),
});

export const generateLioraResponse = async (
  userInput: string,
  state: MirrorState,
  image?: string,
  audioBase64?: string,
  retries = 2,
): Promise<LioraResponse> => {
  try {
    const res = await fetch(`${API_BASE}/gemini`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userInput,
        language: state.language,
        image,
        audioBase64,
        state: buildStatePayload(state),
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} ${text}`);
    }

    return (await res.json()) as LioraResponse;
  } catch (err: any) {
    console.warn(`[Liora] resonance error (retries left: ${retries}):`, err?.message || err);
    if (retries > 0) {
      await delay((3 - retries) * 1200 + Math.random() * 400);
      return generateLioraResponse(userInput, state, image, audioBase64, retries - 1);
    }
    return fallback(state);
  }
};

let audioContext: AudioContext | null = null;
let currentSource: AudioBufferSourceNode | null = null;

export const unlockAudio = async () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
      sampleRate: 24000,
    });
  }
  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }
  return audioContext;
};

export const stopLioraAudio = () => {
  try {
    currentSource?.stop();
  } catch {
    /* noop */
  }
  currentSource = null;
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
};

const playPcm16 = (ctx: AudioContext, base64Audio: string) => {
  const binary = atob(base64Audio);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const dataInt16 = new Int16Array(bytes.buffer);
  const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < dataInt16.length; i++) channel[i] = dataInt16[i] / 32768.0;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
  currentSource = source;
};

const fallbackSpeak = (text: string) => {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const ut = new SpeechSynthesisUtterance(text);
  ut.rate = 0.95;
  ut.pitch = 1.0;
  window.speechSynthesis.speak(ut);
};

export const speakLioraResponse = async (text: string, gender: Gender = "neutral") => {
  if (!text || !text.trim()) return;
  try {
    const ctx = await unlockAudio();
    const res = await fetch(`${API_BASE}/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, gender }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { audioBase64 } = (await res.json()) as { audioBase64?: string };
    if (audioBase64) {
      playPcm16(ctx, audioBase64);
    } else {
      fallbackSpeak(text);
    }
  } catch (e) {
    console.warn("[Liora] TTS fallback to SpeechSynthesis:", (e as any)?.message || e);
    fallbackSpeak(text);
  }
};
