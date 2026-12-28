import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { MessageSquare, RotateCcw, Save, Sparkles, X } from "lucide-react";
import { gameApi } from "../api";
import {
  ACCESSORY_OPTIONS,
  APPEARANCE_PRESETS,
  EXPRESSION_OPTIONS,
  HAIR_OPTIONS,
  HAIR_SWATCHES,
  OUTFIT_OPTIONS,
  OUTFIT_SWATCHES,
  SKIN_SWATCHES,
  getAgentAppearance,
  getAgentMeta,
} from "../characterCatalog";
import { STATE_COLORS } from "../rooms";
import type { AgentAppearanceConfig, AgentInfo, ProjectSnapshot } from "../types";
import GlbCharacterModel from "./GlbCharacterModel";
import StylizedBot3D from "./StylizedBot3D";

interface CharacterStudioModalProps {
  projectId: string;
  agents: AgentInfo[];
  initialAgent: AgentInfo;
  onClose: () => void;
  onTalk: (agent: AgentInfo) => void;
  onSnapshotUpdated: (snapshot: ProjectSnapshot) => void;
}

/**
 * Interactive 3D Character Selection & Customization Studio.
 * Displays a live rotating 3D preview of the selected specialist, their role,
 * personality, skills, activity, department, preset switcher, granular part
 * customizer, optional GLB/GLTF URL, Save (persists in backend), and Talk CTA.
 * Changing a character model NEVER alters its AI identity or responsibilities.
 */
export default function CharacterStudioModal({
  projectId,
  agents,
  initialAgent,
  onClose,
  onTalk,
  onSnapshotUpdated,
}: CharacterStudioModalProps) {
  const [activeKey, setActiveKey] = useState(initialAgent.agent_key);
  const agent = agents.find((a) => a.agent_key === activeKey) || initialAgent;
  const meta = getAgentMeta(agent.agent_key);
  const [draft, setDraft] = useState<AgentAppearanceConfig>(() => getAgentAppearance(agent));
  const [previewPose, setPreviewPose] = useState<"idle" | "walk" | "talk" | "work">("talk");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [err, setErr] = useState("");

  const selectAgent = (ag: AgentInfo) => {
    setActiveKey(ag.agent_key);
    setDraft(getAgentAppearance(ag));
    setStatusMsg("");
    setErr("");
  };

  const handleSave = async () => {
    setSaving(true);
    setErr("");
    setStatusMsg("");
    try {
      const res = await gameApi.updateAgentAppearance(projectId, agent.agent_key, draft);
      onSnapshotUpdated(res.snapshot);
      setStatusMsg(`Saved ${agent.name}'s 3D character model!`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to save character appearance");
    } finally {
      setSaving(false);
    }
  };

  const stateColor = STATE_COLORS[agent.state] || "#94A3B8";
  const proceduralPreview = (
    <StylizedBot3D
      config={draft}
      state={previewPose === "work" ? "WORKING" : previewPose === "talk" ? "COLLABORATING" : "IDLE"}
      walking={previewPose === "walk"}
      talking={previewPose === "talk"}
      enableLod={false}
    />
  );

  return (
    <div
      role="dialog"
      aria-label="Character Selection & Customization Studio"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(5, 6, 12, 0.78)",
        backdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 60,
      }}
    >
      <div
        style={{
          width: "min(1080px, 96vw)",
          height: "min(700px, 90vh)",
          background: "#0C0D15",
          border: `1px solid ${agent.accent_color}55`,
          borderRadius: "14px",
          boxShadow: "0 28px 70px rgba(0,0,0,0.7)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0.8rem 1.1rem",
            borderBottom: "1px solid rgba(255,255,255,0.09)",
            background: "#10121C",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
            <Sparkles size={16} color={agent.accent_color} />
            <span style={{ fontSize: "0.78rem", fontWeight: 900, letterSpacing: "0.1em", textTransform: "uppercase", color: "#F4F4F5" }}>
              AI Character Studio
            </span>
            <span style={{ fontSize: "0.66rem", color: "#94A3B8" }}>
              Customize 3D models without changing AI identity or role
            </span>
          </div>
          <button type="button" onClick={onClose} aria-label="Close character studio" style={{ color: "#94A3B8", padding: "4px", cursor: "pointer" }}>
            <X size={18} />
          </button>
        </div>

        {/* Agent Quick Strip */}
        <div
          style={{
            display: "flex",
            gap: "0.35rem",
            overflowX: "auto",
            padding: "0.55rem 1rem",
            borderBottom: "1px solid rgba(255,255,255,0.07)",
            background: "#0B0C14",
            flexShrink: 0,
          }}
        >
          {agents.map((ag) => {
            const on = ag.agent_key === agent.agent_key;
            return (
              <button
                key={ag.agent_key}
                type="button"
                onClick={() => selectAgent(ag)}
                style={{
                  padding: "0.3rem 0.65rem",
                  borderRadius: "999px",
                  border: `1px solid ${on ? ag.accent_color : "rgba(255,255,255,0.12)"}`,
                  background: on ? `${ag.accent_color}28` : "rgba(255,255,255,0.03)",
                  color: on ? "#FFFFFF" : "#A1A1AA",
                  fontSize: "0.62rem",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                }}
              >
                {ag.name.split(" ")[0]}
              </button>
            );
          })}
        </div>

        {/* Body: 3D Preview + Role Info (left) | Customization Controls (right) */}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "minmax(300px, 1fr) minmax(340px, 1.15fr)", overflow: "hidden" }}>
          {/* Left: Live 3D Character Stage & Profile */}
          <div style={{ display: "flex", flexDirection: "column", borderRight: "1px solid rgba(255,255,255,0.08)", overflowY: "auto" }}>
            <div style={{ position: "relative", height: "340px", background: "radial-gradient(circle at 50% 42%, rgba(56,189,248,0.18), #0B0D14 72%)", flexShrink: 0 }}>
              <Canvas camera={{ position: [0, 1.35, 3.1], fov: 38 }} dpr={[1, 1.75]}>
                <ambientLight intensity={0.85} />
                <hemisphereLight args={["#E0F2FE", "#1E293B", 0.9]} />
                <directionalLight position={[4, 6, 5]} intensity={1.35} color="#FFF7E6" />
                <pointLight position={[-3, 2, -2]} intensity={8} color={agent.accent_color} />
                <group position={[0, -0.78, 0]}>
                  {draft.glb_url ? (
                    <GlbCharacterModel
                      url={draft.glb_url}
                      state={previewPose === "work" ? "WORKING" : previewPose === "talk" ? "COLLABORATING" : "IDLE"}
                      walking={previewPose === "walk"}
                      heightScale={draft.height_scale}
                      fallback={proceduralPreview}
                    />
                  ) : (
                    proceduralPreview
                  )}
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
                    <circleGeometry args={[0.72, 32]} />
                    <meshStandardMaterial color="#181B26" roughness={0.65} metalness={0.35} />
                  </mesh>
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
                    <ringGeometry args={[0.66, 0.72, 32]} />
                    <meshBasicMaterial color={agent.accent_color} />
                  </mesh>
                </group>
                <OrbitControls enablePan={false} minDistance={1.9} maxDistance={4.8} target={[0, 0.12, 0]} />
              </Canvas>

              {/* Animation Preview Toggle Chips */}
              <div style={{ position: "absolute", bottom: "10px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "4px" }}>
                {(["idle", "walk", "talk", "work"] as const).map((pose) => (
                  <button
                    key={pose}
                    type="button"
                    onClick={() => setPreviewPose(pose)}
                    style={{
                      padding: "0.2rem 0.55rem",
                      borderRadius: "999px",
                      fontSize: "0.56rem",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      background: previewPose === pose ? agent.accent_color : "rgba(10,12,20,0.85)",
                      color: previewPose === pose ? "#09090B" : "#CBD5E1",
                      border: `1px solid ${previewPose === pose ? agent.accent_color : "rgba(255,255,255,0.18)"}`,
                      cursor: "pointer",
                    }}
                  >
                    {pose}
                  </button>
                ))}
              </div>
            </div>

            {/* Agent Identity, Personality, Skills & Status */}
            <div style={{ padding: "0.95rem 1.1rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                <div>
                  <h2 style={{ fontSize: "1.05rem", fontWeight: 900, color: "#FFFFFF", margin: 0 }}>{agent.name}</h2>
                  <div style={{ fontSize: "0.68rem", fontWeight: 700, color: agent.accent_color }}>{agent.role_title}</div>
                </div>
                <span
                  style={{
                    fontSize: "0.56rem",
                    fontWeight: 800,
                    padding: "0.2rem 0.55rem",
                    borderRadius: "999px",
                    color: stateColor,
                    border: `1px solid ${stateColor}66`,
                    background: `${stateColor}18`,
                  }}
                >
                  {agent.state.replace(/_/g, " ")}
                </span>
              </div>
              <div style={{ fontSize: "0.64rem", color: "#94A3B8" }}>
                <strong style={{ color: "#E2E8F0" }}>Department:</strong> {meta.department}
              </div>
              <div style={{ fontSize: "0.7rem", color: "#D4D4D8", lineHeight: 1.45 }}>
                <strong style={{ color: "#FFFFFF" }}>Personality:</strong> {meta.personality}
              </div>
              <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
                {meta.skills.map((sk) => (
                  <span
                    key={sk}
                    style={{
                      fontSize: "0.56rem",
                      fontWeight: 700,
                      padding: "0.18rem 0.5rem",
                      borderRadius: "999px",
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "#E2E8F0",
                    }}
                  >
                    {sk}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onTalk(agent);
                }}
                style={{
                  marginTop: "0.35rem",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.4rem",
                  padding: "0.52rem 0.9rem",
                  borderRadius: "8px",
                  background: `linear-gradient(90deg, ${agent.accent_color}, #06B6D4)`,
                  color: "#09090B",
                  fontSize: "0.66rem",
                  fontWeight: 900,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  cursor: "pointer",
                }}
              >
                <MessageSquare size={13} /> Talk / Interact with {agent.name.split(" ")[0]}
              </button>
            </div>
          </div>

          {/* Right: Character Presets & Part Customization */}
          <div style={{ padding: "1rem 1.15rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.85rem" }} className="nsg-chat-scroll">
            <div>
              <div style={secLabel}>Quick Model Presets</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "0.4rem" }}>
                {APPEARANCE_PRESETS.map((p) => {
                  const active = draft.model_preset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setDraft({ ...p.config, model_preset: p.id, glb_url: draft.glb_url || "" })}
                      style={{
                        textAlign: "left",
                        padding: "0.45rem 0.55rem",
                        borderRadius: "8px",
                        border: `1px solid ${active ? agent.accent_color : "rgba(255,255,255,0.12)"}`,
                        background: active ? `${agent.accent_color}22` : "rgba(255,255,255,0.03)",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontSize: "0.64rem", fontWeight: 800, color: "#FFFFFF" }}>{p.label}</div>
                      <div style={{ fontSize: "0.52rem", color: "#94A3B8", lineHeight: 1.28, marginTop: "2px" }}>{p.tagline}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
              <label style={fieldWrap}>
                <span style={secLabel}>Hairstyle</span>
                <select
                  value={draft.hair_style}
                  onChange={(e) => setDraft({ ...draft, hair_style: e.target.value as AgentAppearanceConfig["hair_style"] })}
                  style={selectStyle}
                >
                  {HAIR_OPTIONS.map((h) => (
                    <option key={h.id} value={h.id}>{h.label}</option>
                  ))}
                </select>
              </label>
              <label style={fieldWrap}>
                <span style={secLabel}>Outfit Style</span>
                <select
                  value={draft.outfit_style}
                  onChange={(e) => setDraft({ ...draft, outfit_style: e.target.value as AgentAppearanceConfig["outfit_style"] })}
                  style={selectStyle}
                >
                  {OUTFIT_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </label>
              <label style={fieldWrap}>
                <span style={secLabel}>Accessory</span>
                <select
                  value={draft.accessory}
                  onChange={(e) => setDraft({ ...draft, accessory: e.target.value as AgentAppearanceConfig["accessory"] })}
                  style={selectStyle}
                >
                  {ACCESSORY_OPTIONS.map((a) => (
                    <option key={a.id} value={a.id}>{a.label}</option>
                  ))}
                </select>
              </label>
              <label style={fieldWrap}>
                <span style={secLabel}>Expression</span>
                <select
                  value={draft.expression}
                  onChange={(e) => setDraft({ ...draft, expression: e.target.value as AgentAppearanceConfig["expression"] })}
                  style={selectStyle}
                >
                  {EXPRESSION_OPTIONS.map((ex) => (
                    <option key={ex.id} value={ex.id}>{ex.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {/* Swatches */}
            <div>
              <span style={secLabel}>Skin Tone</span>
              <div style={swatchRow}>
                {SKIN_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Skin ${c}`}
                    onClick={() => setDraft({ ...draft, skin_tone: c })}
                    style={swatchStyle(c, draft.skin_tone === c)}
                  />
                ))}
              </div>
            </div>
            <div>
              <span style={secLabel}>Hair Color</span>
              <div style={swatchRow}>
                {HAIR_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Hair ${c}`}
                    onClick={() => setDraft({ ...draft, hair_color: c })}
                    style={swatchStyle(c, draft.hair_color === c)}
                  />
                ))}
              </div>
            </div>
            <div>
              <span style={secLabel}>Outfit Primary Color</span>
              <div style={swatchRow}>
                {OUTFIT_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Outfit ${c}`}
                    onClick={() => setDraft({ ...draft, outfit_color: c })}
                    style={swatchStyle(c, draft.outfit_color === c)}
                  />
                ))}
              </div>
            </div>

            {/* Body Proportions */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <label style={fieldWrap}>
                <span style={secLabel}>Height ({Math.round(draft.height_scale * 100)}%)</span>
                <input
                  type="range"
                  min={0.85}
                  max={1.15}
                  step={0.01}
                  value={draft.height_scale}
                  onChange={(e) => setDraft({ ...draft, height_scale: parseFloat(e.target.value) })}
                />
              </label>
              <label style={fieldWrap}>
                <span style={secLabel}>Build ({Math.round(draft.width_scale * 100)}%)</span>
                <input
                  type="range"
                  min={0.88}
                  max={1.15}
                  step={0.01}
                  value={draft.width_scale}
                  onChange={(e) => setDraft({ ...draft, width_scale: parseFloat(e.target.value) })}
                />
              </label>
            </div>

            {/* Optional Custom GLB/GLTF Model URL */}
            <label style={fieldWrap}>
              <span style={secLabel}>Optional Custom GLB / GLTF Model URL</span>
              <input
                type="url"
                placeholder="https://example.com/model.glb (leave empty for stylized 3D character)"
                value={draft.glb_url || ""}
                onChange={(e) => setDraft({ ...draft, glb_url: e.target.value })}
                style={selectStyle}
              />
            </label>

            {statusMsg && <div style={{ fontSize: "0.66rem", color: "#6EE7B7", fontWeight: 700 }}>{statusMsg}</div>}
            {err && <div style={{ fontSize: "0.66rem", color: "#FCA5A5" }}>{err}</div>}

            <div style={{ display: "flex", gap: "0.5rem", marginTop: "auto", paddingTop: "0.4rem" }}>
              <button
                type="button"
                onClick={() => setDraft({ ...meta.defaultAppearance })}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  padding: "0.5rem 0.85rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.18)",
                  background: "rgba(255,255,255,0.05)",
                  color: "#E4E4E7",
                  fontSize: "0.64rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                <RotateCcw size={13} /> Reset Default
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                style={{
                  flex: 1,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.4rem",
                  padding: "0.5rem 0.9rem",
                  borderRadius: "8px",
                  background: "linear-gradient(90deg, #10B981, #06B6D4)",
                  color: "#09090B",
                  fontSize: "0.66rem",
                  fontWeight: 900,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  cursor: saving ? "wait" : "pointer",
                }}
              >
                <Save size={13} /> {saving ? "Saving…" : "Save Character Model"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const secLabel: React.CSSProperties = {
  display: "block",
  fontSize: "0.55rem",
  fontWeight: 800,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: "#94A3B8",
  marginBottom: "0.3rem",
};

const fieldWrap: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
};

const selectStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.42rem 0.58rem",
  borderRadius: "7px",
  border: "1px solid rgba(255,255,255,0.16)",
  background: "#07080E",
  color: "#F4F4F5",
  fontSize: "0.7rem",
  fontFamily: "inherit",
};

const swatchRow: React.CSSProperties = {
  display: "flex",
  gap: "0.38rem",
  flexWrap: "wrap",
};

const swatchStyle = (color: string, active: boolean): React.CSSProperties => ({
  width: "22px",
  height: "22px",
  borderRadius: "50%",
  background: color,
  border: active ? "2px solid #FFFFFF" : "1px solid rgba(255,255,255,0.28)",
  boxShadow: active ? "0 0 0 2px #22D3EE" : "none",
  cursor: "pointer",
});
