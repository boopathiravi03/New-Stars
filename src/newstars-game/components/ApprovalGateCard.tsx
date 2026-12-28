import { CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
import type { ProjectSnapshot } from "../types";

interface ApprovalGateCardProps {
  snapshot: ProjectSnapshot;
  busy: boolean;
  onApproveResearch: (notes: string) => Promise<void>;
  onApprovePlan: (notes: string) => Promise<void>;
  onDevelop: () => Promise<void>;
  onDeliver: (notes: string) => Promise<void>;
  onOpenControl: () => void;
}

/**
 * Evidence-first inline HITL approval card rendered right inside Play Mode.
 * Prevents context switching out of the 3D Virtual Office for approval gates.
 */
export default function ApprovalGateCard({
  snapshot,
  busy,
  onApproveResearch,
  onApprovePlan,
  onDevelop,
  onDeliver,
  onOpenControl,
}: ApprovalGateCardProps) {
  const { project, stages, research, prototype, tests } = snapshot;
  const waitingStage = stages.find((s) => s.status === "WAITING_APPROVAL");
  if (!waitingStage) return null;

  const isRelease = waitingStage.stage_key === "SECOND_MEETING";
  const latestTest = tests[0];

  let evidenceTitle = waitingStage.title;
  let evidenceBody = waitingStage.summary || "Ready for founder review.";
  let evidenceMeta: string[] = [];
  let actionLabel = "Approve & Advance";
  let onApprove: () => Promise<void> = async () => {};

  if (waitingStage.stage_key === "RESEARCH") {
    evidenceTitle = "Gate · Market & Feasibility Research";
    evidenceBody = research?.summary || evidenceBody;
    evidenceMeta = (research?.sections.risks || []).slice(0, 2).map((r) => `Risk: ${r}`);
    actionLabel = "Approve Research → Open Meeting";
    onApprove = () => onApproveResearch("Approved inline from Play Mode");
  } else if (waitingStage.stage_key === "STRATEGY_PLANNING") {
    evidenceTitle = "Gate · PRD, Schema & Architecture";
    evidenceBody = `${project.strategy_plan.user_stories?.length || 0} user stories and security controls ready.`;
    evidenceMeta = (project.strategy_plan.security_architecture || []).slice(0, 2);
    actionLabel = "Approve Plan → Build Prototype";
    onApprove = () => onApprovePlan("Approved inline from Play Mode");
  } else if (waitingStage.stage_key === "UI_UX_PROTOTYPE") {
    evidenceTitle = `Gate · Interactive Prototype v${prototype?.active_version || 1}`;
    evidenceBody = "Multi-screen prototype generated and versioned in sandbox.";
    evidenceMeta = [`Active version: v${prototype?.active_version || 1}`, "Ready for isolated code generation"];
    actionLabel = "Approve Prototype → Build Code";
    onApprove = () => onDevelop();
  } else if (waitingStage.stage_key === "SECOND_MEETING") {
    evidenceTitle = `Gate · Final Release Approval (v${project.current_version || 1})`;
    evidenceBody = latestTest
      ? `QA ${latestTest.status}: ${latestTest.passed_count} passed, ${latestTest.failed_count} failed.`
      : "Inspect build evidence before packaging final release.";
    evidenceMeta = latestTest ? latestTest.checks.slice(0, 2).map((c) => `${c.passed ? "PASS" : "FAIL"}: ${c.name}`) : [];
    actionLabel = "Approve Final Release & Package ZIP";
    onApprove = () => onDeliver("Approved inline from Play Mode");
  } else {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Inline approval gate"
      style={{
        position: "absolute",
        bottom: "72px",
        left: "14px",
        width: "min(365px, calc(100vw - 28px))",
        background: "rgba(15, 13, 20, 0.94)",
        border: `1px solid ${isRelease ? "#F59E0B" : "rgba(245, 158, 11, 0.55)"}`,
        borderRadius: "10px",
        padding: "0.85rem 0.95rem",
        backdropFilter: "blur(16px)",
        boxShadow: "0 16px 40px rgba(0, 0, 0, 0.6), 0 0 22px rgba(245, 158, 11, 0.14)",
        zIndex: 15,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", marginBottom: "0.4rem" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.58rem", fontWeight: 800, letterSpacing: "0.14em", color: "#FBBF24", textTransform: "uppercase" }}>
          <ShieldAlert size={12} /> {isRelease ? "ESCALATE · HITL GATE" : "CONFIRM · HITL GATE"}
        </span>
        <span style={{ fontSize: "0.54rem", fontWeight: 700, color: "#A1A1AA", textTransform: "uppercase" }}>
          Evidence First
        </span>
      </div>

      <div style={{ fontSize: "0.84rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.3rem" }}>
        {evidenceTitle}
      </div>
      <p style={{ fontSize: "0.73rem", color: "#D4D4D8", lineHeight: 1.45, marginBottom: evidenceMeta.length ? "0.45rem" : "0.65rem" }}>
        {evidenceBody}
      </p>

      {evidenceMeta.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem", marginBottom: "0.65rem" }}>
          {evidenceMeta.map((line) => (
            <div key={line} style={{ fontSize: "0.64rem", color: "#A1A1AA", display: "flex", gap: "0.35rem", alignItems: "center" }}>
              <Sparkles size={10} color="#F59E0B" style={{ flexShrink: 0 }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{line}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
        <button
          type="button"
          disabled={busy}
          onClick={() => void onApprove()}
          style={{
            flex: 1,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.35rem",
            padding: "0.45rem 0.7rem",
            borderRadius: "6px",
            background: "linear-gradient(90deg, #F59E0B, #10B981)",
            color: "#09090B",
            fontSize: "0.62rem",
            fontWeight: 900,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          <CheckCircle2 size={12} /> {busy ? "Working…" : actionLabel}
        </button>
        <button
          type="button"
          onClick={onOpenControl}
          style={{
            padding: "0.45rem 0.65rem",
            borderRadius: "6px",
            border: "1px solid rgba(255,255,255,0.2)",
            background: "rgba(255,255,255,0.06)",
            color: "#E4E4E7",
            fontSize: "0.6rem",
            fontWeight: 700,
            textTransform: "uppercase",
          }}
        >
          Review
        </button>
      </div>
    </div>
  );
}
