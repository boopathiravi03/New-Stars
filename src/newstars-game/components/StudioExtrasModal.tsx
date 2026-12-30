import { useEffect, useState } from "react";
import { Activity, Code2, ExternalLink, GitBranch, Loader2, Monitor, RefreshCw, Smartphone, Users, X } from "lucide-react";
import { gameApi } from "../api";

type HubTab = "standup" | "preview" | "telemetry" | "github";

interface StudioExtrasModalProps {
  projectId: string;
  projectName: string;
  initialTab?: HubTab;
  onStandupDone?: () => void;
  onClose: () => void;
}

export default function StudioExtrasModal({
  projectId,
  projectName,
  initialTab = "standup",
  onStandupDone,
  onClose,
}: StudioExtrasModalProps) {
  const [tab, setTab] = useState<HubTab>(initialTab);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Standup state
  const [topic, setTopic] = useState("Align MVP scope, architecture, and next milestone");
  const [standup, setStandup] = useState<Awaited<ReturnType<typeof gameApi.runStandup>> | null>(null);

  // Preview state
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof gameApi.getWorkspacePreview>> | null>(null);
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [selectedFile, setSelectedFile] = useState<string>("");

  // Telemetry & Real-Time Infra Probe state
  const [telemetryData, setTelemetryData] = useState<Awaited<ReturnType<typeof gameApi.getTelemetry>> | null>(null);
  const [liveHealth, setLiveHealth] = useState<Awaited<ReturnType<typeof gameApi.healthLive>> | null>(null);
  const [probing, setProbing] = useState(false);

  const runLiveProbe = () => {
    setProbing(true);
    gameApi
      .healthLive()
      .then(setLiveHealth)
      .catch((err) => setError(err instanceof Error ? err.message : "Live DB check failed"))
      .finally(() => setProbing(false));
  };

  // GitHub export state (token kept strictly in component state & cleared right after request)
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("newstars-export");
  const [token, setToken] = useState("");
  const [exportResult, setExportResult] = useState<Awaited<ReturnType<typeof gameApi.exportToGithub>> | null>(null);

  const switchTab = (next: HubTab) => {
    setError("");
    setTab(next);
    if (next === "preview") {
      setBusy(true);
      gameApi
        .getWorkspacePreview(projectId)
        .then((res) => {
          setPreview(res);
          if (res.files.length > 0 && !selectedFile) {
            setSelectedFile(res.files[0].path);
          }
        })
        .catch((err) => setError(err instanceof Error ? err.message : "Failed to load preview"))
        .finally(() => setBusy(false));
    } else if (next === "telemetry") {
      setBusy(true);
      runLiveProbe();
      gameApi
        .getTelemetry(projectId)
        .then(setTelemetryData)
        .catch((err) => setError(err instanceof Error ? err.message : "Failed to load telemetry"))
        .finally(() => setBusy(false));
    }
  };

  useEffect(() => {
    if (initialTab === "preview") {
      gameApi
        .getWorkspacePreview(projectId)
        .then((res) => setPreview(res))
        .catch(() => {});
    } else if (initialTab === "telemetry") {
      runLiveProbe();
      gameApi
        .getTelemetry(projectId)
        .then(setTelemetryData)
        .catch(() => {});
    }
  }, [initialTab, projectId]);

  const handleRunStandup = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await gameApi.runStandup(projectId, topic);
      setStandup(res);
      onStandupDone?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Standup failed");
    } finally {
      setBusy(false);
    }
  };

  const handleExportGithub = async () => {
    if (!owner.trim() || !repo.trim()) {
      setError("Enter both GitHub owner and repository name.");
      return;
    }
    setBusy(true);
    setError("");
    const ephemeral = token;
    try {
      const res = await gameApi.exportToGithub(projectId, {
        repo_owner: owner.trim(),
        repo_name: repo.trim(),
        branch: branch.trim() || "newstars-export",
        github_token: ephemeral,
      });
      setExportResult(res);
      setToken(""); // clear immediately
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setBusy(false);
    }
  };

  const activeFileObj = preview?.files.find((f) => f.path === selectedFile) || preview?.files[0] || null;

  return (
    <div
      role="dialog"
      aria-label="NEWSTARS Studio Hub"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        background: "rgba(5, 6, 12, 0.78)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        style={{
          width: "min(980px, 96vw)",
          height: "min(720px, 90vh)",
          background: "#0F1019",
          border: "1px solid rgba(139, 92, 246, 0.42)",
          borderRadius: "12px",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 28px 70px rgba(0,0,0,0.65)",
          color: "#F4F4F5",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0.85rem 1.1rem",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            background: "#131422",
          }}
        >
          <div>
            <div style={{ fontSize: "0.6rem", fontWeight: 800, letterSpacing: "0.18em", color: "#22D3EE", textTransform: "uppercase" }}>
              Studio Hub · {projectName}
            </div>
            <div style={{ fontSize: "0.9rem", fontWeight: 800, color: "#FFFFFF" }}>
              Standup · Live Preview · AI Telemetry · GitHub Export
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Studio Hub"
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.16)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#E4E4E7",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "0.4rem", padding: "0.65rem 1.1rem", borderBottom: "1px solid rgba(255,255,255,0.08)", flexWrap: "wrap" }}>
          {(
            [
              ["standup", "Standup", <Users key="i" size={14} />],
              ["preview", "Live Preview", <Code2 key="i" size={14} />],
              ["telemetry", "Live DB & Memory", <Activity key="i" size={14} />],
              ["github", "GitHub Export", <GitBranch key="i" size={14} />],
            ] as const
          ).map(([k, label, icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => switchTab(k)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                padding: "0.45rem 0.85rem",
                borderRadius: "999px",
                fontSize: "0.7rem",
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                background: tab === k ? "linear-gradient(135deg, #8B5CF6, #06B6D4)" : "rgba(255,255,255,0.05)",
                border: tab === k ? "1px solid rgba(255,255,255,0.4)" : "1px solid rgba(255,255,255,0.12)",
                color: "#FFFFFF",
                cursor: "pointer",
              }}
            >
              {icon}
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "1.1rem", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          {error && (
            <div style={{ padding: "0.65rem 0.85rem", borderRadius: "8px", background: "rgba(239,68,68,0.16)", border: "1px solid rgba(239,68,68,0.38)", color: "#FCA5A5", fontSize: "0.8rem" }}>
              {error}
            </div>
          )}

          {tab === "standup" && (
            <>
              <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Enter standup topic…"
                  style={{ flex: 1, minWidth: "240px", padding: "0.6rem 0.8rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.16)", background: "#0A0B12", color: "#FFFFFF", fontSize: "0.84rem" }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleRunStandup}
                  style={{ padding: "0.6rem 1.1rem", borderRadius: "8px", background: "linear-gradient(90deg, #8B5CF6, #06B6D4)", color: "#FFFFFF", fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", display: "inline-flex", alignItems: "center", gap: "0.4rem", cursor: "pointer" }}
                >
                  {busy ? <Loader2 size={14} className="animate-spin" /> : <Users size={14} />}
                  <span>Call Standup</span>
                </button>
              </div>
              {standup && (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  <div style={{ padding: "0.75rem 0.9rem", borderRadius: "8px", background: "rgba(34,211,238,0.08)", border: "1px solid rgba(34,211,238,0.3)", fontSize: "0.82rem" }}>
                    <strong>Summary ({standup.provider}):</strong> {standup.summary}
                  </div>
                  {standup.turns.map((t, i) => (
                    <div key={i} style={{ padding: "0.65rem 0.85rem", borderRadius: "8px", background: "#161826", border: "1px solid rgba(255,255,255,0.08)" }}>
                      <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "#C084FC", marginBottom: "0.2rem" }}>
                        {t.speaker} <span style={{ color: "#94A3B8", fontWeight: 600 }}>· {t.role}</span>
                      </div>
                      <div style={{ fontSize: "0.82rem", color: "#E4E4E7", lineHeight: 1.5 }}>{t.statement}</div>
                    </div>
                  ))}
                  {standup.action_items.length > 0 && (
                    <div style={{ padding: "0.75rem 0.9rem", borderRadius: "8px", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.3)" }}>
                      <div style={{ fontSize: "0.66rem", fontWeight: 800, color: "#34D399", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "0.35rem" }}>
                        Action Items (saved to Conference transcript)
                      </div>
                      <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.8rem", color: "#D1FAE5", lineHeight: 1.55 }}>
                        {standup.action_items.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {tab === "preview" && (
            busy && !preview ? (
              <div style={{ color: "#94A3B8", fontSize: "0.82rem" }}>Loading preview…</div>
            ) : (
              <>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                  <div style={{ fontSize: "0.72rem", color: "#94A3B8" }}>
                    Source: <strong style={{ color: "#22D3EE" }}>{preview?.source_kind || "none"}</strong> · Storage: <strong>{preview?.storage.mode || "local"}</strong>
                  </div>
                  <div style={{ display: "flex", gap: "0.35rem" }}>
                    <button type="button" onClick={() => setViewport("desktop")} style={{ padding: "0.3rem 0.65rem", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.16)", background: viewport === "desktop" ? "#8B5CF6" : "transparent", color: "#fff", fontSize: "0.66rem", display: "inline-flex", alignItems: "center", gap: "0.3rem", cursor: "pointer" }}>
                      <Monitor size={12} /> Desktop
                    </button>
                    <button type="button" onClick={() => setViewport("mobile")} style={{ padding: "0.3rem 0.65rem", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.16)", background: viewport === "mobile" ? "#8B5CF6" : "transparent", color: "#fff", fontSize: "0.66rem", display: "inline-flex", alignItems: "center", gap: "0.3rem", cursor: "pointer" }}>
                      <Smartphone size={12} /> Mobile
                    </button>
                  </div>
                </div>
                {preview?.preview_html ? (
                  <div style={{ display: "flex", justifyContent: "center", background: "#06070D", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.12)", padding: "0.5rem", minHeight: "280px" }}>
                    <iframe
                      title="Live App Preview"
                      sandbox="allow-scripts"
                      srcDoc={preview.preview_html}
                      style={{ width: viewport === "mobile" ? "375px" : "100%", height: "300px", border: "none", borderRadius: "6px", background: "#FFFFFF" }}
                    />
                  </div>
                ) : (
                  <div style={{ padding: "1.1rem", borderRadius: "8px", background: "#161826", color: "#A1A1AA", fontSize: "0.82rem" }}>
                    No generated prototype or workspace HTML yet. Finish Design Studio or Development Floor to preview live here.
                  </div>
                )}
                {preview && preview.files.length > 0 && (
                  <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: "0.65rem", minHeight: "190px" }}>
                    <div style={{ background: "#0A0B12", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)", overflowY: "auto", maxHeight: "220px", padding: "0.35rem" }}>
                      {preview.files.map((f) => (
                        <button
                          key={f.path}
                          type="button"
                          onClick={() => setSelectedFile(f.path)}
                          style={{ width: "100%", textAlign: "left", padding: "0.35rem 0.5rem", borderRadius: "5px", background: activeFileObj?.path === f.path ? "rgba(139,92,246,0.28)" : "transparent", color: "#E4E4E7", fontSize: "0.7rem", fontFamily: "monospace", cursor: "pointer" }}
                        >
                          {f.path}
                        </button>
                      ))}
                    </div>
                    <pre style={{ margin: 0, padding: "0.65rem", borderRadius: "8px", background: "#0A0B12", border: "1px solid rgba(255,255,255,0.1)", color: "#BAE6FD", fontSize: "0.7rem", overflow: "auto", maxHeight: "220px" }}>
                      {activeFileObj?.content || ""}
                    </pre>
                  </div>
                )}
              </>
            )
          )}

          {tab === "telemetry" && (
            busy && !telemetryData && !liveHealth ? (
              <div style={{ color: "#94A3B8", fontSize: "0.82rem" }}>Running live database &amp; telemetry checks…</div>
            ) : (
              <>
                {/* Real-Time Live Connections Card (pings Neon, pgvector, Upstash Redis & Backblaze B2) */}
                <div style={{ padding: "0.85rem 0.95rem", borderRadius: "10px", background: "#141625", border: `1px solid ${liveHealth?.all_ok ? "rgba(16,185,129,0.45)" : "rgba(245,158,11,0.45)"}` }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.65rem" }}>
                    <div>
                      <div style={{ fontSize: "0.64rem", fontWeight: 800, color: liveHealth?.all_ok ? "#34D399" : "#FBBF24", letterSpacing: "0.14em", textTransform: "uppercase" }}>
                        Real-Time Connections {liveHealth ? (liveHealth.all_ok ? "· All Core Services Connected" : "· Attention Needed") : ""}
                      </div>
                      {liveHealth && (
                        <div style={{ fontSize: "0.66rem", color: "#94A3B8", marginTop: "2px" }}>
                          Checked {new Date(liveHealth.checked_at).toLocaleTimeString()}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={probing}
                      onClick={runLiveProbe}
                      style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", padding: "0.35rem 0.72rem", borderRadius: "999px", border: "1px solid rgba(34,211,238,0.45)", background: "rgba(34,211,238,0.12)", color: "#67E8F9", fontSize: "0.64rem", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", cursor: "pointer" }}
                    >
                      <RefreshCw size={12} className={probing ? "animate-spin" : ""} />
                      <span>{probing ? "Checking…" : "Check Live Now"}</span>
                    </button>
                  </div>
                  {liveHealth && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))", gap: "0.55rem" }}>
                      {[
                        {
                          title: "Database",
                          ok: liveHealth.checks.database.ok,
                          value: liveHealth.checks.database.engine.toUpperCase(),
                          sub: liveHealth.checks.database.ok
                            ? `${liveHealth.checks.database.latency_ms ?? 0}ms · ${liveHealth.checks.database.counts?.projects ?? 0} proj / ${liveHealth.checks.database.counts?.memories ?? 0} mem`
                            : liveHealth.checks.database.error || "Disconnected",
                        },
                        {
                          title: "pgvector",
                          ok: liveHealth.checks.pgvector.ok,
                          value: liveHealth.checks.pgvector.ok ? `v${liveHealth.checks.pgvector.version || "ready"}` : "Fallback",
                          sub: liveHealth.checks.pgvector.ok
                            ? `emb: ${liveHealth.checks.pgvector.embedding_provider || "none"}`
                            : liveHealth.checks.pgvector.detail || liveHealth.checks.pgvector.mode,
                        },
                        {
                          title: "Upstash Redis",
                          ok: liveHealth.checks.redis.ok,
                          value: liveHealth.checks.redis.ok ? "PONG" : "Off / Error",
                          sub: liveHealth.checks.redis.ok
                            ? `${liveHealth.checks.redis.latency_ms ?? 0}ms · Pub/Sub + Limits`
                            : liveHealth.checks.redis.error || liveHealth.checks.redis.detail || "Not configured",
                        },
                        {
                          title: "Object Storage",
                          ok: liveHealth.checks.storage.ok,
                          value: liveHealth.checks.storage.mode,
                          sub: liveHealth.checks.storage.ok
                            ? `${liveHealth.checks.storage.latency_ms != null ? `${liveHealth.checks.storage.latency_ms}ms` : "Ready"}${liveHealth.checks.storage.bucket ? ` · ${liveHealth.checks.storage.bucket}` : ""}`
                            : liveHealth.checks.storage.error || liveHealth.checks.storage.detail || `HTTP ${liveHealth.checks.storage.http_status}`,
                        },
                        {
                          title: "LLM Provider",
                          ok: liveHealth.checks.llm.ok,
                          value: liveHealth.checks.llm.provider,
                          sub: `${liveHealth.checks.llm.provider_kind} (${liveHealth.checks.llm.chain.join("→") || "local"})`,
                        },
                      ].map((item) => (
                        <div key={item.title} style={{ padding: "0.6rem 0.72rem", borderRadius: "8px", background: "#0B0C14", border: `1px solid ${item.ok ? "rgba(16,185,129,0.35)" : "rgba(245,158,11,0.35)"}` }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.58rem", fontWeight: 800, color: "#94A3B8", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                            <span>{item.title}</span>
                            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: item.ok ? "#10B981" : "#F59E0B", boxShadow: item.ok ? "0 0 8px #10B981" : "0 0 8px #F59E0B" }} />
                          </div>
                          <div style={{ fontSize: "0.86rem", fontWeight: 800, color: item.ok ? "#D1FAE5" : "#FEF3C7", marginTop: "0.18rem" }}>{item.value}</div>
                          <div style={{ fontSize: "0.64rem", color: "#94A3B8", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={item.sub}>{item.sub}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {telemetryData && (
                  <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "0.65rem" }}>
                  {[
                    ["LLM Calls", String(telemetryData.runtime.totals.calls)],
                    ["Est. Input Tok", String(telemetryData.runtime.totals.est_input_tokens)],
                    ["Est. Output Tok", String(telemetryData.runtime.totals.est_output_tokens)],
                    ["Storage", telemetryData.storage.mode],
                    ["Realtime", telemetryData.realtime.mode],
                  ].map(([k, v]) => (
                    <div key={k} style={{ padding: "0.7rem 0.85rem", borderRadius: "8px", background: "#161826", border: "1px solid rgba(255,255,255,0.1)" }}>
                      <div style={{ fontSize: "0.58rem", fontWeight: 800, color: "#94A3B8", letterSpacing: "0.12em", textTransform: "uppercase" }}>{k}</div>
                      <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "#22D3EE", marginTop: "0.2rem" }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: "0.75rem 0.9rem", borderRadius: "8px", background: "#161826", border: "1px solid rgba(192,132,252,0.3)" }}>
                  <div style={{ fontSize: "0.64rem", fontWeight: 800, color: "#C084FC", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "0.35rem" }}>
                    Long-Term Memory Reflections
                  </div>
                  {telemetryData.reflections.map((r, i) => (
                    <div key={i} style={{ fontSize: "0.78rem", color: "#E4E4E7", lineHeight: 1.5 }}>• {r}</div>
                  ))}
                </div>
                {telemetryData.runtime.by_agent.length > 0 && (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.74rem" }}>
                      <thead>
                        <tr style={{ color: "#94A3B8", textAlign: "left", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
                          <th style={{ padding: "0.45rem" }}>Agent</th>
                          <th style={{ padding: "0.45rem" }}>Calls</th>
                          <th style={{ padding: "0.45rem" }}>Avg ms</th>
                          <th style={{ padding: "0.45rem" }}>In Tok</th>
                          <th style={{ padding: "0.45rem" }}>Out Tok</th>
                          <th style={{ padding: "0.45rem" }}>Fails</th>
                        </tr>
                      </thead>
                      <tbody>
                        {telemetryData.runtime.by_agent.map((row) => (
                          <tr key={row.agent_key} style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                            <td style={{ padding: "0.45rem", fontWeight: 700, color: "#F4F4F5" }}>{row.agent_key}</td>
                            <td style={{ padding: "0.45rem" }}>{row.calls}</td>
                            <td style={{ padding: "0.45rem" }}>{row.avg_latency_ms}</td>
                            <td style={{ padding: "0.45rem" }}>{row.est_input_tokens}</td>
                            <td style={{ padding: "0.45rem" }}>{row.est_output_tokens}</td>
                            <td style={{ padding: "0.45rem", color: row.failures > 0 ? "#F87171" : "#34D399" }}>{row.failures}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                  </>
                )}
              </>
            )
          )}

          {tab === "github" && (
            <>
              <div style={{ fontSize: "0.78rem", color: "#A1A1AA", lineHeight: 1.5 }}>
                Export your generated workspace directly to a GitHub branch. Your token is used only for this single request and is <strong>never stored or logged</strong>. Leave the token empty to preview the file manifest.
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "0.6rem" }}>
                <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="GitHub owner (e.g. boopathiravi03)" style={fieldStyle} />
                <input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="Repo name" style={fieldStyle} />
                <input value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="Target branch" style={fieldStyle} />
                <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Optional fine-grained token" style={fieldStyle} />
              </div>
              <div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleExportGithub}
                  style={{ padding: "0.6rem 1.15rem", borderRadius: "8px", background: "linear-gradient(90deg, #10B981, #06B6D4)", color: "#09090B", fontSize: "0.72rem", fontWeight: 900, letterSpacing: "0.1em", textTransform: "uppercase", display: "inline-flex", alignItems: "center", gap: "0.4rem", cursor: "pointer" }}
                >
                  {busy ? <Loader2 size={14} className="animate-spin" /> : <GitBranch size={14} />}
                  <span>{token.trim() ? "Push Branch to GitHub" : "Preview Export Manifest"}</span>
                </button>
              </div>
              {exportResult && (
                <div style={{ padding: "0.75rem 0.9rem", borderRadius: "8px", background: "#161826", border: `1px solid ${exportResult.pushed ? "#10B981" : "rgba(255,255,255,0.16)"}`, fontSize: "0.8rem" }}>
                  <div style={{ fontWeight: 700, color: exportResult.pushed ? "#34D399" : "#F4F4F5" }}>{exportResult.message}</div>
                  {exportResult.branch_url && (
                    <a href={exportResult.branch_url} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", marginTop: "0.4rem", color: "#22D3EE", fontSize: "0.76rem" }}>
                      Open branch on GitHub <ExternalLink size={12} />
                    </a>
                  )}
                  <div style={{ marginTop: "0.5rem", fontFamily: "monospace", fontSize: "0.68rem", color: "#CBD5E1" }}>
                    {exportResult.files.join(" · ")}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const fieldStyle: React.CSSProperties = {
  padding: "0.6rem 0.75rem",
  borderRadius: "8px",
  border: "1px solid rgba(255,255,255,0.16)",
  background: "#0A0B12",
  color: "#FFFFFF",
  fontSize: "0.8rem",
};
