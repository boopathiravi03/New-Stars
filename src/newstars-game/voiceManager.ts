/**
 * Natural Browser SpeechSynthesis Voice Manager for all 12 NEWSTARS AI Characters.
 * Automatically assigns a distinct natural English voice, pitch, and speaking rate
 * matching each specialist's persona — prioritizing Neural/Online/Natural voices
 * (Edge Microsoft Natural, Chrome Google) — while letting the founder override and
 * preview any bot's voice right inside the chat drawer (persisted in localStorage).
 */

export interface AgentVoiceProfile {
  gender: "female" | "male";
  rate: number;
  pitch: number;
  preferredHints: string[];
}

export interface VoiceOverride {
  voiceURI: string; // "" means Auto (character default)
  rate: number;
  pitch: number;
}

const STORAGE_KEY = "newstars_bot_voice_overrides_v1";

export const AGENT_VOICE_PROFILES: Record<string, AgentVoiceProfile> = {
  ceo:        { gender: "male",   rate: 1.00, pitch: 0.94, preferredHints: ["prabhat", "guy", "andrew", "ryan", "natural", "google uk english male"] },
  cofounder:  { gender: "female", rate: 1.01, pitch: 1.05, preferredHints: ["neerja", "aria", "ava", "jenny", "samantha", "natural"] },
  ba:         { gender: "female", rate: 0.98, pitch: 1.06, preferredHints: ["neerja", "sonia", "jenny", "emma", "natural", "uk english female"] },
  researcher: { gender: "male",   rate: 1.04, pitch: 0.98, preferredHints: ["guy", "andrew", "ryan", "daniel", "uk english male", "david"] },
  ai_eng:     { gender: "male",   rate: 1.05, pitch: 1.02, preferredHints: ["ryan", "guy", "andrew", "brian", "natural", "mark"] },
  architect:  { gender: "male",   rate: 0.93, pitch: 0.86, preferredHints: ["christopher", "prabhat", "brian", "george", "mark", "david"] },
  database:   { gender: "male",   rate: 0.95, pitch: 0.84, preferredHints: ["eric", "roger", "steffan", "mark", "alex", "uk english male"] },
  designer:   { gender: "female", rate: 1.05, pitch: 1.12, preferredHints: ["libby", "samantha", "jenny", "karen", "natural", "female"] },
  frontend:   { gender: "male",   rate: 1.07, pitch: 1.04, preferredHints: ["ryan", "guy", "andrew", "liam", "google us english", "mark"] },
  backend:    { gender: "male",   rate: 0.99, pitch: 0.92, preferredHints: ["brian", "prabhat", "guy", "daniel", "david", "mark"] },
  qa:         { gender: "male",   rate: 1.00, pitch: 0.94, preferredHints: ["brian", "eric", "daniel", "david", "uk english male"] },
  security:   { gender: "male",   rate: 0.97, pitch: 0.89, preferredHints: ["george", "christopher", "eric", "david", "mark"] },
  devops:     { gender: "male",   rate: 0.96, pitch: 0.90, preferredHints: ["steffan", "guy", "roger", "george", "mark", "david"] },
};

const FEMALE_MARKERS = ["female", "aria", "ava", "jenny", "emma", "sonia", "michelle", "libby", "neerja", "samantha", "zira", "karen", "moira", "victoria", "kate", "serena", "ana"];
const MALE_MARKERS = ["male", "guy", "andrew", "brian", "ryan", "christopher", "eric", "roger", "steffan", "prabhat", "daniel", "george", "david", "mark", "alex", "liam"];

export function loadAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const pool = english.length > 0 ? english : voices;
  // Sort Natural/Online/Google high-quality voices to the top
  return [...pool].sort((a, b) => voiceQualityScore(b) - voiceQualityScore(a));
}

function voiceQualityScore(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase();
  let score = 0;
  if (name.includes("natural")) score += 50;
  if (name.includes("online")) score += 35;
  if (name.includes("neural")) score += 35;
  if (name.includes("google")) score += 25;
  if (v.lang.toLowerCase() === "en-us" || v.lang.toLowerCase() === "en-gb" || v.lang.toLowerCase() === "en-in") score += 10;
  if (v.localService) score += 2;
  return score;
}

export function pickCharacterVoice(agentKey: string, voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const profile = AGENT_VOICE_PROFILES[agentKey] || AGENT_VOICE_PROFILES.ceo;
  const wantedMarkers = profile.gender === "female" ? FEMALE_MARKERS : MALE_MARKERS;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -999;

  for (const v of voices) {
    const n = v.name.toLowerCase();
    let score = voiceQualityScore(v);
    if (wantedMarkers.some((m) => n.includes(m))) score += 40;
    const hintIdx = profile.preferredHints.findIndex((h) => n.includes(h));
    if (hintIdx !== -1) score += 30 - hintIdx * 3;
    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }
  return best || voices[0];
}

export function getVoiceProfile(agentKey: string): AgentVoiceProfile {
  return AGENT_VOICE_PROFILES[agentKey] || { gender: "female", rate: 1.0, pitch: 1.0, preferredHints: [] };
}

function readAllOverrides(): Record<string, VoiceOverride> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, VoiceOverride>) : {};
  } catch {
    return {};
  }
}

export function getVoiceOverride(agentKey: string): VoiceOverride {
  const all = readAllOverrides();
  const profile = getVoiceProfile(agentKey);
  return all[agentKey] || { voiceURI: "", rate: profile.rate, pitch: profile.pitch };
}

export function saveVoiceOverride(agentKey: string, override: VoiceOverride): void {
  if (typeof window === "undefined") return;
  try {
    const all = readAllOverrides();
    all[agentKey] = override;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

export function cleanSpeechText(raw: string): string {
  return raw
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[•›→|]/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

export function speakAsAgent(
  agentKey: string,
  text: string,
  override?: VoiceOverride
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const voices = loadAvailableVoices();
    const cfg = override || getVoiceOverride(agentKey);
    const chosen = cfg.voiceURI
      ? voices.find((v) => v.voiceURI === cfg.voiceURI) || pickCharacterVoice(agentKey, voices)
      : pickCharacterVoice(agentKey, voices);

    const utter = new SpeechSynthesisUtterance(cleanSpeechText(text));
    if (chosen) utter.voice = chosen;
    utter.rate = Math.min(1.4, Math.max(0.75, cfg.rate || 1.0));
    utter.pitch = Math.min(1.4, Math.max(0.7, cfg.pitch || 1.0));
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech synthesis errors
  }
}

export function stopAgentSpeech(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
