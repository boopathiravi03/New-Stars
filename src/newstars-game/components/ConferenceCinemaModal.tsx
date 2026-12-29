import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Hand,
  MonitorPlay,
  Pause,
  Play,
  RefreshCw,
  Send,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { gameApi } from "../api";
import type { AgentInfo } from "../types";
import { speakAsAgent, stopAgentSpeech } from "../voiceManager";

interface StandupTurn {
  agent_key: string;
  speaker: string;
  role: string;
  statement: string;
}

interface PresentationDeck {
  meeting_id: string;
  topic: string;
  provider: string;
  summary: string;
  action_items: string[];
  turns: StandupTurn[];
}

interface QaItem {
  id: string;
  question: string;
  agent_key: string;
  speaker: string;
  role: string;
  answer: string;
  provider: string;
  slideTitle: string;
}

interface ConferenceCinemaModalProps {
  projectId: string;
  projectName: string;
  roomKey: "conference" | "presentation";
  seatLabel: string;
  agents: AgentInfo[];
  onHandRaisedChange: (raised: boolean) => void;
  onSpeakerChange?: (agentKey: string) => void;
  onClose: () => void;
}

const TOPIC_PRESETS = [
  "Full Pitch & Demo",
  "Architecture Review",
  "Market Strategy",
];

const QUICK_QUESTIONS = [
  "How does security work?",
  "What is the MVP timeline?",
  "Why this tech stack?",
  "Who is our target customer?",
];

export default function ConferenceCinemaModal({
  projectId,
  projectName,
  roomKey,
  seatLabel,
  agents,
  onHandRaisedChange,
  onSpeakerChange,
  onClose,
}: ConferenceCinemaModalProps) {
  const [topic, setTopic] = useState(TOPIC_PRESETS[0]);
  const [customTopic, setCustomTopic] = useState("");
  const [deck, setDeck] = useState<PresentationDeck | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [slideIndex, setSlideIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);
  const [livePreviewMode, setLivePreviewMode] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);

  // Raised-hand Q&A state
  const [askOpen, setAskOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [askBusy, setAskBusy] = useState(false);
  const [askError, setAskError] = useState("");
  const [qaHistory, setQaHistory] = useState<QaItem[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const lastSpokenRef = useRef<string>("");

  const activeTurn = deck?.turns?.[slideIndex] || null;
  const totalSlides = deck?.turns?.length || 0;
  const activeAgent = activeTurn
    ? agents.find((a) => a.agent_key === activeTurn.agent_key) || null
    : null;
  const accent = activeAgent?.accent_color || (roomKey === "presentation" ? "#F59E0B" : "#C084FC");

  // Load initial conference presentation asynchronously on mount (no sync setState in effect)
  useEffect(() => {
    let cancelled = false;
    gameApi
      .runStandup(projectId, TOPIC_PRESETS[0])
      .then((res) => {
        if (cancelled) return;
        setDeck(res);
        setSlideIndex(0);
        setPlaying(true);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not start presentation.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
      stopAgentSpeech();
      onHandRaisedChange(false);
    };
  }, [projectId, onHandRaisedChange]);

  const launchTopic = useCallback(
    (nextTopic: string) => {
      const cleaned = nextTopic.trim() || TOPIC_PRESETS[0];
      stopAgentSpeech();
      setTopic(cleaned);
      setLoading(true);
      setError("");
      setSlideIndex(0);
      setPlaying(true);
      setLivePreviewMode(false);
      setAskOpen(false);
      onHandRaisedChange(false);
      lastSpokenRef.current = "";
      gameApi
        .runStandup(projectId, cleaned)
        .then((res) => {
          setDeck(res);
          setLoading(false);
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : "Could not load presentation topic.");
          setLoading(false);
        });
    },
    [projectId, onHandRaisedChange]
  );

  // Notify 3D scene which specialist is currently presenting at the stage lectern podium
  useEffect(() => {
    if (activeTurn?.agent_key) {
      onSpeakerChange?.(activeTurn.agent_key);
    }
  }, [activeTurn?.agent_key, onSpeakerChange]);

  // Speak active slide in that specialist's natural character voice
  useEffect(() => {
    if (!activeTurn || !deck || loading || livePreviewMode || askOpen) return;
    const key = `${deck.meeting_id}:${slideIndex}:${voiceOn}`;
    if (lastSpokenRef.current === key) return;
    lastSpokenRef.current = key;
    if (voiceOn) {
      speakAsAgent(activeTurn.agent_key, activeTurn.statement);
    } else {
      stopAgentSpeech();
    }
  }, [activeTurn, deck, loading, slideIndex, voiceOn, livePreviewMode, askOpen]);

  // Auto-advance slides naturally like a live human conference
  useEffect(() => {
    if (!playing || !activeTurn || askOpen || loading || livePreviewMode || totalSlides === 0) {
      return;
    }
    const readMs = Math.min(15000, Math.max(6800, activeTurn.statement.length * 64));
    const timer = window.setTimeout(() => {
      if (slideIndex < totalSlides - 1) {
        setSlideIndex((i) => i + 1);
      } else {
        setPlaying(false);
      }
    }, readMs);
    return () => window.clearTimeout(timer);
  }, [playing, activeTurn, askOpen, loading, livePreviewMode, slideIndex, totalSlides]);

  const openAskQuery = useCallback(() => {
    stopAgentSpeech();
    setPlaying(false);
    setAskOpen(true);
    setAskError("");
    onHandRaisedChange(true);
    window.setTimeout(() => inputRef.current?.focus(), 60);
  }, [onHandRaisedChange]);

  const resumePresentation = useCallback(() => {
    stopAgentSpeech();
    setAskOpen(false);
    setAskError("");
    onHandRaisedChange(false);
    setPlaying(true);
    lastSpokenRef.current = "";
  }, [onHandRaisedChange]);

  const handleClose = useCallback(() => {
    stopAgentSpeech();
    onHandRaisedChange(false);
    onClose();
  }, [onHandRaisedChange, onClose]);

  const toggleLivePreview = () => {
    if (livePreviewMode) {
      setLivePreviewMode(false);
      return;
    }
    stopAgentSpeech();
    setPlaying(false);
    setLivePreviewMode(true);
    if (!previewHtml) {
      setPreviewLoading(true);
      gameApi
        .getWorkspacePreview(projectId)
        .then((res) => {
          setPreviewHtml(res.preview_html || "<p style='color:#e4e4e7;font-family:sans-serif;padding:2rem;'>No prototype HTML generated yet.</p>");
          setPreviewLoading(false);
        })
        .catch(() => {
          setPreviewHtml("<p style='color:#fca5a5;font-family:sans-serif;padding:2rem;'>Unable to load workspace preview right now.</p>");
          setPreviewLoading(false);
        });
    }
  };

  // Keyboard shortcuts inside cinema theater
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === "Escape") {
        e.preventDefault();
        if (askOpen) resumePresentation();
        else handleClose();
        return;
      }
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      if (k === "q") {
        e.preventDefault();
        openAskQuery();
      } else if (k === " ") {
        e.preventDefault();
        if (askOpen) return;
        setPlaying((p) => {
          if (p) stopAgentSpeech();
          return !p;
        });
      } else if (e.key === "ArrowRight" && totalSlides > 0) {
        lastSpokenRef.current = "";
        setSlideIndex((i) => Math.min(totalSlides - 1, i + 1));
      } else if (e.key === "ArrowLeft" && totalSlides > 0) {
        lastSpokenRef.current = "";
        setSlideIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [askOpen, totalSlides, openAskQuery, resumePresentation, handleClose]);

  const submitQuery = async (rawText: string) => {
    const q = rawText.trim();
    if (!q || askBusy) return;
    setAskBusy(true);
    setAskError("");
    stopAgentSpeech();
    const slideTitle = activeTurn ? `${deck?.topic || topic} — ${activeTurn.role}` : topic;
    try {
      const ans = await gameApi.askPresentationQuery(projectId, {
        question: q,
        slide_title: slideTitle,
        speaker_key: activeTurn?.agent_key || "ceo",
        meeting_id: deck?.meeting_id || "",
      });
      const entry: QaItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        question: q,
        agent_key: ans.agent_key,
        speaker: ans.speaker,
        role: ans.role,
        answer: ans.answer,
        provider: ans.provider,
        slideTitle,
      };
      setQaHistory((prev) => [entry, ...prev]);
      setQuestion("");
      if (voiceOn) {
        speakAsAgent(ans.agent_key, ans.answer);
      }
    } catch (err) {
      setAskError(err instanceof Error ? err.message : "Could not reach specialist.");
    } finally {
      setAskBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Big Screen Conference Presentation"
      className="nsg-cinema-backdrop"
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 42%, rgba(8, 10, 20, 0.72) 0%, rgba(0, 0, 0, 0.94) 100%)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2.6rem 1.25rem",
        zIndex: 55,
      }}
    >
      {/* Top & bottom cinema letterbox bars framing the big screen like a movie */}
      <div
        aria-hidden="true"
        className="nsg-letterbox-top"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "36px",
          background: "#000000",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          pointerEvents: "none",
        }}
      />
      <div
        aria-hidden="true"
        className="nsg-letterbox-bottom"
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "36px",
          background: "#000000",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          pointerEvents: "none",
        }}
      />

      <div
        className="nsg-movie-screen"
        style={{
          width: "100%",
          maxWidth: "1120px",
          maxHeight: "calc(100vh - 128px)",
          display: "flex",
          flexDirection: "column",
          borderRadius: "14px",
          background: "linear-gradient(160deg, rgba(14, 16, 28, 0.97), rgba(6, 7, 14, 0.98))",
          border: `1.5px solid ${askOpen ? "#F59E0B" : accent}88`,
          boxShadow: `0 32px 110px rgba(0, 0, 0, 0.9), 0 0 60px ${askOpen ? "rgba(245,158,11,0.28)" : `${accent}30`}`,
          overflow: "hidden",
        }}
      >
        {/* Top Cinema Frame Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            padding: "0.7rem 1.05rem",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            background: "rgba(6, 8, 16, 0.85)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.2rem 0.55rem",
                borderRadius: "999px",
                background: askOpen ? "rgba(245,158,11,0.22)" : "rgba(239,68,68,0.18)",
                border: `1px solid ${askOpen ? "#F59E0B" : "#EF4444"}`,
                color: askOpen ? "#FDE68A" : "#FCA5A5",
                fontSize: "0.58rem",
                fontWeight: 900,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              {askOpen ? "Paused · Hand Raised" : roomKey === "presentation" ? "Live Presentation" : "Live Conference"}
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "0.84rem", fontWeight: 800, color: "#F4F4F5", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {projectName} — {topic}
              </div>
              <div style={{ fontSize: "0.6rem", color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Seated at {seatLabel} · {deck ? `Provider: ${deck.provider}` : "Connecting specialists…"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexShrink: 0 }}>
            <button
              type="button"
              onClick={toggleLivePreview}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.32rem 0.65rem",
                borderRadius: "6px",
                border: `1px solid ${livePreviewMode ? "#22D3EE" : "rgba(255,255,255,0.18)"}`,
                background: livePreviewMode ? "rgba(34,211,238,0.2)" : "rgba(255,255,255,0.05)",
                color: livePreviewMode ? "#67E8F9" : "#E4E4E7",
                fontSize: "0.62rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              <MonitorPlay size={13} />
              <span>{livePreviewMode ? "Back to Slides" : "Live Prototype"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setVoiceOn((v) => {
                  if (v) stopAgentSpeech();
                  return !v;
                });
              }}
              title={voiceOn ? "Mute presenter voice" : "Unmute presenter voice"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                padding: "0.32rem 0.6rem",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.18)",
                background: voiceOn ? "rgba(16,185,129,0.18)" : "rgba(255,255,255,0.05)",
                color: voiceOn ? "#6EE7B7" : "#A1A1AA",
                fontSize: "0.62rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              {voiceOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
              <span>{voiceOn ? "Voice" : "Muted"}</span>
            </button>

            <button
              type="button"
              onClick={handleClose}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                padding: "0.32rem 0.68rem",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.2)",
                background: "rgba(255,255,255,0.06)",
                color: "#F4F4F5",
                fontSize: "0.62rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              <X size={13} />
              <span>Stand Up / Exit</span>
            </button>
          </div>
        </div>

        {/* Topic Selector Strip */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "0.4rem",
            padding: "0.48rem 1.05rem",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(10, 12, 22, 0.72)",
          }}
        >
          {TOPIC_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={loading}
              onClick={() => launchTopic(preset)}
              style={{
                padding: "0.22rem 0.62rem",
                borderRadius: "999px",
                border: `1px solid ${topic === preset ? accent : "rgba(255,255,255,0.14)"}`,
                background: topic === preset ? `${accent}26` : "rgba(255,255,255,0.03)",
                color: topic === preset ? "#FFFFFF" : "#A1A1AA",
                fontSize: "0.6rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {preset}
            </button>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (customTopic.trim()) {
                launchTopic(customTopic);
                setCustomTopic("");
              }
            }}
            style={{ display: "flex", gap: "0.35rem", marginLeft: "auto", minWidth: "210px" }}
          >
            <input
              type="text"
              placeholder="Custom topic…"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              style={{
                flex: 1,
                padding: "0.24rem 0.6rem",
                borderRadius: "5px",
                border: "1px solid rgba(255,255,255,0.16)",
                background: "#090B12",
                color: "#F4F4F5",
                fontSize: "0.66rem",
              }}
            />
            <button
              type="submit"
              disabled={loading || !customTopic.trim()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.25rem",
                padding: "0.24rem 0.55rem",
                borderRadius: "5px",
                background: "rgba(34,211,238,0.18)",
                border: "1px solid rgba(34,211,238,0.45)",
                color: "#A5F3FC",
                fontSize: "0.6rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              <RefreshCw size={11} />
              <span>Run</span>
            </button>
          </form>
        </div>

        {/* Widescreen Stage Viewport */}
        <div
          style={{
            position: "relative",
            flex: 1,
            minHeight: "280px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            background: `radial-gradient(ellipse at 50% 10%, ${accent}1F 0%, #090C16 70%)`,
          }}
        >
          {livePreviewMode ? (
            previewLoading ? (
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#67E8F9", fontSize: "0.84rem", fontWeight: 700 }}>
                Loading live prototype onto the big screen…
              </div>
            ) : (
              <iframe
                title="Live Workspace Prototype"
                sandbox="allow-scripts"
                srcDoc={previewHtml}
                style={{ width: "100%", height: "390px", border: "none", background: "#0F172A" }}
              />
            )
          ) : loading ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.65rem", padding: "3rem" }}>
              <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "#FFFFFF" }}>
                Assembling the leadership team on the big screen…
              </div>
              <div style={{ fontSize: "0.75rem", color: "#94A3B8" }}>
                Generating live slides &amp; speaker notes for “{topic}”
              </div>
            </div>
          ) : error ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.75rem", padding: "2.5rem" }}>
              <div style={{ color: "#FCA5A5", fontSize: "0.85rem", fontWeight: 700 }}>{error}</div>
              <button
                type="button"
                onClick={() => launchTopic(topic)}
                style={{
                  padding: "0.48rem 1rem",
                  borderRadius: "6px",
                  background: "#8B5CF6",
                  color: "#FFFFFF",
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Retry Presentation
              </button>
            </div>
          ) : activeTurn && deck ? (
            <div style={{ padding: "1.6rem 2rem", display: "flex", flexDirection: "column", gap: "1.1rem" }}>
              {/* Speaker Identity Banner */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                  <div
                    style={{
                      width: "52px",
                      height: "52px",
                      borderRadius: "12px",
                      background: `linear-gradient(135deg, ${accent}, #0F172A)`,
                      border: `2px solid ${accent}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.15rem",
                      fontWeight: 900,
                      color: "#FFFFFF",
                      boxShadow: `0 0 22px ${accent}44`,
                    }}
                  >
                    {activeTurn.speaker
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: "1.08rem", fontWeight: 900, color: "#FFFFFF", letterSpacing: "0.01em" }}>
                      {activeTurn.speaker}
                    </div>
                    <div style={{ fontSize: "0.7rem", fontWeight: 700, color: accent, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                      {activeTurn.role}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: "0.68rem", fontWeight: 800, color: "#94A3B8", letterSpacing: "0.14em", textTransform: "uppercase" }}>
                  Slide {slideIndex + 1} of {totalSlides}
                </div>
              </div>

              {/* Big-Screen Spoken Statement */}
              <div
                style={{
                  background: "rgba(255,255,255,0.035)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderLeft: `4px solid ${accent}`,
                  borderRadius: "10px",
                  padding: "1.35rem 1.55rem",
                  fontSize: "1.18rem",
                  lineHeight: 1.62,
                  color: "#F8FAFC",
                  fontWeight: 500,
                  minHeight: "108px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                “{activeTurn.statement}”
              </div>

              {/* Meeting Summary & Action Items on final slide */}
              {slideIndex === totalSlides - 1 && (deck.summary || deck.action_items.length > 0) && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                    gap: "0.85rem",
                    padding: "0.95rem 1.1rem",
                    borderRadius: "8px",
                    background: "rgba(16, 185, 129, 0.08)",
                    border: "1px solid rgba(52, 211, 153, 0.3)",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.6rem", fontWeight: 800, color: "#6EE7B7", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "0.3rem" }}>
                      Executive Summary
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#E4E4E7", lineHeight: 1.5 }}>
                      {deck.summary}
                    </div>
                  </div>
                  {deck.action_items.length > 0 && (
                    <div>
                      <div style={{ fontSize: "0.6rem", fontWeight: 800, color: "#6EE7B7", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "0.3rem" }}>
                        Action Items
                      </div>
                      <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.76rem", color: "#D4D4D8", lineHeight: 1.5 }}>
                        {deck.action_items.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Presenter Lineup Strip */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                {deck.turns.map((turn, idx) => {
                  const ag = agents.find((a) => a.agent_key === turn.agent_key);
                  const col = ag?.accent_color || "#8B5CF6";
                  const current = idx === slideIndex;
                  return (
                    <button
                      key={`${turn.agent_key}-${idx}`}
                      type="button"
                      onClick={() => {
                        lastSpokenRef.current = "";
                        setSlideIndex(idx);
                      }}
                      style={{
                        padding: "0.3rem 0.68rem",
                        borderRadius: "999px",
                        border: `1px solid ${current ? col : "rgba(255,255,255,0.12)"}`,
                        background: current ? `${col}2B` : "rgba(255,255,255,0.03)",
                        color: current ? "#FFFFFF" : "#A1A1AA",
                        fontSize: "0.64rem",
                        fontWeight: current ? 800 : 600,
                        cursor: "pointer",
                      }}
                    >
                      {idx + 1}. {turn.speaker.split(" ")[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Inline Raised-Hand Q&A Panel */}
          {askOpen && (
            <div
              style={{
                borderTop: "1.5px solid rgba(245, 158, 11, 0.55)",
                background: "rgba(20, 14, 6, 0.94)",
                padding: "0.95rem 1.4rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.65rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.74rem", fontWeight: 800, color: "#FDE68A" }}>
                  <Hand size={15} color="#F59E0B" />
                  <span>Hand raised — Presentation paused. Ask any specialist your question:</span>
                </div>
                <button
                  type="button"
                  onClick={resumePresentation}
                  style={{
                    padding: "0.3rem 0.72rem",
                    borderRadius: "6px",
                    border: "1px solid rgba(52, 211, 153, 0.55)",
                    background: "rgba(16, 185, 129, 0.2)",
                    color: "#6EE7B7",
                    fontSize: "0.64rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Resume Presentation →
                </button>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                {QUICK_QUESTIONS.map((qq) => (
                  <button
                    key={qq}
                    type="button"
                    disabled={askBusy}
                    onClick={() => void submitQuery(qq)}
                    style={{
                      padding: "0.22rem 0.56rem",
                      borderRadius: "999px",
                      border: "1px solid rgba(245,158,11,0.35)",
                      background: "rgba(245,158,11,0.1)",
                      color: "#FDE68A",
                      fontSize: "0.6rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {qq}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitQuery(question);
                }}
                style={{ display: "flex", gap: "0.5rem" }}
              >
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Type your question (e.g., Ask Boopathi about scaling, or ask about cost)…"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  disabled={askBusy}
                  style={{
                    flex: 1,
                    padding: "0.58rem 0.85rem",
                    borderRadius: "7px",
                    border: "1px solid rgba(245, 158, 11, 0.5)",
                    background: "#090B12",
                    color: "#FFFFFF",
                    fontSize: "0.8rem",
                  }}
                />
                <button
                  type="submit"
                  disabled={askBusy || !question.trim()}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    padding: "0.58rem 1rem",
                    borderRadius: "7px",
                    background: "linear-gradient(90deg, #F59E0B, #EA580C)",
                    color: "#09090B",
                    fontSize: "0.72rem",
                    fontWeight: 900,
                    cursor: "pointer",
                  }}
                >
                  <Send size={13} />
                  <span>{askBusy ? "Thinking…" : "Ask Team"}</span>
                </button>
              </form>

              {askError && (
                <div style={{ fontSize: "0.72rem", color: "#FCA5A5" }}>{askError}</div>
              )}

              {qaHistory.length > 0 && (
                <div style={{ maxHeight: "155px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.15rem" }}>
                  {qaHistory.map((item) => {
                    const specAg = agents.find((a) => a.agent_key === item.agent_key);
                    const specColor = specAg?.accent_color || "#22D3EE";
                    return (
                      <div
                        key={item.id}
                        style={{
                          padding: "0.6rem 0.82rem",
                          borderRadius: "7px",
                          background: "rgba(255,255,255,0.04)",
                          border: `1px solid ${specColor}44`,
                        }}
                      >
                        <div style={{ fontSize: "0.66rem", color: "#FDE68A", fontWeight: 700, marginBottom: "0.22rem" }}>
                          You asked: “{item.question}”
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "#F4F4F5", lineHeight: 1.5 }}>
                          <strong style={{ color: specColor }}>{item.speaker}</strong>{" "}
                          <span style={{ fontSize: "0.62rem", color: "#94A3B8" }}>({item.role})</span>:{" "}
                          {item.answer}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Slide Progress Bar */}
        <div style={{ height: "3px", background: "rgba(255,255,255,0.08)", width: "100%" }}>
          <div
            style={{
              height: "100%",
              width: totalSlides > 0 ? `${((slideIndex + 1) / totalSlides) * 100}%` : "0%",
              background: askOpen ? "#F59E0B" : `linear-gradient(90deg, ${accent}, #22D3EE)`,
              transition: "width 0.35s ease",
            }}
          />
        </div>

        {/* Bottom Cinema Transport Controls */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            padding: "0.65rem 1.05rem",
            background: "rgba(6, 8, 16, 0.92)",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <button
              type="button"
              disabled={slideIndex <= 0 || totalSlides === 0}
              onClick={() => {
                lastSpokenRef.current = "";
                setSlideIndex((i) => Math.max(0, i - 1));
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.2rem",
                padding: "0.38rem 0.65rem",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.16)",
                background: "rgba(255,255,255,0.05)",
                color: slideIndex <= 0 ? "#52525B" : "#E4E4E7",
                fontSize: "0.66rem",
                fontWeight: 700,
                cursor: slideIndex <= 0 ? "default" : "pointer",
              }}
            >
              <ChevronLeft size={14} />
              <span>Prev</span>
            </button>

            <button
              type="button"
              disabled={totalSlides === 0}
              onClick={() => {
                if (askOpen) {
                  resumePresentation();
                  return;
                }
                setPlaying((p) => {
                  if (p) stopAgentSpeech();
                  return !p;
                });
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.38rem 0.85rem",
                borderRadius: "6px",
                background: playing && !askOpen ? "rgba(139,92,246,0.28)" : "rgba(34,211,238,0.2)",
                border: `1px solid ${playing && !askOpen ? "#A855F7" : "#22D3EE"}`,
                color: "#FFFFFF",
                fontSize: "0.68rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              {playing && !askOpen ? <Pause size={14} /> : <Play size={14} />}
              <span>{playing && !askOpen ? "Pause" : "Play"}</span>
            </button>

            <button
              type="button"
              disabled={slideIndex >= totalSlides - 1 || totalSlides === 0}
              onClick={() => {
                lastSpokenRef.current = "";
                setSlideIndex((i) => Math.min(totalSlides - 1, i + 1));
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.2rem",
                padding: "0.38rem 0.65rem",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.16)",
                background: "rgba(255,255,255,0.05)",
                color: slideIndex >= totalSlides - 1 ? "#52525B" : "#E4E4E7",
                fontSize: "0.66rem",
                fontWeight: 700,
                cursor: slideIndex >= totalSlides - 1 ? "default" : "pointer",
              }}
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={askOpen ? resumePresentation : openAskQuery}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.42rem",
              padding: "0.46rem 1rem",
              borderRadius: "999px",
              background: askOpen
                ? "linear-gradient(90deg, #10B981, #06B6D4)"
                : "linear-gradient(90deg, #F59E0B, #EA580C)",
              color: "#09090B",
              fontSize: "0.72rem",
              fontWeight: 900,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              boxShadow: askOpen
                ? "0 0 18px rgba(16,185,129,0.45)"
                : "0 0 20px rgba(245,158,11,0.5)",
              cursor: "pointer",
            }}
          >
            <Hand size={14} />
            <span>{askOpen ? "Lower Hand & Resume" : "[Q] Ask Query"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
