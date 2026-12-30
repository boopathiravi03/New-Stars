import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Download, FileUp, Hammer, Play, ShieldCheck, Sparkles } from "lucide-react";
import { gameApi } from "../api";
import type { ArtifactInfo, BotGateInfo } from "../types";

interface BotActionWidgetProps {
  projectId: string;
  agentKey: string;
  gate: BotGateInfo;
  artifacts: ArtifactInfo[];
  onCompleted: (summaryMsg: string) => Promise<void>;
  onNavigateToAgent?: (agentKey: string, roomKey: string) => void;
}

const PLATFORMS = ["web", "saas", "mobile", "ai", "api"];

/**
 * Inline Generative UI widget rendered right inside a bot's chat drawer so the
 * founder uploads abstracts, approves gates, answers meetings, previews prototypes,
 * triggers builds/QA, and downloads final ZIPs directly through human-to-human chat.
 */
export default function BotActionWidget({
  projectId,
  agentKey,
  gate,
  artifacts,
  onCompleted,
  onNavigateToAgent,
}: BotActionWidgetProps) {
  const widget = gate.widget;
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [brief, setBrief] = useState("");
  const [url, setUrl] = useState("");
  const [plats, setPlats] = useState<string[]>(widget?.platforms || ["web", "saas"]);
  const [uploadedName, setUploadedName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [theme, setTheme] = useState("obsidian");
  const [previewSrc, setPreviewSrc] = useState("");
  const previewVer = widget?.version || 1;

  useEffect(() => {
    if (widget?.type !== "prototype_picker") return;
    let active = true;
    gameApi
      .getPreviewTicket(projectId, previewVer)
      .then((t) => {
        if (active) setPreviewSrc(`/api/projects/${projectId}/prototype/${previewVer}?preview_token=${encodeURIComponent(t.preview_token)}`);
      })
      .catch(() => {
        if (active) setPreviewSrc("");
      });
    return () => {
      active = false;
    };
  }, [projectId, previewVer, widget?.type]);

  if (!widget) return null;

  const run = async (fn: () => Promise<unknown>, doneMsg: string) => {
    setBusy(true);
    setErr("");
    try {
      await fn();
      await onCompleted(doneMsg);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const handleFilePick = async (file: File | undefined) => {
    if (!file) return;
    setUploadedName(file.name);
    const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
    const autoExtractable = [".txt", ".md", ".json"].includes(ext);
    const hasBrief = brief.trim().length >= 10;
    const msg = autoExtractable || hasBrief
      ? `Uploaded "${file.name}" and processed your project abstract.`
      : `Attached "${file.name}". Because ${ext || "this file"} is binary/visual, add a quick 1-sentence summary above and click **Submit & Start** so I can extract requirements and unlock the next specialist.`;
    await run(
      () => gameApi.uploadFile(projectId, file, brief.trim(), true),
      msg
    );
  };

  const togglePlat = (p: string) => {
    setPlats((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  return (
    <div
      style={{
        flexShrink: 0,
        margin: "0 0.75rem 0.45rem",
        padding: "0.7rem 0.8rem",
        borderRadius: "10px",
        background: gate.is_done
          ? "rgba(16, 185, 129, 0.08)"
          : gate.is_blocked
            ? "rgba(245, 158, 11, 0.1)"
            : "rgba(139, 92, 246, 0.1)",
        border: `1px solid ${
          gate.is_done
            ? "rgba(52, 211, 153, 0.38)"
            : gate.is_blocked
              ? "rgba(245, 158, 11, 0.45)"
              : "rgba(139, 92, 246, 0.42)"
        }`,
        display: "flex",
        flexDirection: "column",
        gap: "0.48rem",
        maxHeight: "230px",
        overflowY: "auto",
      }}
      className="nsg-chat-scroll"
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.4rem" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.62rem", fontWeight: 800, color: gate.is_done ? "#6EE7B7" : gate.is_blocked ? "#FCD34D" : "#C4B5FD", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          <Sparkles size={11} /> {widget.title}
        </span>
        <span style={{ fontSize: "0.52rem", fontWeight: 700, color: "#A1A1AA" }}>
          Step {gate.step}/{gate.total_steps}
        </span>
      </div>

      {widget.subtitle && (
        <p style={{ fontSize: "0.68rem", color: "#D4D4D8", lineHeight: 1.4 }}>{widget.subtitle}</p>
      )}
      {widget.summary && (
        <p style={{ fontSize: "0.68rem", color: "#D4D4D8", lineHeight: 1.4 }}>{widget.summary}</p>
      )}

      {/* 0. PREREQUISITE FLOW REDIRECT (user walked ahead to a later specialist!) */}
      {widget.type === "redirect" && widget.target_agent_key && (
        <button
          type="button"
          onClick={() => onNavigateToAgent?.(widget.target_agent_key || "ceo", widget.target_room_key || "reception")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.32rem",
            padding: "0.38rem 0.72rem",
            borderRadius: "6px",
            background: "linear-gradient(90deg, #F59E0B, #06B6D4)",
            color: "#09090B",
            fontSize: "0.62rem",
            fontWeight: 900,
            letterSpacing: "0.04em",
            cursor: "pointer",
          }}
        >
          Go to {(widget.target_name || "Specialist").split(" ")[0]} in {widget.target_room_label || "previous room"} →
        </button>
      )}

      {/* 0b. CEO WELCOME / KICKOFF */}
      {widget.type === "confirm_vision" && !gate.is_done && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void run(
              () => gameApi.agentGateAction(projectId, agentKey, "confirm_ceo_vision"),
              "Kickoff confirmed! Next meet **Sarika** (Co-Founder) right beside Siva inside the CEO Cabin."
            )
          }
          style={primaryBtn(!busy)}
        >
          <CheckCircle2 size={12} /> {busy ? "Starting…" : "Start Project & Meet Sarika →"}
        </button>
      )}

      {/* 0c. CO-FOUNDER VISION ALIGNMENT */}
      {widget.type === "confirm_cofounder" && !gate.is_done && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void run(
              () => gameApi.agentGateAction(projectId, agentKey, "confirm_cofounder"),
              "Vision aligned with Sarika! Next head to **02 · Discovery** to share or upload your project abstract with Sakthi."
            )
          }
          style={primaryBtn(!busy)}
        >
          <CheckCircle2 size={12} /> {busy ? "Aligning…" : "Confirm Vision & Go to Discovery →"}
        </button>
      )}

      {/* 1. IDEA / PROJECT ABSTRACT UPLOAD */}
      {widget.type === "idea_upload" && !gate.is_done && (
        <>
          <textarea
            rows={2}
            placeholder="Describe your project abstract or idea (or attach a file below)..."
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            style={inputStyle}
          />
          <input
            type="url"
            placeholder="Optional reference URL (https://...)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            style={inputStyle}
          />
          <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
            {PLATFORMS.map((p) => {
              const on = plats.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlat(p)}
                  style={{
                    padding: "0.18rem 0.5rem",
                    borderRadius: "999px",
                    fontSize: "0.56rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    background: on ? "#8B5CF6" : "rgba(255,255,255,0.06)",
                    color: on ? "#FFF" : "#A1A1AA",
                    border: `1px solid ${on ? "#A78BFA" : "rgba(255,255,255,0.14)"}`,
                  }}
                >
                  {p}
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.md,.txt,.png,.jpg,.jpeg,.webp,.json"
              style={{ display: "none" }}
              onChange={(e) => void handleFilePick(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              style={secondaryBtn}
            >
              <FileUp size={12} /> {uploadedName ? `Uploaded: ${uploadedName}` : "Upload Abstract / File"}
            </button>
            <button
              type="button"
              disabled={busy || brief.trim().length < 10}
              onClick={() =>
                void run(
                  () => gameApi.submitIdea(projectId, brief.trim(), url.trim(), plats.length ? plats : ["web"]),
                  "Project brief submitted! Requirements and Research generated."
                )
              }
              style={primaryBtn(brief.trim().length >= 10 && !busy)}
            >
              <Play size={11} /> {busy ? "Working…" : "Submit & Start"}
            </button>
          </div>
        </>
      )}

      {/* 2. APPROVE RESEARCH */}
      {widget.type === "approve_research" && !gate.is_done && (
        <>
          {(widget.risks || []).map((r) => (
            <div key={r} style={{ fontSize: "0.62rem", color: "#FCD34D" }}>• Risk: {r}</div>
          ))}
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(
                () => gameApi.approveResearch(projectId, true, "Approved inline in chat"),
                "Research approved! Discovery Meeting is now open."
              )
            }
            style={primaryBtn(!busy)}
          >
            <CheckCircle2 size={12} /> {busy ? "Approving…" : "Approve Research → Open Meeting"}
          </button>
        </>
      )}

      {/* 3. MEETING Q&A */}
      {widget.type === "meeting_qa" && !gate.is_done && (
        <>
          {(widget.questions || []).slice(0, 4).map((q) => (
            <div key={q.id} style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
              <label style={{ fontSize: "0.6rem", color: "#CBD5E1", fontWeight: 700 }}>{q.question}</label>
              <input
                type="text"
                placeholder="Type your answer..."
                value={answers[q.id] || ""}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                style={inputStyle}
              />
            </div>
          ))}
          <button
            type="button"
            disabled={busy || !widget.meeting_id}
            onClick={() =>
              void run(
                () =>
                  gameApi.submitMeetingAnswers(
                    projectId,
                    widget.meeting_id || "",
                    (widget.questions || []).map((q) => ({
                      question: q.question,
                      answer: answers[q.id]?.trim() || "Proceed with recommended best practices.",
                    }))
                  ),
                "Discovery answers saved! Strategy Plan & PRD generated."
              )
            }
            style={primaryBtn(!busy && Boolean(widget.meeting_id))}
          >
            <CheckCircle2 size={12} /> {busy ? "Saving…" : "Submit Meeting Answers"}
          </button>
        </>
      )}

      {/* 4. APPROVE ARCHITECTURE & PLAN */}
      {widget.type === "approve_plan" && !gate.is_done && (
        <>
          {(widget.security || []).map((s) => (
            <div key={s} style={{ fontSize: "0.62rem", color: "#6EE7B7" }}>✓ {s}</div>
          ))}
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(
                () => gameApi.approvePlan(projectId, true, "Approved inline in chat"),
                "Architecture approved! Interactive prototype generated."
              )
            }
            style={primaryBtn(!busy)}
          >
            <CheckCircle2 size={12} /> {busy ? "Generating…" : "Approve Plan → Build Prototype"}
          </button>
        </>
      )}

      {/* 5. CONFIRM DATABASE SCHEMA */}
      {widget.type === "confirm_schema" && !gate.is_done && (
        <>
          {(widget.tables || []).map((t) => (
            <div key={t} style={{ fontSize: "0.62rem", color: "#67E8F9", fontFamily: "ui-monospace, monospace" }}>{t}</div>
          ))}
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(
                () => gameApi.agentGateAction(projectId, agentKey, "confirm_schema"),
                "Database schema confirmed!"
              )
            }
            style={primaryBtn(!busy)}
          >
            <CheckCircle2 size={12} /> {busy ? "Confirming…" : "Confirm Schema"}
          </button>
        </>
      )}

      {/* 6. PROTOTYPE THEME PICKER & APPROVAL */}
      {widget.type === "prototype_picker" && !gate.is_done && (
        <>
          <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
            {(widget.themes || ["obsidian", "aurora", "amber", "light"]).map((th) => (
              <button
                key={th}
                type="button"
                disabled={busy}
                onClick={() => {
                  setTheme(th);
                  void run(
                    () => gameApi.updatePrototype(projectId, th, `Switched theme to ${th} inside chat`),
                    `Prototype updated to ${th} theme.`
                  );
                }}
                style={{
                  ...secondaryBtn,
                  borderColor: theme === th ? "#E879F9" : "rgba(255,255,255,0.16)",
                }}
              >
                {th}
              </button>
            ))}
          </div>
          {previewSrc && (
            <iframe
              title="Inline Prototype Preview"
              src={previewSrc}
              sandbox="allow-scripts"
              style={{ width: "100%", height: "120px", border: "1px solid rgba(255,255,255,0.16)", borderRadius: "6px", background: "#09090B" }}
            />
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(
                () => gameApi.agentGateAction(projectId, agentKey, "approve_prototype"),
                "Prototype approved! Ready for engineering build."
              )
            }
            style={primaryBtn(!busy)}
          >
            <CheckCircle2 size={12} /> {busy ? "Saving…" : "Approve Prototype"}
          </button>
        </>
      )}

      {/* 7. BUILD WORKSPACE */}
      {widget.type === "run_build" && !gate.is_done && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void run(
              () => gameApi.develop(projectId),
              "Workspace built, Git checkpoint committed, and parallel QA checks executed!"
            )
          }
          style={primaryBtn(!busy)}
        >
          <Hammer size={12} /> {busy ? "Building…" : "Build Workspace & Commit Git"}
        </button>
      )}

      {/* 8. RUN QA CHECKS */}
      {widget.type === "run_qa" && !gate.is_done && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void run(
              () => gameApi.agentGateAction(projectId, agentKey, "run_qa"),
              "Automated QA & Security checks executed."
            )
          }
          style={primaryBtn(!busy)}
        >
          <Play size={12} /> {busy ? "Running…" : "Run 6 Automated Checks"}
        </button>
      )}

      {/* 9. APPROVE SECURITY AUDIT */}
      {widget.type === "approve_security" && !gate.is_done && (
        <>
          {(widget.checks || []).map((c) => (
            <div key={c} style={{ fontSize: "0.62rem", color: "#6EE7B7" }}>✓ {c}</div>
          ))}
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(
                () => gameApi.agentGateAction(projectId, agentKey, "approve_security"),
                "Security audit signed off!"
              )
            }
            style={primaryBtn(!busy)}
          >
            <ShieldCheck size={12} /> {busy ? "Signing off…" : "Sign Off Security Audit"}
          </button>
        </>
      )}

      {/* 10. FINAL DELIVERY & INLINE DOWNLOADS */}
      {widget.type === "final_delivery" && !gate.is_done && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void run(
              () => gameApi.deliver(projectId, true, "Approved inline inside Tariq's chat"),
              "Final release approved and verified ZIP packaged!"
            )
          }
          style={primaryBtn(!busy)}
        >
          <CheckCircle2 size={12} /> {busy ? "Packaging…" : "Approve Release & Package ZIP"}
        </button>
      )}

      {widget.type === "downloads_ready" && artifacts.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.28rem" }}>
          {artifacts.slice(0, 6).map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => void gameApi.downloadArtifact(projectId, a.id, a.filename)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.3rem 0.5rem",
                borderRadius: "6px",
                background: "rgba(255,255,255,0.06)",
                fontSize: "0.62rem",
                color: "#67E8F9",
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
                width: "100%",
              }}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.title}</span>
              <Download size={12} style={{ flexShrink: 0 }} />
            </button>
          ))}
        </div>
      )}

      {err && <div style={{ fontSize: "0.62rem", color: "#FCA5A5" }}>{err}</div>}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.4rem 0.58rem",
  borderRadius: "6px",
  border: "1px solid rgba(255,255,255,0.16)",
  background: "#07070B",
  color: "#F4F4F5",
  fontSize: "0.72rem",
  fontFamily: "inherit",
  outline: "none",
};

const secondaryBtn: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.32rem",
  padding: "0.32rem 0.6rem",
  borderRadius: "6px",
  border: "1px solid rgba(255,255,255,0.2)",
  background: "rgba(255,255,255,0.06)",
  color: "#E4E4E7",
  fontSize: "0.6rem",
  fontWeight: 700,
  cursor: "pointer",
};

const primaryBtn = (enabled: boolean): React.CSSProperties => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.32rem",
  padding: "0.34rem 0.7rem",
  borderRadius: "6px",
  background: enabled ? "linear-gradient(90deg, #10B981, #06B6D4)" : "#27272A",
  color: enabled ? "#09090B" : "#71717A",
  fontSize: "0.6rem",
  fontWeight: 900,
  letterSpacing: "0.04em",
  cursor: enabled ? "pointer" : "not-allowed",
});
