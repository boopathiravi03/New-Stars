import { useEffect, useRef, useState, type FormEvent } from "react";
import { Mic, Send, SlidersHorizontal, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { gameApi } from "../api";
import { STATE_COLORS } from "../rooms";
import type { AgentInfo, ArtifactInfo, BotGateInfo, ExecutedActionInfo, RelayNextInfo, TeamTopologyInfo } from "../types";
import {
  getVoiceOverride,
  getVoiceProfile,
  loadAvailableVoices,
  pickCharacterVoice,
  saveVoiceOverride,
  speakAsAgent,
  stopAgentSpeech,
  type VoiceOverride,
} from "../voiceManager";
import type { FounderProp } from "./BoyAvatar3D";
import BotActionWidget from "./BotActionWidget";

interface ChatMessage {
  id: string;
  role: "user" | "agent";
  speaker: string;
  content: string;
  created_at: string;
}

interface AgentChatDrawerProps {
  projectId: string;
  projectName: string;
  projectStage: string;
  agent: AgentInfo;
  allAgents: AgentInfo[];
  artifacts?: ArtifactInfo[];
  teamTopology?: TeamTopologyInfo;
  onSwitchAgent: (agent: AgentInfo) => void;
  onGoToNextAgent?: (agent: AgentInfo, roomKey: string) => void;
  onActionExecuted?: () => void;
  onStoryMoment?: (prop: FounderProp, badge: string, title: string) => void;
  onClose: () => void;
  onOpenControl: () => void;
  onOpenCharacterStudio?: (agent: AgentInfo) => void;
}

const DEFAULT_STARTERS: Record<string, string[]> = {
  ceo: ["Hey! What should we do next?", "Give me a quick status update", "Help me refine my idea"],
  cofounder: ["What should we focus on for v1?", "How do you work with Siva?", "Who is on our team?"],
  researcher: ["Who are our competitors?", "How can this make money?", "What are the biggest risks?"],
  ba: ["List our core features", "Who is our target audience?", "Explain our user stories"],
  architect: ["Explain our tech stack", "How does security work?", "How will this scale?"],
  designer: ["Suggest a visual theme", "How many screens are planned?", "How can we improve UX?"],
  frontend: ["What screens are you building?", "Is it mobile responsive?", "How fast is the UI?"],
  backend: ["What APIs are ready?", "How does auth work?", "Explain real-time updates"],
  database: ["Show our database structure", "Is project data isolated?", "How do we use PostgreSQL?"],
  ai_eng: ["How do we add a live LLM?", "What AI features fit best?", "Explain local-engine mode"],
  qa: ["What tests did you run?", "Are there any failing checks?", "How do we ensure quality?"],
  security: ["Review our security posture", "Are API keys protected?", "How are uploads validated?"],
  devops: ["What's inside the ZIP?", "Explain Git checkpoints", "How do we deploy this?"],
};

function renderFormattedText(text: string) {
  // Cleanly render **bold**, *italic*, and `code` spans with zero raw markdown characters
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} style={{ color: "#FFFFFF", fontWeight: 700 }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={i} style={{ color: "#E4E4E7", fontStyle: "italic" }}>
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          style={{
            background: "rgba(34, 211, 238, 0.1)",
            color: "#67E8F9",
            padding: "0px 4px",
            borderRadius: "3px",
            fontSize: "0.9em",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function AgentChatDrawer({
  projectId,
  projectName,
  projectStage,
  agent,
  allAgents,
  artifacts = [],
  teamTopology,
  onSwitchAgent,
  onGoToNextAgent,
  onActionExecuted,
  onStoryMoment,
  onClose,
  onOpenControl,
  onOpenCharacterStudio,
}: AgentChatDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>(
    DEFAULT_STARTERS[agent.agent_key] || ["What are you working on?", "What should we do next?"]
  );
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [listening, setListening] = useState(false);
  const [speakEnabled, setSpeakEnabled] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => loadAvailableVoices());
  const [voiceCfg, setVoiceCfg] = useState<VoiceOverride>(() => getVoiceOverride(agent.agent_key));
  const [provider, setProvider] = useState("local-engine");
  const [providerKind, setProviderKind] = useState<"cloud_llm" | "local_llm" | "deterministic_fallback" | "guardrail">("deterministic_fallback");
  const [catchphrase, setCatchphrase] = useState("");
  const [huddleTag, setHuddleTag] = useState("");
  const [collaborators, setCollaborators] = useState<string[]>([]);
  const [lastAction, setLastAction] = useState<ExecutedActionInfo | null>(null);
  const [gate, setGate] = useState<BotGateInfo | null>(null);
  const [nextPerson, setNextPerson] = useState<RelayNextInfo | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const msgSeqRef = useRef(0);

  const resizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  useEffect(() => {
    resizeTextarea(textareaRef.current);
  }, [draft]);

  const initials = agent.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const stateColor = STATE_COLORS[agent.state] || "#94A3B8";

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSuggestions(
      DEFAULT_STARTERS[agent.agent_key] || ["What are you working on?", "What should we do next?"]
    );
    gameApi
      .getAgentChat(projectId, agent.agent_key)
      .then((res) => {
        if (!active) return;
        setProvider(res.provider);
        setProviderKind(
          res.provider_kind ||
            (res.provider === "local-engine"
              ? "deterministic_fallback"
              : res.provider.startsWith("ollama")
                ? "local_llm"
                : "cloud_llm")
        );
        setCatchphrase(res.script?.catchphrase || "");
        setHuddleTag(res.script?.behavior_3d?.huddle_tag || "");
        setCollaborators(res.script?.collaborators || []);
        setLastAction(null);
        setGate(res.gate || null);
        // STRICT GATE: Only reveal next_person when this bot's real work is complete!
        setNextPerson(res.gate?.is_done ? (res.next_person || null) : null);
        if (res.script?.suggestions?.length) {
          setSuggestions(res.script.suggestions);
        }
        if (res.messages.length > 0) {
          if (res.gate?.is_blocked && res.gate.blocked_by) {
            const blk = res.gate.blocked_by;
            setMessages([
              ...res.messages,
              {
                id: `gate-redirect-${agent.agent_key}`,
                role: "agent",
                speaker: agent.name,
                content:
                  `Hey! Before I start my work here, we follow the step-by-step workflow — first please visit **${blk.name}** (${blk.role_title}) in **${blk.room_label}** *(Step ${blk.next_step}/${blk.total_steps})*: ${blk.reason}\n\n` +
                  `Once that's done, come right back and I'll help you!`,
                created_at: new Date().toISOString(),
              },
            ]);
          } else {
            setMessages(res.messages);
          }
        } else if (res.gate?.is_blocked && res.gate.blocked_by) {
          const blk = res.gate.blocked_by;
          setMessages([
            {
              id: `welcome-blocked-${agent.agent_key}`,
              role: "agent",
              speaker: agent.name,
              content:
                `Hey! I'm **${agent.name}**, your ${agent.role_title}. ` +
                `We follow the workflow step-by-step so nothing gets missed — first please go to **${blk.room_label}** and complete **Step ${blk.next_step}/${blk.total_steps}** with **${blk.name}** (${blk.role_title}): ${blk.reason}\n\n` +
                `Once that's finished, come right back here and I'll help you!`,
              created_at: new Date().toISOString(),
            },
          ]);
        } else {
          // Warm first-meeting greeting immediately on open
          setMessages([
            {
              id: `welcome-${agent.agent_key}`,
              role: "agent",
              speaker: agent.name,
              content:
                `Hey! I'm **${agent.name}**, your ${agent.role_title}. ` +
                `We're currently on **${projectStage.replace(/_/g, " ")}** for **${projectName}**. ` +
                `Ask me anything or pick a quick question below — I'm right here!`,
              created_at: new Date().toISOString(),
            },
          ]);
        }
      })
      .catch(() => {
        if (!active) return;
        setMessages([
          {
            id: `fallback-${agent.agent_key}`,
            role: "agent",
            speaker: agent.name,
            content: `Hi! I'm **${agent.name}** (${agent.role_title}). Let's talk about **${projectName}**!`,
            created_at: new Date().toISOString(),
          },
        ]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [projectId, agent.agent_key, agent.name, agent.role_title, projectName, projectStage]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const refreshVoices = () => setVoices(loadAvailableVoices());
    window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", refreshVoices);
      stopAgentSpeech();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const speakReply = (text: string) => {
    if (!speakEnabled) return;
    // Always resolve current agent's saved/auto voice so switching bots switches voices immediately
    speakAsAgent(agent.agent_key, text, getVoiceOverride(agent.agent_key));
  };

  const updateVoiceCfg = (next: VoiceOverride) => {
    setVoiceCfg(next);
    saveVoiceOverride(agent.agent_key, next);
  };

  const activeAutoVoice = pickCharacterVoice(agent.agent_key, voices);
  const activeVoiceLabel = voiceCfg.voiceURI
    ? voices.find((v) => v.voiceURI === voiceCfg.voiceURI)?.name || "Custom"
    : activeAutoVoice?.name || "System Default";

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setDraft("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setSending(true);
    msgSeqRef.current += 1;
    const optimisticId = `tmp-${msgSeqRef.current}`;
    setMessages((prev) => [
      ...prev,
      { id: optimisticId, role: "user", speaker: "You", content: trimmed, created_at: new Date().toISOString() },
    ]);
    const streamId = `stream-${msgSeqRef.current}`;
    let streamedText = "";
    try {
      let res;
      try {
        res = await gameApi.streamAgentChat(projectId, agent.agent_key, trimmed, (chunk) => {
          streamedText += chunk;
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === streamId);
            if (exists) {
              return prev.map((m) => (m.id === streamId ? { ...m, content: streamedText } : m));
            }
            return [
              ...prev,
              {
                id: streamId,
                role: "agent",
                speaker: agent.name,
                content: streamedText,
                created_at: new Date().toISOString(),
              },
            ];
          });
        });
      } catch {
        res = await gameApi.sendAgentChat(projectId, agent.agent_key, trimmed);
      }
      setProvider(res.provider);
      setProviderKind(
        res.provider_kind ||
          (res.provider === "guardrail"
            ? "guardrail"
            : res.provider === "local-engine"
              ? "deterministic_fallback"
              : res.provider.startsWith("ollama")
                ? "local_llm"
                : "cloud_llm")
      );
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticId && m.id !== streamId),
        res.user_message,
        res.reply,
      ]);
      if (res.suggestions?.length) setSuggestions(res.suggestions);
      if (res.gate) {
        setGate(res.gate);
        setNextPerson(res.gate.is_done ? (res.next_person || null) : null);
      } else {
        setNextPerson(null);
      }
      if (res.executed_action) {
        setLastAction(res.executed_action);
        if (
          res.executed_action.type === "story_moment" &&
          res.executed_action.prop
        ) {
          onStoryMoment?.(
            res.executed_action.prop,
            res.executed_action.badge || "",
            res.executed_action.title || ""
          );
        } else if (res.executed_action.type !== "suggest_handoff") {
          onActionExecuted?.();
        }
      } else if (res.gate?.is_done) {
        onActionExecuted?.();
      }
      speakReply(res.reply.content);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "agent",
          speaker: agent.name,
          content: `Oops — I couldn't reach the backend just now (${err instanceof Error ? err.message : "network error"}). Please make sure the server is running!`,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(draft);
  };

  const startVoice = () => {
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    if (!SpeechRec) return;
    const rec = new (SpeechRec as new () => {
      lang: string;
      onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onend: () => void;
      start: () => void;
    })();
    rec.lang = "en-US";
    setListening(true);
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || "";
      if (spoken) void sendMessage(spoken);
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <aside
      aria-label={`Chat with ${agent.name}`}
      style={{
        position: "absolute",
        top: "14px",
        right: "14px",
        bottom: "78px",
        width: "min(390px, calc(100vw - 28px))",
        background: "rgba(11, 11, 17, 0.96)",
        border: `1px solid ${agent.accent_color}77`,
        borderRadius: "12px",
        backdropFilter: "blur(18px)",
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.65)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        zIndex: 25,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          padding: "0.85rem 1rem",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          background: "rgba(18, 18, 28, 0.9)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
          <div
            style={{
              position: "relative",
              width: "38px",
              height: "38px",
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${agent.accent_color}, #1E1B4B)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.78rem",
              fontWeight: 900,
              color: "#FFFFFF",
              flexShrink: 0,
            }}
          >
            {initials}
            <span
              style={{
                position: "absolute",
                right: 0,
                bottom: 0,
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: stateColor,
                border: "2px solid #0B0B11",
              }}
            />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "0.9rem", fontWeight: 800, color: "#F4F4F5", lineHeight: 1.2 }}>
              {agent.name}
            </div>
            <div style={{ fontSize: "0.64rem", color: agent.accent_color, fontWeight: 700, letterSpacing: "0.04em" }}>
              {agent.role_title} ·{" "}
              <span
                style={{
                  color:
                    providerKind === "cloud_llm"
                      ? "#34D399"
                      : providerKind === "local_llm"
                        ? "#60A5FA"
                        : providerKind === "guardrail"
                          ? "#F59E0B"
                          : "#94A3B8",
                }}
              >
                {providerKind === "cloud_llm"
                  ? `Cloud AI (${provider})`
                  : providerKind === "local_llm"
                    ? `Local Model (${provider})`
                    : providerKind === "guardrail"
                      ? "Safety Rail"
                      : "Fallback (Offline Template)"}
              </span>
            </div>
            {catchphrase && (
              <div
                title={catchphrase}
                style={{ fontSize: "0.58rem", color: "#A1A1AA", fontStyle: "italic", marginTop: "1px", lineHeight: 1.3 }}
              >
                &ldquo;{catchphrase}&rdquo;
              </div>
            )}
            {teamTopology && (
              <div style={{ fontSize: "0.54rem", color: "#67E8F9", fontWeight: 700, marginTop: "2px", letterSpacing: "0.04em" }}>
                {teamTopology.label} · {huddleTag || "READY"}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
          {onOpenCharacterStudio && (
            <button
              type="button"
              title="Customize 3D character model"
              onClick={() => onOpenCharacterStudio(agent)}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "5px",
                border: "1px solid rgba(255,255,255,0.14)",
                color: agent.accent_color,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <Sparkles size={13} />
            </button>
          )}
          <button
            type="button"
            title={speakEnabled ? "Mute voice replies" : "Read replies aloud"}
            onClick={() => {
              setSpeakEnabled((v) => {
                if (v) stopAgentSpeech();
                return !v;
              });
            }}
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "5px",
              border: "1px solid rgba(255,255,255,0.14)",
              color: speakEnabled ? "#22D3EE" : "#A1A1AA",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {speakEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
          <button
            type="button"
            title={`Change ${agent.name.split(" ")[0]}'s voice`}
            onClick={() => {
              setVoices(loadAvailableVoices());
              setVoiceCfg(getVoiceOverride(agent.agent_key));
              setVoiceOpen((v) => !v);
            }}
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "5px",
              border: `1px solid ${voiceOpen ? agent.accent_color : "rgba(255,255,255,0.14)"}`,
              color: voiceOpen ? agent.accent_color : "#A1A1AA",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <SlidersHorizontal size={13} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "5px",
              border: "1px solid rgba(255,255,255,0.14)",
              color: "#A1A1AA",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Voice Picker & Pitch/Speed Controls Popover */}
      {voiceOpen && (
        <div
          style={{
            flexShrink: 0,
            padding: "0.65rem 0.85rem",
            background: "#10121C",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.4rem" }}>
            <span style={{ fontSize: "0.58rem", fontWeight: 800, color: agent.accent_color, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Voice · {agent.name.split(" ")[0]}
            </span>
            <span style={{ fontSize: "0.52rem", color: "#94A3B8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "200px" }}>
              {activeVoiceLabel}
            </span>
          </div>
          <select
            value={voiceCfg.voiceURI}
            onChange={(e) => updateVoiceCfg({ ...voiceCfg, voiceURI: e.target.value })}
            style={{
              width: "100%",
              padding: "0.35rem 0.5rem",
              borderRadius: "6px",
              border: "1px solid rgba(255,255,255,0.16)",
              background: "#07080E",
              color: "#F4F4F5",
              fontSize: "0.66rem",
            }}
          >
            <option value="">
              Auto ({getVoiceProfile(agent.agent_key).gender} character voice)
            </option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.55rem" }}>
            <label style={{ fontSize: "0.55rem", color: "#CBD5E1", display: "flex", flexDirection: "column", gap: "2px" }}>
              Speed ({voiceCfg.rate.toFixed(2)}×)
              <input
                type="range"
                min={0.8}
                max={1.3}
                step={0.02}
                value={voiceCfg.rate}
                onChange={(e) => updateVoiceCfg({ ...voiceCfg, rate: parseFloat(e.target.value) })}
              />
            </label>
            <label style={{ fontSize: "0.55rem", color: "#CBD5E1", display: "flex", flexDirection: "column", gap: "2px" }}>
              Pitch ({voiceCfg.pitch.toFixed(2)})
              <input
                type="range"
                min={0.75}
                max={1.35}
                step={0.02}
                value={voiceCfg.pitch}
                onChange={(e) => updateVoiceCfg({ ...voiceCfg, pitch: parseFloat(e.target.value) })}
              />
            </label>
          </div>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <button
              type="button"
              onClick={() => {
                setSpeakEnabled(true);
                speakAsAgent(
                  agent.agent_key,
                  `Hi! I'm ${agent.name}, your ${agent.role_title}. How does this voice sound?`,
                  voiceCfg
                );
              }}
              style={{
                flex: 1,
                padding: "0.3rem 0.6rem",
                borderRadius: "6px",
                background: `linear-gradient(90deg, ${agent.accent_color}, #06B6D4)`,
                color: "#09090B",
                fontSize: "0.6rem",
                fontWeight: 900,
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              Preview Voice
            </button>
            <button
              type="button"
              onClick={() => {
                const prof = getVoiceProfile(agent.agent_key);
                updateVoiceCfg({ voiceURI: "", rate: prof.rate, pitch: prof.pitch });
              }}
              style={{
                padding: "0.3rem 0.6rem",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.18)",
                background: "rgba(255,255,255,0.05)",
                color: "#E4E4E7",
                fontSize: "0.6rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Auto
            </button>
          </div>
        </div>
      )}

      {/* Live Messages */}
      <div
        className="nsg-chat-scroll"
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          padding: "0.9rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.7rem",
        }}
      >
        {loading && (
          <p style={{ fontSize: "0.74rem", color: "#A1A1AA", textAlign: "center" }}>
            Connecting to {agent.name.split(" ")[0]}…
          </p>
        )}

        {messages.map((m) => {
          const isUser = m.role === "user";
          return (
            <div
              key={m.id}
              style={{
                alignSelf: isUser ? "flex-end" : "flex-start",
                maxWidth: "88%",
                background: isUser
                  ? "linear-gradient(135deg, #8B5CF6, #0891B2)"
                  : "rgba(255,255,255,0.06)",
                border: isUser ? "none" : "1px solid rgba(255,255,255,0.1)",
                color: isUser ? "#FFFFFF" : "#E4E4E7",
                borderRadius: isUser ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                padding: "0.6rem 0.8rem",
                fontSize: "0.8rem",
                lineHeight: 1.5,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                wordBreak: "break-word",
              }}
            >
              <div>{renderFormattedText(m.content)}</div>
            </div>
          );
        })}

        {sending && (
          <div
            style={{
              alignSelf: "flex-start",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "12px 12px 12px 2px",
              padding: "0.55rem 0.85rem",
              fontSize: "0.74rem",
              color: "#A1A1AA",
            }}
          >
            {agent.name.split(" ")[0]} is typing…
          </div>
        )}
        {lastAction && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.5rem",
              padding: "0.45rem 0.65rem",
              borderRadius: "8px",
              background: "rgba(16, 185, 129, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.4)",
              fontSize: "0.68rem",
              color: "#A7F3D0",
            }}
          >
            <span>{lastAction.summary}</span>
            {lastAction.handoff_to && (() => {
              const target = allAgents.find((a) => a.agent_key === lastAction.handoff_to);
              if (!target) return null;
              return (
                <button
                  type="button"
                  onClick={() => onSwitchAgent(target)}
                  style={{
                    padding: "0.2rem 0.5rem",
                    borderRadius: "999px",
                    border: `1px solid ${target.accent_color}`,
                    color: "#FFFFFF",
                    fontSize: "0.6rem",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  Talk to {target.name.split(" ")[0]} →
                </button>
              );
            })()}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Inline Generative UI Widget (upload abstract, approve gate, Q&A, prototype, build, QA, downloads) */}
      {gate && gate.widget && (!gate.is_done || gate.widget.type === "downloads_ready") && (
        <BotActionWidget
          key={`${projectId}-${agent.agent_key}`}
          projectId={projectId}
          agentKey={agent.agent_key}
          gate={gate}
          artifacts={artifacts}
          onNavigateToAgent={(agentKey, roomKey) => {
            const target = allAgents.find((a) => a.agent_key === agentKey);
            if (!target) return;
            if (onGoToNextAgent) {
              onGoToNextAgent(target, roomKey);
            } else {
              onSwitchAgent(target);
            }
          }}
          onCompleted={async (summaryMsg) => {
            onActionExecuted?.();
            try {
              const refreshed = await gameApi.getAgentChat(projectId, agent.agent_key);
              setGate(refreshed.gate || null);
              setNextPerson(refreshed.gate?.is_done ? (refreshed.next_person || null) : null);
              setMessages((prev) => [
                ...prev,
                {
                  id: `done-${msgSeqRef.current + 1}`,
                  role: "agent",
                  speaker: agent.name,
                  content: refreshed.gate?.is_done && refreshed.next_person
                    ? `**Done!** ${summaryMsg}\n\nNext up (${refreshed.next_person.next_step}/${refreshed.next_person.total_steps}): meet **${refreshed.next_person.name}** (${refreshed.next_person.role_title}) in **${refreshed.next_person.room_label}** — ${refreshed.next_person.reason}`
                    : `**Updated!** ${summaryMsg}`,
                  created_at: new Date().toISOString(),
                },
              ]);
              msgSeqRef.current += 1;
            } catch {
              // ignore transient refresh error
            }
          }}
        />
      )}

      {/* Guided Relay: ONLY shown once THIS bot's real work is finished! */}
      {gate?.is_done && nextPerson && (() => {
        const target = allAgents.find((a) => a.agent_key === nextPerson.agent_key);
        if (!target) return null;
        return (
          <div
            style={{
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.55rem",
              padding: "0.45rem 0.85rem",
              borderTop: "1px solid rgba(52, 211, 153, 0.32)",
              background: "linear-gradient(90deg, rgba(16, 185, 129, 0.14), rgba(6, 182, 212, 0.08))",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "0.54rem", fontWeight: 800, letterSpacing: "0.1em", color: "#6EE7B7", textTransform: "uppercase" }}>
                {nextPerson.is_final
                  ? "Tour Complete · Final Sign-Off"
                  : `Next Recommended (${nextPerson.next_step}/${nextPerson.total_steps}) · ${nextPerson.room_label}`}
              </div>
              <div style={{ fontSize: "0.66rem", color: "#E4E4E7", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                <strong>{nextPerson.name}</strong> ({nextPerson.role_title}) — {nextPerson.reason}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (onGoToNextAgent) {
                  onGoToNextAgent(target, nextPerson.room_key);
                } else {
                  onSwitchAgent(target);
                }
              }}
              style={{
                padding: "0.3rem 0.62rem",
                borderRadius: "999px",
                background: "linear-gradient(90deg, #10B981, #06B6D4)",
                color: "#09090B",
                fontSize: "0.6rem",
                fontWeight: 900,
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              Meet {nextPerson.name.split(" ")[0]} →
            </button>
          </div>
        );
      })()}

      {/* Direct Switch / Handoff to Collaborators */}
      {collaborators.length > 0 && (
        <div
          style={{
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            gap: "0.3rem",
            flexWrap: "wrap",
            padding: "0.32rem 0.85rem",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            background: "rgba(255,255,255,0.02)",
          }}
        >
          <span style={{ fontSize: "0.54rem", fontWeight: 700, color: "#71717A", textTransform: "uppercase" }}>
            Switch:
          </span>
          {collaborators.map((cname) => {
            const match = allAgents.find((a) => a.name === cname);
            if (!match || match.agent_key === agent.agent_key) return null;
            return (
              <button
                key={match.agent_key}
                type="button"
                onClick={() => onSwitchAgent(match)}
                style={{
                  padding: "0.18rem 0.48rem",
                  borderRadius: "999px",
                  border: `1px solid ${match.accent_color}55`,
                  color: "#D4D4D8",
                  fontSize: "0.58rem",
                  fontWeight: 700,
                }}
              >
                {match.name.split(" ")[0]} →
              </button>
            );
          })}
        </div>
      )}

      {/* Quick Conversation Starters */}
      <div
        className="nsg-chat-chips"
        style={{
          flexShrink: 0,
          display: "flex",
          gap: "0.35rem",
          overflowX: "auto",
          scrollbarWidth: "none",
          padding: "0.4rem 0.85rem",
          borderTop: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        {gate?.is_blocked && gate.blocked_by ? (
          <>
            {["What is your work?", "Explain simply", "Who do I meet next?"].map((q) => (
              <button
                key={q}
                type="button"
                disabled={sending}
                onClick={() => void sendMessage(q)}
                style={{
                  padding: "0.28rem 0.6rem",
                  borderRadius: "999px",
                  border: `1px solid ${agent.accent_color}66`,
                  background: "rgba(255,255,255,0.04)",
                  color: "#E4E4E7",
                  fontSize: "0.64rem",
                  fontWeight: 600,
                }}
              >
                {q}
              </button>
            ))}
          </>
        ) : (
          <>
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                disabled={sending}
                onClick={() => void sendMessage(s)}
                style={{
                  padding: "0.28rem 0.6rem",
                  borderRadius: "999px",
                  border: `1px solid ${agent.accent_color}66`,
                  background: "rgba(255,255,255,0.04)",
                  color: "#E4E4E7",
                  fontSize: "0.64rem",
                  fontWeight: 600,
                }}
              >
                {s}
              </button>
            ))}
            <button
              type="button"
              disabled={sending}
              onClick={() => void sendMessage("Run team script and start sprint standup")}
              style={{
                padding: "0.28rem 0.6rem",
                borderRadius: "999px",
                border: "1px solid rgba(52, 211, 153, 0.5)",
                background: "rgba(16, 185, 129, 0.12)",
                color: "#6EE7B7",
                fontSize: "0.64rem",
                fontWeight: 700,
              }}
            >
              Run SDLC Script
            </button>
            <button
              type="button"
              onClick={onOpenControl}
              style={{
                padding: "0.28rem 0.6rem",
                borderRadius: "999px",
                border: "1px solid rgba(34,211,238,0.45)",
                background: "rgba(34,211,238,0.1)",
                color: "#67E8F9",
                fontSize: "0.64rem",
                fontWeight: 700,
              }}
            >
              Open Stage Controls →
            </button>
          </>
        )}
      </div>

      {/* Multiline Auto-Expanding Message Input Bar (always visible & wraps long text cleanly) */}
      <form
        onSubmit={handleSubmit}
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "flex-end",
          gap: "0.45rem",
          padding: "0.65rem 0.85rem",
          borderTop: "1px solid rgba(255,255,255,0.1)",
          background: "#0C0C14",
        }}
      >
        <button
          type="button"
          onClick={startVoice}
          title="Speak your message"
          style={{
            width: "34px",
            height: "34px",
            flexShrink: 0,
            borderRadius: "6px",
            border: `1px solid ${listening ? "#EF4444" : "rgba(255,255,255,0.14)"}`,
            background: listening ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.04)",
            color: listening ? "#F87171" : "#22D3EE",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Mic size={15} />
        </button>
        <textarea
          ref={textareaRef}
          rows={1}
          placeholder={`Talk to ${agent.name.split(" ")[0]}… (Shift+Enter for new line)`}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            resizeTextarea(e.target);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void sendMessage(draft);
            }
          }}
          className="nsg-chat-scroll"
          style={{
            flex: 1,
            minHeight: "34px",
            maxHeight: "160px",
            padding: "0.5rem 0.72rem",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.16)",
            background: "#07070B",
            color: "#F4F4F5",
            fontSize: "0.8rem",
            lineHeight: 1.45,
            fontFamily: "inherit",
            resize: "none",
            overflowY: "auto",
            overflowWrap: "anywhere",
            wordBreak: "break-word",
            whiteSpace: "pre-wrap",
            outline: "none",
          }}
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          aria-label="Send message"
          style={{
            width: "34px",
            height: "34px",
            flexShrink: 0,
            borderRadius: "6px",
            background: draft.trim() ? "linear-gradient(135deg, #8B5CF6, #06B6D4)" : "#27272A",
            color: "#FFFFFF",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Send size={14} />
        </button>
      </form>
      <style>{`
        .nsg-chat-chips::-webkit-scrollbar { display: none; }
        .nsg-chat-chips > button { white-space: nowrap; flex-shrink: 0; }
        .nsg-chat-scroll {
          scrollbar-width: thin;
          scrollbar-color: rgba(139, 92, 246, 0.45) rgba(11, 11, 17, 0.6);
        }
        .nsg-chat-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .nsg-chat-scroll::-webkit-scrollbar-track {
          background: rgba(9, 9, 13, 0.8);
        }
        .nsg-chat-scroll::-webkit-scrollbar-thumb {
          background: rgba(139, 92, 246, 0.42);
          border-radius: 999px;
        }
        .nsg-chat-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(34, 211, 238, 0.55);
        }
      `}</style>
    </aside>
  );
}
