import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileCode2,
  Loader2,
  MessageSquare,
  Mic,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Upload,
  XCircle,
} from "lucide-react";
import { gameApi } from "../api";
import { STATE_COLORS } from "../rooms";
import type { ProjectSnapshot } from "../types";

interface ControlCenterProps {
  snapshot: ProjectSnapshot;
  busy: boolean;
  onSubmitIdea: (idea: string, url: string, platforms: string[]) => Promise<void>;
  onApproveResearch: (notes: string) => Promise<void>;
  onAnswerMeeting: (meetingId: string, answers: { question: string; answer: string }[]) => Promise<void>;
  onApprovePlan: (notes: string) => Promise<void>;
  onUpdateTheme: (theme: string, change: string) => Promise<void>;
  onDevelop: () => Promise<void>;
  onFeedback: (type: string, message: string) => Promise<void>;
  onDeliver: (notes: string) => Promise<void>;
  onLifecycle: (action: "pause" | "resume" | "cancel" | "restart") => Promise<void>;
  onUpload: (file: File) => Promise<void>;
  onJumpToRoom: (roomKey: string) => void;
  onAssembleTeam: (hint: string) => Promise<void>;
  onExecuteTeamScript: (hint: string) => Promise<void>;
  onTalkToAgent: (agentKey: string) => void;
}

type TabKey = "overview" | "agents" | "workflow" | "prototype" | "quality" | "delivery";

export default function ControlCenter({
  snapshot,
  busy,
  onSubmitIdea,
  onApproveResearch,
  onAnswerMeeting,
  onApprovePlan,
  onUpdateTheme,
  onDevelop,
  onFeedback,
  onDeliver,
  onLifecycle,
  onUpload,
  onJumpToRoom,
  onAssembleTeam,
  onExecuteTeamScript,
  onTalkToAgent,
}: ControlCenterProps) {
  const { project, stages, agents, tasks, research, meetings, prototype, tests, builds, artifacts, events, team_topology, metrics, blackboard_count, latest_handoffs } = snapshot;
  const [tab, setTab] = useState<TabKey>("workflow");
  const [ideaText, setIdeaText] = useState(project.idea_text || "");
  const [refUrl, setRefUrl] = useState(project.reference_url || "");
  const [platforms, setPlatforms] = useState<string[]>(project.target_platforms || ["web", "saas"]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [fbType, setFbType] = useState("feature");
  const [fbMsg, setFbMsg] = useState("");
  const [previewVer, setPreviewVer] = useState<number>(prototype?.active_version || 1);
  const [listening, setListening] = useState(false);

  const [previewSrc, setPreviewSrc] = useState("");
  const activeMeeting = meetings.find((m) => m.meeting_type === "FIRST_MEETING" && m.status === "OPEN");
  const activeProtoVersion = previewVer || prototype?.active_version || 1;

  useEffect(() => {
    if (!prototype) {
      setPreviewSrc("");
      return;
    }
    let active = true;
    gameApi
      .getPreviewTicket(project.id, activeProtoVersion)
      .then((t) => {
        if (active) setPreviewSrc(`/api/projects/${project.id}/prototype/${activeProtoVersion}?preview_token=${encodeURIComponent(t.preview_token)}`);
      })
      .catch(() => {
        if (active) setPreviewSrc("");
      });
    return () => {
      active = false;
    };
  }, [project.id, activeProtoVersion, prototype]);

  // Optional Web Speech API voice input for Stage 01 Idea Discovery
  const startVoiceInput = () => {
    const SpeechRec = (window as unknown as Record<string, unknown>).SpeechRecognition ||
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
      const text = ev.results?.[0]?.[0]?.transcript || "";
      setIdeaText((prev) => (prev ? `${prev} ${text}` : text));
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  const togglePlatform = (p: string) => {
    setPlatforms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  const handleIdeaForm = async (e: FormEvent) => {
    e.preventDefault();
    if (ideaText.trim().length < 10) return;
    await onSubmitIdea(ideaText.trim(), refUrl.trim(), platforms.length ? platforms : ["web"]);
  };

  const handleMeetingSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeMeeting) return;
    const payload = activeMeeting.questions.map((q) => ({
      question: q.question,
      answer: answers[q.id]?.trim() || "Proceed with recommended studio best practices.",
    }));
    await onAnswerMeeting(activeMeeting.id, payload);
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: "workflow", label: "10-Stage Flow" },
    { key: "overview", label: "Overview" },
    { key: "agents", label: `Agents (${agents.length})` },
    { key: "prototype", label: `Prototype${prototype ? ` v${prototype.active_version}` : ""}` },
    { key: "quality", label: `QA & Builds (${tests.length})` },
    { key: "delivery", label: `Delivery (${artifacts.length})` },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#0A0A10", color: "#F4F4F5", overflow: "hidden" }}>
      {/* Top Project Status & Lifecycle Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
          padding: "0.9rem 1.25rem",
          borderBottom: "1px solid rgba(255,255,255,0.09)",
          background: "#0E0E16",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 900, letterSpacing: "0.02em" }}>{project.name}</h2>
            <span style={pill("#8B5CF6")}>{project.current_stage.replace(/_/g, " ")}</span>
            <span style={pill(project.status === "COMPLETED" ? "#10B981" : project.status === "PAUSED" ? "#F59E0B" : "#22D3EE")}>
              {project.status}
            </span>
            {project.git_commit_sha && <span style={pill("#64748B")}>git:{project.git_commit_sha}</span>}
          </div>
          <p style={{ fontSize: "0.74rem", color: "#A1A1AA", marginTop: "0.2rem" }}>
            Provider: <strong style={{ color: "#E4E4E7" }}>{project.provider_used}</strong> · Version:{" "}
            <strong style={{ color: "#E4E4E7" }}>v{project.current_version || 0}</strong> · Health:{" "}
            <strong style={{ color: project.health === "HEALTHY" ? "#34D399" : "#F59E0B" }}>{project.health}</strong>
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {project.status === "PAUSED" ? (
            <button type="button" disabled={busy} onClick={() => onLifecycle("resume")} style={btnMini("#10B981")}>
              <Play size={12} /> Resume
            </button>
          ) : (
            <button type="button" disabled={busy} onClick={() => onLifecycle("pause")} style={btnMini("#F59E0B")}>
              <Pause size={12} /> Pause
            </button>
          )}
          <button type="button" disabled={busy} onClick={() => onLifecycle("restart")} style={btnMini("#818CF8")}>
            <RotateCcw size={12} /> Restart
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div
        style={{
          display: "flex",
          gap: "0.35rem",
          padding: "0.55rem 1.25rem",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          overflowX: "auto",
          background: "#0C0C13",
        }}
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            style={{
              padding: "0.45rem 0.9rem",
              borderRadius: "6px",
              fontSize: "0.7rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
              background: tab === t.key ? "rgba(139, 92, 246, 0.25)" : "transparent",
              color: tab === t.key ? "#FFFFFF" : "#A1A1AA",
              border: `1px solid ${tab === t.key ? "#8B5CF6" : "rgba(255,255,255,0.08)"}`,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Main Scrollable Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "1.25rem" }}>
        {/* ── TAB: 10-STAGE WORKFLOW ───────────────────────────────────── */}
        {tab === "workflow" && (
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "1rem", maxWidth: "1100px", margin: "0 auto" }}>
            {/* Compact Stage Progress Ribbon */}
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              {stages.map((s) => {
                const col =
                  s.status === "COMPLETED"
                    ? "#10B981"
                    : s.status === "WAITING_APPROVAL"
                      ? "#F59E0B"
                      : s.status === "ACTIVE"
                        ? "#22D3EE"
                        : "#52525B";
                return (
                  <button
                    key={s.stage_key}
                    type="button"
                    onClick={() => onJumpToRoom(s.room_key)}
                    style={{
                      padding: "0.35rem 0.65rem",
                      borderRadius: "4px",
                      fontSize: "0.62rem",
                      fontWeight: 700,
                      background: "rgba(255,255,255,0.04)",
                      border: `1px solid ${col}`,
                      color: col,
                    }}
                  >
                    {s.title}
                  </button>
                );
              })}
            </div>

            {/* STAGE 01: IDEA DISCOVERY */}
            {project.current_stage === "IDEA_DISCOVERY" && (
              <div style={cardStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <Sparkles size={16} color="#C084FC" />
                  <h3 style={{ fontSize: "1rem", fontWeight: 800 }}>Stage 01 — Welcome to NEWSTARS</h3>
                </div>
                <p style={{ fontSize: "0.86rem", color: "#D4D4D8", marginBottom: "1rem" }}>
                  &ldquo;Welcome to NEWSTARS. Every great product starts with an idea. What are we building today?&rdquo;
                </p>
                <form onSubmit={handleIdeaForm} style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe your product idea, target users, and goals..."
                    value={ideaText}
                    onChange={(e) => setIdeaText(e.target.value)}
                    style={fieldStyle}
                  />
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                    <input
                      type="url"
                      placeholder="Optional reference URL (https://...)"
                      value={refUrl}
                      onChange={(e) => setRefUrl(e.target.value)}
                      style={{ ...fieldStyle, flex: 1, minWidth: "220px" }}
                    />
                    <button type="button" onClick={startVoiceInput} style={btnMini(listening ? "#EF4444" : "#22D3EE")}>
                      <Mic size={13} /> {listening ? "Listening…" : "Voice Input"}
                    </button>
                    <label style={{ ...btnMini("#A855F7"), cursor: "pointer" }}>
                      <Upload size={13} /> Upload Ref
                      <input
                        type="file"
                        hidden
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void onUpload(f);
                        }}
                      />
                    </label>
                  </div>
                  <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                    {["web", "saas", "android", "ai"].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePlatform(p)}
                        style={{
                          padding: "0.35rem 0.75rem",
                          borderRadius: "4px",
                          fontSize: "0.66rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          background: platforms.includes(p) ? "#8B5CF6" : "#18181F",
                          color: platforms.includes(p) ? "#FFFFFF" : "#A1A1AA",
                          border: "1px solid rgba(255,255,255,0.12)",
                        }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <button type="submit" disabled={busy} style={btnPrimary}>
                    {busy ? <Loader2 size={15} /> : <Sparkles size={15} />}
                    <span>Analyze Idea &amp; Dispatch Research Team</span>
                  </button>
                </form>
              </div>
            )}

            {/* STAGE 02: RESEARCH APPROVAL */}
            {project.current_stage === "RESEARCH" && research && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "0.4rem" }}>Stage 02 — {research.title}</h3>
                <p style={{ fontSize: "0.84rem", color: "#A1A1AA", marginBottom: "1rem" }}>{research.summary}</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem", marginBottom: "1rem" }}>
                  <div style={miniBox}><strong>Market Demand</strong><p>{research.sections.market_demand}</p></div>
                  <div style={miniBox}><strong>Feasibility</strong><p>{research.sections.technical_feasibility}</p></div>
                  <div style={miniBox}><strong>Revenue Paths</strong><ul>{(research.sections.revenue_opportunities || []).map((r) => <li key={r}>{r}</li>)}</ul></div>
                  <div style={miniBox}><strong>Key Risks</strong><ul>{(research.sections.risks || []).map((r) => <li key={r}>{r}</li>)}</ul></div>
                </div>
                <button type="button" disabled={busy} onClick={() => onApproveResearch("Approved via Control Center")} style={btnPrimary}>
                  <CheckCircle2 size={15} /> Approve Research &amp; Start First Meeting
                </button>
              </div>
            )}

            {/* STAGE 03: FIRST MEETING */}
            {project.current_stage === "FIRST_MEETING" && activeMeeting && (
              <div style={cardStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                  <MessageSquare size={16} color="#C084FC" />
                  <h3 style={{ fontSize: "1rem", fontWeight: 800 }}>{activeMeeting.title}</h3>
                </div>
                <form onSubmit={handleMeetingSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  {activeMeeting.questions.map((q) => (
                    <div key={q.id}>
                      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#22D3EE", marginBottom: "0.25rem" }}>
                        {q.speaker}
                      </div>
                      <div style={{ fontSize: "0.86rem", color: "#F4F4F5", marginBottom: "0.4rem" }}>{q.question}</div>
                      <input
                        type="text"
                        placeholder="Your answer (leave blank for recommended default)"
                        value={answers[q.id] || ""}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        style={fieldStyle}
                      />
                    </div>
                  ))}
                  <button type="submit" disabled={busy} style={btnPrimary}>
                    Complete Meeting &amp; Generate Strategy Plan
                  </button>
                </form>
              </div>
            )}

            {/* STAGE 04: STRATEGY & PLANNING APPROVAL */}
            {project.current_stage === "STRATEGY_PLANNING" && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "0.5rem" }}>Stage 04 — Strategy, PRD &amp; Architecture Plan</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem", marginBottom: "1rem" }}>
                  <div style={miniBox}>
                    <strong>User Stories</strong>
                    <ul>{(project.strategy_plan.user_stories || []).map((u) => <li key={u}>{u}</li>)}</ul>
                  </div>
                  <div style={miniBox}>
                    <strong>Development Roadmap</strong>
                    <ul>{(project.strategy_plan.roadmap || []).map((r) => <li key={r}>{r}</li>)}</ul>
                  </div>
                  <div style={miniBox}>
                    <strong>Security Architecture</strong>
                    <ul>{(project.strategy_plan.security_architecture || []).map((s) => <li key={s}>{s}</li>)}</ul>
                  </div>
                </div>
                <button type="button" disabled={busy} onClick={() => onApprovePlan("Development plan approved")} style={btnPrimary}>
                  <CheckCircle2 size={15} /> Approve Plan &amp; Build UI/UX Prototype
                </button>
              </div>
            )}

            {/* STAGE 05: UI/UX PROTOTYPE */}
            {project.current_stage === "UI_UX_PROTOTYPE" && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "0.5rem" }}>
                  Stage 05 — Interactive Prototype v{prototype?.active_version || 1} Ready
                </h3>
                <p style={{ fontSize: "0.84rem", color: "#A1A1AA", marginBottom: "0.9rem" }}>
                  Inspect your live prototype below or switch themes before kicking off full workspace code generation.
                </p>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.9rem" }}>
                  {["obsidian", "aurora", "amber", "light"].map((th) => (
                    <button key={th} type="button" disabled={busy} onClick={() => onUpdateTheme(th, `Switched theme to ${th}`)} style={btnMini("#E879F9")}>
                      Theme: {th}
                    </button>
                  ))}
                  <button type="button" disabled={busy} onClick={onDevelop} style={btnPrimary}>
                    <FileCode2 size={15} /> Approve Prototype &amp; Build Codebase + Run QA
                  </button>
                </div>
                {previewSrc && (
                  <iframe
                    title="Prototype preview"
                    src={previewSrc}
                    sandbox="allow-scripts"
                    style={{ width: "100%", height: "420px", border: "1px solid rgba(255,255,255,0.16)", borderRadius: "8px", background: "#09090B" }}
                  />
                )}
              </div>
            )}

            {/* STAGE 08 / 09: SECOND MEETING & CONTINUOUS FEEDBACK LOOP */}
            {(project.current_stage === "SECOND_MEETING" || project.current_stage === "CONTINUOUS_IMPROVEMENT") && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: "1rem", fontWeight: 800, marginBottom: "0.4rem" }}>
                  Stage 08 — &ldquo;Is this the product you imagined?&rdquo; (v{project.current_version})
                </h3>
                <p style={{ fontSize: "0.84rem", color: "#A1A1AA", marginBottom: "1rem" }}>
                  Review the latest build &amp; QA report, request improvements (creates a new version preserving prior versions),
                  or approve final delivery for verified downloadable artifacts.
                </p>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                  <select value={fbType} onChange={(e) => setFbType(e.target.value)} style={{ ...fieldStyle, width: "150px" }}>
                    <option value="feature">Feature Request</option>
                    <option value="change">Design Change</option>
                    <option value="bug">Bug Report</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Describe requested change or improvement..."
                    value={fbMsg}
                    onChange={(e) => setFbMsg(e.target.value)}
                    style={{ ...fieldStyle, flex: 1, minWidth: "240px" }}
                  />
                  <button
                    type="button"
                    disabled={busy || fbMsg.trim().length < 5}
                    onClick={async () => {
                      await onFeedback(fbType, fbMsg.trim());
                      setFbMsg("");
                    }}
                    style={btnMini("#22D3EE")}
                  >
                    Iterate → Build v{(project.current_version || 1) + 1}
                  </button>
                </div>
                <button type="button" disabled={busy} onClick={() => onDeliver("Final product approved by founder")} style={btnPrimary}>
                  <CheckCircle2 size={15} /> Approve Final Release &amp; Generate Downloads
                </button>
              </div>
            )}

            {/* STAGE 10: COMPLETED CELEBRATION */}
            {project.current_stage === "FINAL_DELIVERY" && project.status === "COMPLETED" && (
              <div style={{ ...cardStyle, borderColor: "#2DD4BF", background: "linear-gradient(135deg, rgba(45,212,191,0.12), rgba(139,92,246,0.12))" }}>
                <p style={{ fontSize: "0.66rem", fontWeight: 800, letterSpacing: "0.22em", color: "#2DD4BF", textTransform: "uppercase" }}>
                  Stage 10 Complete
                </p>
                <h3 style={{ fontSize: "1.4rem", fontWeight: 900, margin: "0.35rem 0 0.65rem" }}>
                  YOUR IDEA. OUR TEAM. YOUR PRODUCT. COMPLETED.
                </h3>
                <p style={{ fontSize: "0.86rem", color: "#D4D4D8", marginBottom: "1rem" }}>
                  {artifacts.length} verified artifacts packaged on disk (including your full source ZIP bundle).
                </p>
                <button type="button" onClick={() => setTab("delivery")} style={btnPrimary}>
                  <Download size={15} /> Open Downloads ({artifacts.length})
                </button>
              </div>
            )}

            {/* Live Event Feed */}
            <div style={cardStyle}>
              <h4 style={{ fontSize: "0.78rem", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#A1A1AA", marginBottom: "0.7rem" }}>
                Real-Time Event Ledger ({events.length})
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", maxHeight: "220px", overflowY: "auto" }}>
                {events.map((ev) => (
                  <div key={ev.id} style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", fontSize: "0.76rem", padding: "0.4rem 0.6rem", background: "rgba(255,255,255,0.03)", borderRadius: "4px" }}>
                    <span>
                      <strong style={{ color: "#22D3EE" }}>{ev.event_type}</strong> — {ev.message}
                    </span>
                    <span style={{ color: "#71717A", whiteSpace: "nowrap" }}>{new Date(ev.created_at).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB: OVERVIEW + DORA 5 / FLOW METRICS / BLACKBOARD ───────── */}
        {tab === "overview" && (
          <div style={{ maxWidth: "1100px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <div style={cardStyle}><span style={statLabel}>AI Agents</span><strong style={statVal}>{agents.length}</strong></div>
            <div style={cardStyle}><span style={statLabel}>Tasks Logged</span><strong style={statVal}>{tasks.length}</strong></div>
            <div style={cardStyle}><span style={statLabel}>Flow Efficiency</span><strong style={statVal}>{metrics ? `${metrics.flow.flow_efficiency_pct}%` : "0%"}</strong></div>
            <div style={cardStyle}><span style={statLabel}>Blackboard Packets</span><strong style={statVal}>{blackboard_count || 0}</strong></div>

            {metrics && (
              <>
                <div style={{ ...cardStyle, gridColumn: "1 / -1" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
                    <h4 style={{ fontSize: "0.86rem", fontWeight: 800 }}>DORA 5 &amp; Flow Framework Telemetry</h4>
                    <span style={pill(metrics.flow.wip_alerts.length > 0 ? "#F59E0B" : "#10B981")}>
                      {metrics.flow.wip_alerts.length > 0
                        ? `${metrics.flow.wip_alerts.length} WIP Alert(s)`
                        : `WIP Healthy (≤ ${metrics.flow.wip_limit_per_agent}/agent)`}
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "0.65rem" }}>
                    <div style={{ background: "rgba(255,255,255,0.03)", padding: "0.65rem", borderRadius: "6px" }}>
                      <span style={statLabel}>Deploy Freq (Builds)</span>
                      <div style={{ fontSize: "1.2rem", fontWeight: 900, color: "#22D3EE" }}>{metrics.dora.deployment_frequency}</div>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.03)", padding: "0.65rem", borderRadius: "6px" }}>
                      <span style={statLabel}>Avg Cycle Time</span>
                      <div style={{ fontSize: "1.2rem", fontWeight: 900, color: "#A78BFA" }}>{metrics.flow.avg_cycle_seconds}s</div>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.03)", padding: "0.65rem", borderRadius: "6px" }}>
                      <span style={statLabel}>Change Failure Rate</span>
                      <div style={{ fontSize: "1.2rem", fontWeight: 900, color: metrics.dora.change_failure_rate_pct > 0 ? "#F87171" : "#34D399" }}>
                        {metrics.dora.change_failure_rate_pct}%
                      </div>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.03)", padding: "0.65rem", borderRadius: "6px" }}>
                      <span style={statLabel}>Rework Rate</span>
                      <div style={{ fontSize: "1.2rem", fontWeight: 900, color: "#FBBF24" }}>{metrics.dora.deployment_rework_rate_pct}%</div>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.03)", padding: "0.65rem", borderRadius: "6px" }}>
                      <span style={statLabel}>QA Auto-Repairs</span>
                      <div style={{ fontSize: "1.2rem", fontWeight: 900, color: "#67E8F9" }}>{metrics.dora.auto_repairs_triggered}</div>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.03)", padding: "0.65rem", borderRadius: "6px" }}>
                      <span style={statLabel}>Active WIP Load</span>
                      <div style={{ fontSize: "1.2rem", fontWeight: 900, color: "#F4F4F5" }}>{metrics.flow.flow_load_wip}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", marginTop: "0.75rem", fontSize: "0.72rem", color: "#A1A1AA" }}>
                    <span>Features: <strong style={{ color: "#E4E4E7" }}>{metrics.flow.flow_distribution.features}</strong></span>
                    <span>Defects: <strong style={{ color: "#F87171" }}>{metrics.flow.flow_distribution.defects}</strong></span>
                    <span>Risks/QA: <strong style={{ color: "#FBBF24" }}>{metrics.flow.flow_distribution.risks}</strong></span>
                    <span>Debt/Infra: <strong style={{ color: "#67E8F9" }}>{metrics.flow.flow_distribution.debt}</strong></span>
                    {metrics.llm_routing && (
                      <span>
                        LLM Router: <strong style={{ color: "#A78BFA" }}>{metrics.llm_routing.active_provider}</strong>{" "}
                        (fast={metrics.llm_routing.fast}, strong={metrics.llm_routing.strong}, fallback={metrics.llm_routing.local_fallback}
                        {metrics.llm_routing.circuit_open ? " · CIRCUIT OPEN" : ""})
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}

            <div style={{ ...cardStyle, gridColumn: "1 / -1" }}>
              <h4 style={{ fontSize: "0.86rem", fontWeight: 800, marginBottom: "0.6rem" }}>Idea Analysis Board</h4>
              <p style={{ fontSize: "0.84rem", color: "#D4D4D8", marginBottom: "0.5rem" }}>
                {project.idea_analysis?.problem_statement || "Submit an idea in Stage 01 to populate the board."}
              </p>
              <p style={{ fontSize: "0.82rem", color: "#A1A1AA" }}>{project.idea_analysis?.proposed_solution}</p>
            </div>

            {latest_handoffs && latest_handoffs.length > 0 && (
              <div style={{ ...cardStyle, gridColumn: "1 / -1" }}>
                <h4 style={{ fontSize: "0.86rem", fontWeight: 800, marginBottom: "0.6rem" }}>
                  Structured Blackboard Handoffs (Latest {latest_handoffs.length} of {blackboard_count || latest_handoffs.length})
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {latest_handoffs.map((pkt) => (
                    <div key={pkt.packet_id} style={{ padding: "0.48rem 0.65rem", borderRadius: "6px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", fontSize: "0.74rem" }}>
                      <strong style={{ color: "#22D3EE" }}>{pkt.phase}</strong>{" "}
                      <span style={{ color: "#A78BFA" }}>({pkt.from_agent} → {pkt.to_agent})</span> — {pkt.objective}{" "}
                      {pkt.route === "fast_track" && <span style={pill("#F59E0B")}>fast_track</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB: 13 AI AGENTS & DYNAMIC SDLC TEAM TOPOLOGY ──────────── */}
        {tab === "agents" && (
          <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {team_topology && (
              <div style={{ ...cardStyle, borderColor: "rgba(139, 92, 246, 0.45)", background: "linear-gradient(135deg, rgba(139,92,246,0.1), rgba(6,182,212,0.08))" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.65rem" }}>
                  <div>
                    <span style={pill("#A855F7")}>Dynamic SDLC Team Topology</span>
                    <h3 style={{ fontSize: "1.08rem", fontWeight: 900, marginTop: "0.35rem" }}>{team_topology.label}</h3>
                    <p style={{ fontSize: "0.76rem", color: "#67E8F9", fontWeight: 700, marginTop: "0.15rem" }}>
                      {team_topology.methodology} · {team_topology.cadence}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", alignItems: "flex-start" }}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onAssembleTeam(project.idea_text || project.name)}
                      style={btnMini("#A855F7")}
                    >
                      Re-Assemble Squad
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onExecuteTeamScript(project.idea_text || project.name)}
                      style={btnMini("#10B981")}
                    >
                      Execute Real-Time SDLC Script
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: "0.78rem", color: "#D4D4D8", marginBottom: "0.7rem", lineHeight: 1.5 }}>
                  {team_topology.rationale}
                </p>
                <div style={{ fontSize: "0.68rem", color: "#A1A1AA", marginBottom: "0.45rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  Core Squad ({team_topology.core_squad.length}) · On-Call ({team_topology.supporting_specialists.length}) · Independent SOP Handoffs ({team_topology.sop_pipeline.length})
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                  {team_topology.sop_pipeline.map((ph) => (
                    <span key={ph.phase} style={{ fontSize: "0.62rem", padding: "0.24rem 0.52rem", borderRadius: "4px", background: "rgba(9,9,13,0.65)", border: "1px solid rgba(255,255,255,0.12)", color: "#E4E4E7" }}>
                      <strong>{ph.phase}:</strong> {ph.lead} → {ph.reviewer}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.85rem" }}>
              {agents.map((ag) => {
                const col = STATE_COLORS[ag.state] || "#94A3B8";
                const squadMember = team_topology?.core_squad.find((m) => m.agent_key === ag.agent_key);
                return (
                  <div key={ag.agent_key} style={cardStyle}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem", gap: "0.4rem" }}>
                      <strong style={{ fontSize: "0.92rem" }}>{ag.name}</strong>
                      <span style={pill(col)}>{ag.state.replace(/_/g, " ")}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.4rem" }}>
                      <span style={{ fontSize: "0.72rem", color: ag.accent_color, fontWeight: 700 }}>{ag.role_title}</span>
                      {squadMember ? (
                        <span style={pill("#10B981")}>Core · {squadMember.track}</span>
                      ) : (
                        <span style={pill("#64748B")}>On-Call</span>
                      )}
                    </div>
                    <p style={{ fontSize: "0.78rem", color: "#A1A1AA", marginBottom: "0.6rem" }}>
                      {squadMember?.responsibility || ag.role_description}
                    </p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.7rem", color: "#71717A" }}>
                      <span>Room: {ag.current_room}</span>
                      <div style={{ display: "flex", gap: "0.65rem" }}>
                        <button type="button" onClick={() => onTalkToAgent(ag.agent_key)} style={{ color: ag.accent_color, fontWeight: 800 }}>
                          Talk to {ag.name.split(" ")[0]}
                        </button>
                        <button type="button" onClick={() => onJumpToRoom(ag.current_room)} style={{ color: "#22D3EE", fontWeight: 700 }}>
                          Locate →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── TAB: PROTOTYPE SANDBOX ───────────────────────────────────── */}
        {tab === "prototype" && (
          <div style={{ maxWidth: "1100px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            {prototype ? (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                    {prototype.versions.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setPreviewVer(v.version_number)}
                        style={btnMini(activeProtoVersion === v.version_number ? "#22D3EE" : "#71717A")}
                      >
                        v{v.version_number} ({v.theme})
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (previewSrc) window.open(previewSrc, "_blank", "noopener,noreferrer");
                    }}
                    disabled={!previewSrc}
                    style={btnMini("#A855F7")}
                  >
                    <ExternalLink size={12} /> Open Fullscreen
                  </button>
                </div>
                {previewSrc && (
                  <iframe
                    title={`Prototype v${activeProtoVersion}`}
                    src={previewSrc}
                    sandbox="allow-scripts"
                    style={{ width: "100%", height: "540px", border: "1px solid rgba(255,255,255,0.16)", borderRadius: "8px", background: "#09090B" }}
                  />
                )}
              </>
            ) : (
              <div style={cardStyle}>Approve Stage 04 Strategy &amp; Planning to generate your interactive prototype.</div>
            )}
          </div>
        )}

        {/* ── TAB: QA & BUILDS ─────────────────────────────────────────── */}
        {tab === "quality" && (
          <div style={{ maxWidth: "1100px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {tests.map((te) => (
              <div key={te.id} style={cardStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                  <strong>{te.suite_name}</strong>
                  <span style={pill(te.status === "PASSED" ? "#10B981" : "#EF4444")}>
                    {te.status} · {te.passed_count} passed / {te.failed_count} failed
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", marginBottom: "0.75rem" }}>
                  {te.checks.map((c) => (
                    <div key={c.name} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem" }}>
                      {c.passed ? <CheckCircle2 size={14} color="#10B981" /> : c.detail ? <XCircle size={14} color="#EF4444" /> : <ShieldAlert size={14} color="#F59E0B" />}
                      <strong>{c.name}:</strong>
                      <span style={{ color: "#A1A1AA" }}>{c.detail}</span>
                    </div>
                  ))}
                </div>
                <pre style={{ fontSize: "0.72rem", background: "#060609", padding: "0.75rem", borderRadius: "6px", overflowX: "auto", color: "#A1A1AA" }}>
                  {te.evidence_log}
                </pre>
              </div>
            ))}
            {builds.map((b) => (
              <div key={b.id} style={cardStyle}>
                <strong>Build v{b.version_number} — git:{b.git_commit_sha || "local"}</strong>
                <pre style={{ marginTop: "0.5rem", fontSize: "0.72rem", background: "#060609", padding: "0.75rem", borderRadius: "6px", overflowX: "auto", color: "#22D3EE" }}>
                  {b.log_output}
                </pre>
              </div>
            ))}
            {tests.length === 0 && builds.length === 0 && (
              <div style={cardStyle}>No workspace builds or QA test executions yet.</div>
            )}
          </div>
        )}

        {/* ── TAB: DELIVERY ARTIFACTS ──────────────────────────────────── */}
        {tab === "delivery" && (
          <div style={{ maxWidth: "1100px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.85rem" }}>
            {artifacts.map((art) => (
              <div key={art.id} style={cardStyle}>
                <span style={pill("#2DD4BF")}>{art.artifact_type}</span>
                <h4 style={{ fontSize: "0.9rem", fontWeight: 800, margin: "0.55rem 0 0.25rem" }}>{art.title}</h4>
                <p style={{ fontSize: "0.72rem", color: "#71717A", marginBottom: "0.85rem" }}>
                  {art.filename} · {(art.size_bytes / 1024).toFixed(1)} KB
                </p>
                <button
                  type="button"
                  onClick={() => void gameApi.downloadArtifact(project.id, art.id, art.filename)}
                  style={btnPrimary}
                >
                  <Download size={14} /> Download Real File
                </button>
              </div>
            ))}
            {artifacts.length === 0 && (
              <div style={cardStyle}>Approve Stage 10 Final Delivery to generate verified downloadable artifacts and your ZIP bundle.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: "#12121B",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "8px",
  padding: "1.1rem",
};

const miniBox: React.CSSProperties = {
  background: "#0B0B11",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "6px",
  padding: "0.8rem",
  fontSize: "0.78rem",
  lineHeight: 1.55,
  color: "#D4D4D8",
};

const fieldStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.65rem 0.85rem",
  borderRadius: "6px",
  border: "1px solid rgba(255,255,255,0.14)",
  background: "#0A0A0F",
  color: "#F4F4F5",
  fontSize: "0.84rem",
  outline: "none",
};

const statLabel: React.CSSProperties = {
  display: "block",
  fontSize: "0.62rem",
  textTransform: "uppercase",
  letterSpacing: "0.14em",
  color: "#A1A1AA",
};

const statVal: React.CSSProperties = {
  display: "block",
  fontSize: "2rem",
  fontWeight: 900,
  color: "#22D3EE",
  marginTop: "0.25rem",
};

const btnPrimary: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.45rem",
  padding: "0.65rem 1.15rem",
  borderRadius: "6px",
  background: "linear-gradient(90deg, #8B5CF6, #06B6D4)",
  color: "#FFFFFF",
  fontSize: "0.72rem",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  width: "fit-content",
};

const btnMini = (color: string): React.CSSProperties => ({
  display: "inline-flex",
  alignItems: "center",
  gap: "0.35rem",
  padding: "0.4rem 0.75rem",
  borderRadius: "5px",
  border: `1px solid ${color}`,
  background: "rgba(255,255,255,0.04)",
  color,
  fontSize: "0.68rem",
  fontWeight: 700,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
});

const pill = (color: string): React.CSSProperties => ({
  fontSize: "0.58rem",
  fontWeight: 800,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  padding: "2px 8px",
  borderRadius: "999px",
  border: `1px solid ${color}`,
  color,
  background: "rgba(255,255,255,0.03)",
});
