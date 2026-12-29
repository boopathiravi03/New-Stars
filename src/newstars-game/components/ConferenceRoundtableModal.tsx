import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ListChecks,
  MessageSquare,
  Pause,
  Play,
  RefreshCw,
  Send,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { gameApi } from "../api";
import type { AgentInfo, MeetingInfo } from "../types";
import { speakAsAgent, stopAgentSpeech } from "../voiceManager";

interface DebateTurn {
  agent_key: string;
  speaker: string;
  role: string;
  stance: string;
  statement: string;
}

interface ProposedDecision {
  title: string;
  rationale: string;
  owner_key: string;
}

interface LockedDecisionItem {
  id: string;
  title: string;
  rationale: string;
  owner_key: string;
  owner_name: string;
  task_created?: boolean;
  created_at: string;
}

interface DebateSession {
  meeting_id: string;
  topic: string;
  provider: string;
  summary: string;
  action_items: string[];
  proposed_decisions: ProposedDecision[];
  turns: DebateTurn[];
}

interface TableQaEntry {
  id: string;
  question: string;
  agent_key: string;
  speaker: string;
  role: string;
  answer: string;
}

interface ConferenceRoundtableModalProps {
  projectId: string;
  projectName: string;
  seatLabel: string;
  agents: AgentInfo[];
  openDiscoveryMeeting: MeetingInfo | null;
  onSpeakerChange: (agentKey: string) => void;
  onDecisionHandoff: (ownerKey: string) => void;
  onDiscoverySubmitted: () => void;
  onClose: () => void;
}

const DEBATE_TOPICS = ["MVP Scope", "Tech Stack", "Pricing", "Timeline"];
const TABLE_PROMPTS = [
  "@Boopathi how should we scale?",
  "@Kavin what security checks apply?",
  "@Sunil who are our top competitors?",
  "What should we build in week 1?",
];

export default function ConferenceRoundtableModal({
  projectId,
  projectName,
  seatLabel,
  agents,
  openDiscoveryMeeting,
  onSpeakerChange,
  onDecisionHandoff,
  onDiscoverySubmitted,
  onClose,
}: ConferenceRoundtableModalProps) {
  const [tab, setTab] = useState<"debate" | "discovery" | "ask" | "decisions">("debate");
  const [topic, setTopic] = useState(DEBATE_TOPICS[0]);
  const [customTopic, setCustomTopic] = useState("");
  const [session, setSession] = useState<DebateSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [turnIndex, setTurnIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);

  // Resume / decisions state
  const [lockedDecisions, setLockedDecisions] = useState<LockedDecisionItem[]>([]);
  const [lockingKey, setLockingKey] = useState("");
  const [resumedBanner, setResumedBanner] = useState("");
  const [notice, setNotice] = useState("");

  // Discovery Q&A state (Stage 03 FIRST_MEETING)
  const [discoveryAnswers, setDiscoveryAnswers] = useState<Record<number, string>>({});
  const [discoveryBusy, setDiscoveryBusy] = useState(false);

  // Ask the Table state
  const [question, setQuestion] = useState("");
  const [askBusy, setAskBusy] = useState(false);
  const [qaThread, setQaThread] = useState<TableQaEntry[]>([]);

  const lastSpokenRef = useRef("");
  const seqRef = useRef(0);

  const activeTurn = session?.turns?.[turnIndex] || null;
  const totalTurns = session?.turns?.length || 0;
  const activeAgent = activeTurn ? agents.find((a) => a.agent_key === activeTurn.agent_key) || null : null;
  const accent = activeAgent?.accent_color || "#C084FC";

  // Sync active speaker straight back to the 3D round table spotlight + camera pan
  useEffect(() => {
    if (tab === "debate" && activeTurn?.agent_key) {
      onSpeakerChange(activeTurn.agent_key);
    }
  }, [tab, activeTurn?.agent_key, onSpeakerChange]);

  // On mount, check latest saved roundtable so unfinished meetings can resume cleanly; otherwise kick off MVP Scope
  useEffect(() => {
    let cancelled = false;
    gameApi
      .getLatestConference(projectId)
      .then((latest) => {
        if (cancelled) return;
        setLockedDecisions(latest.locked_decisions || []);
        if (latest.meeting && latest.meeting.transcript.length > 0) {
          setResumedBanner(`Resumed previous session: ${latest.meeting.title}`);
          const rebuilt: DebateTurn[] = latest.meeting.transcript
            .filter((r) => r.speaker_role !== "founder")
            .slice(0, 6)
            .map((r) => {
              const matched = agents.find((a) => a.name.toLowerCase() === r.speaker.toLowerCase());
              const parts = r.speaker_role.split("·");
              return {
                agent_key: matched?.agent_key || "ceo",
                speaker: r.speaker,
                role: (parts[0] || "Lead").trim(),
                stance: (parts[1] || "Perspective").trim(),
                statement: r.content,
              };
            });
          if (rebuilt.length > 0) {
            setSession({
              meeting_id: latest.meeting.meeting_id,
              topic: latest.meeting.title.replace(/^Roundtable:\s*/i, ""),
              provider: "resumed",
              summary: latest.meeting.summary,
              action_items: latest.meeting.action_items || [],
              proposed_decisions: latest.meeting.proposed_decisions || [],
              turns: rebuilt,
            });
            setPlaying(false);
            setLoading(false);
            return;
          }
        }
        return gameApi.runConferenceDebate(projectId, DEBATE_TOPICS[0], "debate").then((res) => {
          if (cancelled) return;
          setSession(res);
          setTurnIndex(0);
          setPlaying(true);
          setLoading(false);
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not load Conference Hall.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
      stopAgentSpeech();
    };
  }, [projectId, agents]);

  const startDebate = useCallback(
    (nextTopic: string) => {
      const cleaned = nextTopic.trim() || DEBATE_TOPICS[0];
      stopAgentSpeech();
      setTab("debate");
      setTopic(cleaned);
      setResumedBanner("");
      setLoading(true);
      setError("");
      setTurnIndex(0);
      setPlaying(true);
      lastSpokenRef.current = "";
      gameApi
        .runConferenceDebate(projectId, cleaned, "debate")
        .then((res) => {
          setSession(res);
          setLoading(false);
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : "Debate failed to start.");
          setLoading(false);
        });
    },
    [projectId]
  );

  // Voice playback for active debate turn
  useEffect(() => {
    if (tab !== "debate" || !activeTurn || !session || loading) return;
    const key = `${session.meeting_id}:${turnIndex}:${voiceOn}`;
    if (lastSpokenRef.current === key) return;
    lastSpokenRef.current = key;
    if (voiceOn) speakAsAgent(activeTurn.agent_key, activeTurn.statement);
    else stopAgentSpeech();
  }, [tab, activeTurn, session, loading, turnIndex, voiceOn]);

  // Auto-advance roundtable debate turns
  useEffect(() => {
    if (tab !== "debate" || !playing || !activeTurn || loading || totalTurns === 0) return;
    const readMs = Math.min(14000, Math.max(6200, activeTurn.statement.length * 60));
    const timer = window.setTimeout(() => {
      if (turnIndex < totalTurns - 1) setTurnIndex((i) => i + 1);
      else setPlaying(false);
    }, readMs);
    return () => window.clearTimeout(timer);
  }, [tab, playing, activeTurn, loading, turnIndex, totalTurns]);

  const handleLockDecision = async (d: ProposedDecision, createTask: boolean) => {
    const key = `${d.title}:${createTask}`;
    setLockingKey(key);
    setNotice("");
    try {
      const res = await gameApi.lockConferenceDecision(projectId, {
        title: d.title,
        rationale: d.rationale,
        owner_key: d.owner_key,
        create_task: createTask,
        meeting_id: session?.meeting_id || "",
      });
      setLockedDecisions((prev) => [res.decision, ...prev]);
      setNotice(
        createTask
          ? `Locked & assigned task to ${res.owner_name}! Handoff beam sent.`
          : `Decision locked (Owner: ${res.owner_name}).`
      );
      onSpeakerChange(res.owner_key);
      if (createTask) {
        onDecisionHandoff(res.owner_key);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not lock decision.");
    } finally {
      setLockingKey("");
    }
  };

  const handleSubmitDiscovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!openDiscoveryMeeting || discoveryBusy) return;
    const answers = openDiscoveryMeeting.questions.map((q, idx) => ({
      question: q.question,
      answer: (discoveryAnswers[idx] || "").trim() || "Proceed with recommended best practice.",
    }));
    setDiscoveryBusy(true);
    setError("");
    try {
      await gameApi.submitMeetingAnswers(projectId, openDiscoveryMeeting.id, answers);
      setNotice("Discovery answers saved! Strategy & Planning unlocked.");
      onDiscoverySubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit discovery answers.");
    } finally {
      setDiscoveryBusy(false);
    }
  };

  const submitTableQuestion = async (raw: string) => {
    const q = raw.trim();
    if (!q || askBusy) return;
    setAskBusy(true);
    setError("");
    stopAgentSpeech();
    try {
      const ans = await gameApi.askPresentationQuery(projectId, {
        question: q,
        slide_title: `Conference Roundtable: ${session?.topic || topic}`,
        speaker_key: activeTurn?.agent_key || "ceo",
        meeting_id: session?.meeting_id || "",
      });
      seqRef.current += 1;
      setQaThread((prev) => [
        {
          id: `qa-${seqRef.current}`,
          question: q,
          agent_key: ans.agent_key,
          speaker: ans.speaker,
          role: ans.role,
          answer: ans.answer,
        },
        ...prev,
      ]);
      setQuestion("");
      onSpeakerChange(ans.agent_key);
      if (voiceOn) speakAsAgent(ans.agent_key, ans.answer);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach specialist.");
    } finally {
      setAskBusy(false);
    }
  };

  const handleExportMinutes = () => {
    const lines = [
      `# ${projectName} — Conference Hall Minutes`,
      `Topic: ${session?.topic || topic}`,
      "",
      "## Summary",
      session?.summary || "No summary recorded.",
      "",
      "## Roundtable Turns",
      ...(session?.turns || []).map((t) => `- **${t.speaker}** (${t.role} · ${t.stance}): ${t.statement}`),
      "",
      "## Locked Decisions",
      ...(lockedDecisions.length > 0
        ? lockedDecisions.map((d) => `- **${d.title}** (Owner: ${d.owner_name}) — ${d.rationale}`)
        : ["- None locked yet."]),
      "",
      "## Q&A Log",
      ...(qaThread.length > 0
        ? qaThread.map((q) => `- **Q:** ${q.question}\n  - **${q.speaker}:** ${q.answer}`)
        : ["- No table Q&A recorded."]),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-conference-minutes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExit = () => {
    stopAgentSpeech();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-label="Conference Hall Roundtable"
      style={{
        position: "absolute",
        left: "50%",
        bottom: "64px",
        transform: "translateX(-50%)",
        width: "min(1060px, calc(100% - 24px))",
        maxHeight: "48vh",
        display: "flex",
        flexDirection: "column",
        borderRadius: "14px",
        background: "linear-gradient(165deg, rgba(13, 14, 26, 0.95), rgba(9, 10, 18, 0.97))",
        border: `1.5px solid ${accent}88`,
        boxShadow: `0 22px 70px rgba(0,0,0,0.75), 0 0 36px ${accent}22`,
        backdropFilter: "blur(14px)",
        overflow: "hidden",
        zIndex: 52,
      }}
    >
      {/* Top Roundtable Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.6rem",
          padding: "0.58rem 0.95rem",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          background: "rgba(6, 7, 15, 0.85)",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.18rem 0.55rem",
              borderRadius: "999px",
              background: "rgba(168,85,247,0.22)",
              border: "1px solid #C084FC",
              color: "#E9D5FF",
              fontSize: "0.58rem",
              fontWeight: 900,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            <Users size={11} />
            <span>Roundtable Active</span>
          </span>
          <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#CBD5E1" }}>
            {seatLabel}
          </span>
          {resumedBanner && (
            <span style={{ fontSize: "0.62rem", color: "#67E8F9", fontWeight: 700 }}>
              · {resumedBanner}
            </span>
          )}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "0.32rem", flexWrap: "wrap" }}>
          {(
            [
              ["debate", "Debate", MessageSquare],
              ["discovery", `Discovery${openDiscoveryMeeting ? " ●" : ""}`, RefreshCw],
              ["ask", "Ask Table", Send],
              ["decisions", `Decisions (${lockedDecisions.length})`, ListChecks],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                if (id !== "debate") {
                  setPlaying(false);
                  stopAgentSpeech();
                }
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.28rem",
                padding: "0.26rem 0.62rem",
                borderRadius: "6px",
                border: `1px solid ${tab === id ? accent : "rgba(255,255,255,0.14)"}`,
                background: tab === id ? `${accent}2A` : "rgba(255,255,255,0.04)",
                color: tab === id ? "#FFFFFF" : "#A1A1AA",
                fontSize: "0.62rem",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              <Icon size={11} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
          <button
            type="button"
            onClick={handleExportMinutes}
            title="Download Markdown meeting minutes"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.25rem",
              padding: "0.28rem 0.55rem",
              borderRadius: "6px",
              border: "1px solid rgba(255,255,255,0.16)",
              background: "rgba(255,255,255,0.05)",
              color: "#E4E4E7",
              fontSize: "0.6rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <Download size={12} />
            <span>Minutes</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setVoiceOn((v) => {
                if (v) stopAgentSpeech();
                return !v;
              })
            }
            style={{
              padding: "0.28rem 0.5rem",
              borderRadius: "6px",
              border: "1px solid rgba(255,255,255,0.16)",
              background: voiceOn ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.05)",
              color: voiceOn ? "#6EE7B7" : "#A1A1AA",
              display: "inline-flex",
              alignItems: "center",
              cursor: "pointer",
            }}
          >
            {voiceOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>
          <button
            type="button"
            onClick={handleExit}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.25rem",
              padding: "0.28rem 0.65rem",
              borderRadius: "6px",
              border: "1px solid rgba(255,255,255,0.22)",
              background: "rgba(255,255,255,0.08)",
              color: "#FFFFFF",
              fontSize: "0.62rem",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            <X size={12} />
            <span>Leave Table</span>
          </button>
        </div>
      </div>

      {/* Inline Status Notice / Error */}
      {(error || notice) && (
        <div
          style={{
            padding: "0.35rem 0.95rem",
            background: error ? "rgba(239,68,68,0.16)" : "rgba(16,185,129,0.16)",
            color: error ? "#FCA5A5" : "#6EE7B7",
            fontSize: "0.68rem",
            fontWeight: 700,
          }}
        >
          {error || notice}
        </div>
      )}

      {/* Scrollable Roundtable Content Body */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0.75rem 1rem" }}>
        {tab === "debate" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.68rem" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.35rem" }}>
              {DEBATE_TOPICS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={loading}
                  onClick={() => startDebate(preset)}
                  style={{
                    padding: "0.2rem 0.58rem",
                    borderRadius: "999px",
                    border: `1px solid ${topic === preset ? accent : "rgba(255,255,255,0.14)"}`,
                    background: topic === preset ? `${accent}26` : "rgba(255,255,255,0.04)",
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
                    startDebate(customTopic);
                    setCustomTopic("");
                  }
                }}
                style={{ display: "flex", gap: "0.35rem", marginLeft: "auto", minWidth: "200px" }}
              >
                <input
                  type="text"
                  placeholder="Debate topic…"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  style={{
                    flex: 1,
                    padding: "0.24rem 0.55rem",
                    borderRadius: "5px",
                    border: "1px solid rgba(255,255,255,0.16)",
                    background: "#090B12",
                    color: "#FFFFFF",
                    fontSize: "0.66rem",
                  }}
                />
                <button
                  type="submit"
                  disabled={loading || !customTopic.trim()}
                  style={{
                    padding: "0.24rem 0.58rem",
                    borderRadius: "5px",
                    background: "rgba(168,85,247,0.28)",
                    border: "1px solid #C084FC",
                    color: "#FFFFFF",
                    fontSize: "0.6rem",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Debate
                </button>
              </form>
            </div>

            {loading ? (
              <div style={{ padding: "1.6rem", textAlign: "center", color: "#C4B5FD", fontSize: "0.78rem", fontWeight: 700 }}>
                Gathering leadership perspectives around the table…
              </div>
            ) : activeTurn && session ? (
              <>
                <div
                  style={{
                    padding: "0.75rem 0.95rem",
                    borderRadius: "9px",
                    background: "rgba(255,255,255,0.035)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderLeft: `3.5px solid ${accent}`,
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.42rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.4rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                      <strong style={{ color: "#FFFFFF", fontSize: "0.86rem" }}>{activeTurn.speaker}</strong>
                      <span style={{ fontSize: "0.64rem", color: accent, fontWeight: 700 }}>{activeTurn.role}</span>
                      <span
                        style={{
                          padding: "0.1rem 0.42rem",
                          borderRadius: "999px",
                          background: `${accent}24`,
                          color: "#F4F4F5",
                          fontSize: "0.56rem",
                          fontWeight: 800,
                          textTransform: "uppercase",
                        }}
                      >
                        {activeTurn.stance}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <button
                        type="button"
                        disabled={turnIndex <= 0}
                        onClick={() => {
                          lastSpokenRef.current = "";
                          setTurnIndex((i) => Math.max(0, i - 1));
                        }}
                        style={{ padding: "0.2rem 0.35rem", borderRadius: "5px", border: "1px solid rgba(255,255,255,0.16)", color: "#E4E4E7", background: "rgba(255,255,255,0.04)", cursor: "pointer" }}
                      >
                        <ChevronLeft size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPlaying((p) => {
                            if (p) stopAgentSpeech();
                            return !p;
                          })
                        }
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.25rem",
                          padding: "0.2rem 0.58rem",
                          borderRadius: "5px",
                          border: `1px solid ${accent}`,
                          background: `${accent}28`,
                          color: "#FFFFFF",
                          fontSize: "0.6rem",
                          fontWeight: 800,
                          cursor: "pointer",
                        }}
                      >
                        {playing ? <Pause size={12} /> : <Play size={12} />}
                        <span>{playing ? "Pause" : "Play"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={turnIndex >= totalTurns - 1}
                        onClick={() => {
                          lastSpokenRef.current = "";
                          setTurnIndex((i) => Math.min(totalTurns - 1, i + 1));
                        }}
                        style={{ padding: "0.2rem 0.35rem", borderRadius: "5px", border: "1px solid rgba(255,255,255,0.16)", color: "#E4E4E7", background: "rgba(255,255,255,0.04)", cursor: "pointer" }}
                      >
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: "0.86rem", color: "#F1F5F9", lineHeight: 1.52 }}>
                    “{activeTurn.statement}”
                  </div>
                </div>

                {/* Speaker pills */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                  {session.turns.map((turn, idx) => {
                    const ag = agents.find((a) => a.agent_key === turn.agent_key);
                    const col = ag?.accent_color || "#8B5CF6";
                    return (
                      <button
                        key={`${turn.agent_key}-${idx}`}
                        type="button"
                        onClick={() => {
                          lastSpokenRef.current = "";
                          setTurnIndex(idx);
                        }}
                        style={{
                          padding: "0.22rem 0.55rem",
                          borderRadius: "999px",
                          border: `1px solid ${idx === turnIndex ? col : "rgba(255,255,255,0.12)"}`,
                          background: idx === turnIndex ? `${col}2B` : "rgba(255,255,255,0.03)",
                          color: idx === turnIndex ? "#FFFFFF" : "#A1A1AA",
                          fontSize: "0.6rem",
                          fontWeight: idx === turnIndex ? 800 : 600,
                          cursor: "pointer",
                        }}
                      >
                        {idx + 1}. {turn.speaker.split(" ")[0]}
                      </button>
                    );
                  })}
                </div>

                {/* Inline Proposed Decisions with 1-Click Lock & Task Handoff */}
                {session.proposed_decisions.length > 0 && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "0.55rem" }}>
                    {session.proposed_decisions.map((d, i) => {
                      const ownerAg = agents.find((a) => a.agent_key === d.owner_key);
                      const alreadyLocked = lockedDecisions.some((ld) => ld.title === d.title);
                      return (
                        <div
                          key={i}
                          style={{
                            padding: "0.58rem 0.72rem",
                            borderRadius: "8px",
                            background: alreadyLocked ? "rgba(16,185,129,0.09)" : "rgba(255,255,255,0.03)",
                            border: `1px solid ${alreadyLocked ? "rgba(52,211,153,0.45)" : "rgba(255,255,255,0.1)"}`,
                            display: "flex",
                            flexDirection: "column",
                            gap: "0.3rem",
                          }}
                        >
                          <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "#FFFFFF" }}>{d.title}</div>
                          <div style={{ fontSize: "0.62rem", color: "#94A3B8", lineHeight: 1.38 }}>{d.rationale}</div>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.35rem", marginTop: "auto", paddingTop: "0.25rem" }}>
                            <span style={{ fontSize: "0.56rem", color: ownerAg?.accent_color || "#67E8F9", fontWeight: 700 }}>
                              Owner: {ownerAg?.name || d.owner_key}
                            </span>
                            {alreadyLocked ? (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.2rem", fontSize: "0.58rem", color: "#6EE7B7", fontWeight: 800 }}>
                                <CheckCircle2 size={11} /> Locked
                              </span>
                            ) : (
                              <div style={{ display: "flex", gap: "0.28rem" }}>
                                <button
                                  type="button"
                                  disabled={Boolean(lockingKey)}
                                  onClick={() => void handleLockDecision(d, false)}
                                  style={{
                                    padding: "0.2rem 0.48rem",
                                    borderRadius: "5px",
                                    background: "rgba(16,185,129,0.16)",
                                    border: "1px solid rgba(52,211,153,0.5)",
                                    color: "#6EE7B7",
                                    fontSize: "0.56rem",
                                    fontWeight: 800,
                                    cursor: "pointer",
                                  }}
                                >
                                  Lock
                                </button>
                                <button
                                  type="button"
                                  disabled={Boolean(lockingKey)}
                                  onClick={() => void handleLockDecision(d, true)}
                                  style={{
                                    padding: "0.2rem 0.48rem",
                                    borderRadius: "5px",
                                    background: "rgba(34,211,238,0.18)",
                                    border: "1px solid #22D3EE",
                                    color: "#A5F3FC",
                                    fontSize: "0.56rem",
                                    fontWeight: 800,
                                    cursor: "pointer",
                                  }}
                                >
                                  + Task
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : null}
          </div>
        )}

        {tab === "discovery" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            {openDiscoveryMeeting ? (
              <form onSubmit={(e) => void handleSubmitDiscovery(e)} style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#E9D5FF" }}>
                  Stage 03 · {openDiscoveryMeeting.title}
                </div>
                {openDiscoveryMeeting.questions.map((q, idx) => (
                  <div key={q.id || idx} style={{ display: "flex", flexDirection: "column", gap: "0.22rem" }}>
                    <label style={{ fontSize: "0.68rem", color: "#CBD5E1", fontWeight: 700 }}>
                      {q.speaker}: {q.question}
                    </label>
                    <input
                      type="text"
                      placeholder="Your answer…"
                      value={discoveryAnswers[idx] || ""}
                      onChange={(e) => setDiscoveryAnswers((prev) => ({ ...prev, [idx]: e.target.value }))}
                      style={{
                        padding: "0.45rem 0.72rem",
                        borderRadius: "6px",
                        border: "1px solid rgba(255,255,255,0.16)",
                        background: "#090B12",
                        color: "#FFFFFF",
                        fontSize: "0.74rem",
                      }}
                    />
                  </div>
                ))}
                <button
                  type="submit"
                  disabled={discoveryBusy}
                  style={{
                    alignSelf: "flex-start",
                    padding: "0.48rem 0.95rem",
                    borderRadius: "6px",
                    background: "linear-gradient(90deg, #8B5CF6, #06B6D4)",
                    color: "#FFFFFF",
                    fontSize: "0.68rem",
                    fontWeight: 900,
                    cursor: "pointer",
                  }}
                >
                  {discoveryBusy ? "Saving…" : "Submit Discovery Answers →"}
                </button>
              </form>
            ) : (
              <div style={{ padding: "1.1rem", borderRadius: "8px", background: "rgba(255,255,255,0.03)", color: "#CBD5E1", fontSize: "0.76rem" }}>
                No open Discovery (`FIRST_MEETING`) questionnaire right now. Complete Research Lab approval first (or use Debate &amp; Ask Table to plan freely with your leads!).
              </div>
            )}
          </div>
        )}

        {tab === "ask" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
              {TABLE_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={askBusy}
                  onClick={() => void submitTableQuestion(p)}
                  style={{
                    padding: "0.2rem 0.55rem",
                    borderRadius: "999px",
                    border: "1px solid rgba(192,132,252,0.4)",
                    background: "rgba(139,92,246,0.12)",
                    color: "#E9D5FF",
                    fontSize: "0.58rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitTableQuestion(question);
              }}
              style={{ display: "flex", gap: "0.45rem" }}
            >
              <input
                type="text"
                placeholder="Ask the table (e.g. @Boopathi why PostgreSQL? or Ask about budget)…"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={askBusy}
                style={{
                  flex: 1,
                  padding: "0.5rem 0.8rem",
                  borderRadius: "7px",
                  border: "1px solid rgba(192,132,252,0.45)",
                  background: "#090B12",
                  color: "#FFFFFF",
                  fontSize: "0.76rem",
                }}
              />
              <button
                type="submit"
                disabled={askBusy || !question.trim()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  padding: "0.5rem 0.9rem",
                  borderRadius: "7px",
                  background: "linear-gradient(90deg, #A855F7, #06B6D4)",
                  color: "#FFFFFF",
                  fontSize: "0.68rem",
                  fontWeight: 900,
                  cursor: "pointer",
                }}
              >
                <Send size={12} />
                <span>{askBusy ? "Thinking…" : "Ask"}</span>
              </button>
            </form>
            {qaThread.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.42rem" }}>
                {qaThread.map((item) => {
                  const ag = agents.find((a) => a.agent_key === item.agent_key);
                  const col = ag?.accent_color || "#22D3EE";
                  return (
                    <div key={item.id} style={{ padding: "0.55rem 0.78rem", borderRadius: "7px", background: "rgba(255,255,255,0.04)", border: `1px solid ${col}44` }}>
                      <div style={{ fontSize: "0.62rem", color: "#E9D5FF", fontWeight: 700 }}>You: “{item.question}”</div>
                      <div style={{ fontSize: "0.74rem", color: "#F4F4F5", marginTop: "2px", lineHeight: 1.45 }}>
                        <strong style={{ color: col }}>{item.speaker}</strong> ({item.role}): {item.answer}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "decisions" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            {lockedDecisions.length === 0 ? (
              <div style={{ color: "#94A3B8", fontSize: "0.74rem", padding: "0.8rem" }}>
                No decisions locked yet. Open the Debate tab to lock decisions or assign tasks directly to specialists!
              </div>
            ) : (
              lockedDecisions.map((ld) => (
                <div
                  key={ld.id}
                  style={{
                    padding: "0.55rem 0.8rem",
                    borderRadius: "7px",
                    background: "rgba(16,185,129,0.08)",
                    border: "1px solid rgba(52,211,153,0.38)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.6rem",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#FFFFFF" }}>{ld.title}</div>
                    <div style={{ fontSize: "0.64rem", color: "#CBD5E1" }}>{ld.rationale}</div>
                  </div>
                  <span style={{ fontSize: "0.6rem", fontWeight: 800, color: "#6EE7B7", whiteSpace: "nowrap" }}>
                    Owner: {ld.owner_name}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
