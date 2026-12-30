import type { AgentAppearanceConfig, AuthUser, BotGateInfo, ExecutedActionInfo, ProjectSnapshot, ProjectSummary, RelayNextInfo, TeamTopologyInfo } from "./types";

const TOKEN_KEY = "newstars_game_jwt";
const USER_KEY = "newstars_game_user";

export function getStoredToken(): string {
  return typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) || "" : "";
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function saveAuth(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string> | undefined),
  };
  if (!(init.body instanceof FormData)) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const resp = await fetch(path, { ...init, headers });
  if (!resp.ok) {
    let detail = `HTTP ${resp.status}`;
    try {
      const data = await resp.json();
      detail = data.detail || detail;
    } catch {
      // ignore parse error
    }
    throw new Error(detail);
  }
  return (await resp.json()) as T;
}

export const gameApi = {
  health: () => req<{ status: string; database: string; llm_provider: string }>("/api/health"),

  healthLive: () =>
    req<{
      all_ok: boolean;
      checked_at: string;
      checks: {
        database: { ok: boolean; engine: string; durable: boolean; latency_ms?: number; counts?: { users: number; projects: number; memories: number }; error?: string };
        pgvector: { ok: boolean; mode: string; version?: string | null; embedding_provider?: string; detail?: string; error?: string };
        redis: { ok: boolean; mode: string; latency_ms?: number; detail?: string; error?: string };
        storage: { ok: boolean; mode: string; bucket?: string; http_status?: number; latency_ms?: number; detail?: string; error?: string };
        llm: { ok: boolean; provider: string; provider_kind: string; chain: string[] };
      };
    }>("/api/health/live"),

  register: (name: string, email: string, password: string) =>
    req<{ access_token: string; user: AuthUser }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    req<{ access_token: string; user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  listProjects: () => req<{ projects: ProjectSummary[] }>("/api/projects"),

  createProject: (name: string, tagline: string, target_platforms: string[]) =>
    req<ProjectSnapshot>("/api/projects", {
      method: "POST",
      body: JSON.stringify({ name, tagline, target_platforms }),
    }),

  getProject: (id: string) => req<ProjectSnapshot>(`/api/projects/${id}`),

  submitIdea: (id: string, idea_text: string, reference_url: string, target_platforms: string[]) =>
    req<ProjectSnapshot>(`/api/projects/${id}/idea`, {
      method: "POST",
      body: JSON.stringify({ idea_text, reference_url, target_platforms }),
    }),

  approveResearch: (id: string, approved: boolean, notes = "") =>
    req<ProjectSnapshot>(`/api/projects/${id}/research/approve`, {
      method: "POST",
      body: JSON.stringify({ approved, notes }),
    }),

  submitMeetingAnswers: (id: string, meetingId: string, answers: { question: string; answer: string }[]) =>
    req<ProjectSnapshot>(`/api/projects/${id}/meetings/${meetingId}/answers`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),

  approvePlan: (id: string, approved = true, notes = "") =>
    req<ProjectSnapshot>(`/api/projects/${id}/plan/approve`, {
      method: "POST",
      body: JSON.stringify({ approved, notes }),
    }),

  updatePrototype: (id: string, theme: string, change_request = "") =>
    req<ProjectSnapshot>(`/api/projects/${id}/prototype/update`, {
      method: "POST",
      body: JSON.stringify({ theme, change_request }),
    }),

  develop: (id: string) =>
    req<ProjectSnapshot>(`/api/projects/${id}/develop`, { method: "POST" }),

  submitFeedback: (id: string, feedback_type: string, message: string) =>
    req<ProjectSnapshot>(`/api/projects/${id}/feedback`, {
      method: "POST",
      body: JSON.stringify({ feedback_type, message }),
    }),

  deliver: (id: string, approved = true, notes = "") =>
    req<ProjectSnapshot>(`/api/projects/${id}/deliver`, {
      method: "POST",
      body: JSON.stringify({ approved, notes }),
    }),

  lifecycle: (id: string, action: "pause" | "resume" | "cancel" | "restart") =>
    req<ProjectSnapshot>(`/api/projects/${id}/lifecycle`, {
      method: "POST",
      body: JSON.stringify({ action }),
    }),

  uploadFile: (id: string, file: File, caption = "", autoAnalyze = false) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("caption", caption);
    const qs = autoAnalyze ? "?auto_analyze=true" : "";
    return req<ProjectSnapshot>(`/api/projects/${id}/uploads${qs}`, {
      method: "POST",
      body: fd,
    });
  },

  agentGateAction: (projectId: string, agentKey: string, action: string, notes = "") =>
    req<{ snapshot: ProjectSnapshot; gate: BotGateInfo; message: string }>(
      `/api/projects/${projectId}/agents/${agentKey}/gate-action`,
      {
        method: "POST",
        body: JSON.stringify({ action, notes }),
      }
    ),

  updateAgentAppearance: (projectId: string, agentKey: string, appearance: AgentAppearanceConfig) =>
    req<{ agent_key: string; appearance: AgentAppearanceConfig; snapshot: ProjectSnapshot }>(
      `/api/projects/${projectId}/agents/${agentKey}/appearance`,
      {
        method: "PATCH",
        body: JSON.stringify(appearance),
      }
    ),

  getAgentChat: (projectId: string, agentKey: string) =>
    req<{
      agent_key: string;
      agent_name: string;
      provider: string;
      provider_kind?: "cloud_llm" | "local_llm" | "deterministic_fallback" | "guardrail";
      gate?: BotGateInfo;
      next_person?: RelayNextInfo | null;
      script: {
        tone: string;
        catchphrase: string;
        sop_steps: string[];
        collaborators: string[];
        suggestions: string[];
        behavior_3d: { huddle_tag?: string; idle_mood?: string };
      } | null;
      messages: { id: string; role: "user" | "agent"; speaker: string; content: string; created_at: string }[];
    }>(`/api/projects/${projectId}/agents/${agentKey}/chat`),

  assembleTeam: (id: string, hint_text = "", initiated_by = "ceo") =>
    req<ProjectSnapshot>(`/api/projects/${id}/team/assemble`, {
      method: "POST",
      body: JSON.stringify({ hint_text, initiated_by }),
    }),

  executeTeamScript: (id: string, hint_text = "", initiated_by = "ceo") =>
    req<ProjectSnapshot & { execution?: { summary: string; executed_steps: unknown[]; topology: TeamTopologyInfo } }>(
      `/api/projects/${id}/team/execute`,
      {
        method: "POST",
        body: JSON.stringify({ hint_text, initiated_by }),
      }
    ),

  sendAgentChat: (projectId: string, agentKey: string, message: string) =>
    req<{
      agent_key: string;
      agent_name: string;
      provider: string;
      provider_kind?: "cloud_llm" | "local_llm" | "deterministic_fallback" | "guardrail";
      failover_attempts?: { provider: string; ok: boolean; reason?: string }[];
      suggestions: string[];
      executed_action?: ExecutedActionInfo | null;
      team_topology?: TeamTopologyInfo;
      gate?: BotGateInfo;
      next_person?: RelayNextInfo | null;
      relay_visited?: string[];
      reply: { id: string; role: "agent"; speaker: string; content: string; created_at: string };
      user_message: { id: string; role: "user"; speaker: string; content: string; created_at: string };
    }>(`/api/projects/${projectId}/agents/${agentKey}/chat`, {
      method: "POST",
      body: JSON.stringify({ message }),
    }),

  streamAgentChat: async (
    projectId: string,
    agentKey: string,
    message: string,
    onChunk: (chunk: string) => void
  ): Promise<{
    agent_key: string;
    agent_name: string;
    provider: string;
    provider_kind?: "cloud_llm" | "local_llm" | "deterministic_fallback" | "guardrail";
    real_stream?: boolean;
    failover_attempts?: { provider: string; ok: boolean; reason?: string }[];
    suggestions: string[];
    executed_action?: ExecutedActionInfo | null;
    team_topology?: TeamTopologyInfo;
    gate?: BotGateInfo;
    next_person?: RelayNextInfo | null;
    relay_visited?: string[];
    reply: { id: string; role: "agent"; speaker: string; content: string; created_at: string };
    user_message: { id: string; role: "user"; speaker: string; content: string; created_at: string };
  }> => {
    const token = getStoredToken();
    const resp = await fetch(`/api/projects/${projectId}/agents/${agentKey}/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ message }),
    });
    if (!resp.ok || !resp.body) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let finalPayload = null;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";
      for (const part of parts) {
        const line = part.trim();
        if (!line.startsWith("data:")) continue;
        const parsed = JSON.parse(line.slice(5).trim());
        if (parsed.type === "chunk" && parsed.text) {
          onChunk(String(parsed.text));
        } else if (parsed.type === "done" && parsed.payload) {
          finalPayload = parsed.payload;
        }
      }
    }
    if (!finalPayload) throw new Error("Stream ended without completion payload");
    return finalPayload;
  },

  getTelemetry: (projectId: string) =>
    req<{
      project_id: string;
      runtime: {
        totals: { calls: number; failures: number; est_input_tokens: number; est_output_tokens: number };
        by_agent: {
          agent_key: string;
          calls: number;
          failures: number;
          avg_latency_ms: number;
          est_input_tokens: number;
          est_output_tokens: number;
          providers: Record<string, number>;
        }[];
        recent: {
          agent_key: string;
          provider: string;
          latency_ms: number;
          est_input_tokens: number;
          est_output_tokens: number;
          ok: boolean;
          ts: number;
        }[];
      };
      llm_routing: Record<string, unknown>;
      db_log_counts_by_agent: Record<string, number>;
      reflections: string[];
      top_memories: { source: string; text: string; score: number; created_at: string }[];
      storage: { mode: string; durable: boolean; detail: string };
      realtime: { mode: string; detail: string };
    }>(`/api/projects/${projectId}/telemetry`),

  runStandup: (projectId: string, topic: string) =>
    req<{
      meeting_id: string;
      topic: string;
      provider: string;
      summary: string;
      action_items: string[];
      turns: { agent_key: string; speaker: string; role: string; statement: string }[];
    }>(`/api/projects/${projectId}/standup`, {
      method: "POST",
      body: JSON.stringify({ topic }),
    }),

  askPresentationQuery: (
    projectId: string,
    payload: { question: string; slide_title?: string; speaker_key?: string; meeting_id?: string }
  ) =>
    req<{
      agent_key: string;
      speaker: string;
      role: string;
      answer: string;
      provider: string;
    }>(`/api/projects/${projectId}/presentation/ask`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  runConferenceDebate: (projectId: string, topic: string, mode: "debate" | "roundtable" = "debate") =>
    req<{
      meeting_id: string;
      topic: string;
      provider: string;
      summary: string;
      action_items: string[];
      proposed_decisions: { title: string; rationale: string; owner_key: string }[];
      turns: { agent_key: string; speaker: string; role: string; stance: string; statement: string }[];
    }>(`/api/projects/${projectId}/conference/debate`, {
      method: "POST",
      body: JSON.stringify({ topic, mode }),
    }),

  lockConferenceDecision: (
    projectId: string,
    payload: { title: string; rationale?: string; owner_key: string; create_task?: boolean; meeting_id?: string }
  ) =>
    req<{
      decision: {
        id: string;
        title: string;
        rationale: string;
        owner_key: string;
        owner_name: string;
        task_created: boolean;
        created_at: string;
      };
      task: { id: string; agent_key: string; title: string; status: string } | null;
      owner_key: string;
      owner_name: string;
    }>(`/api/projects/${projectId}/conference/decision`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getLatestConference: (projectId: string) =>
    req<{
      meeting: {
        meeting_id: string;
        title: string;
        summary: string;
        action_items: string[];
        proposed_decisions: { title: string; rationale: string; owner_key: string }[];
        transcript: { id: string; speaker: string; speaker_role: string; content: string }[];
      } | null;
      locked_decisions: {
        id: string;
        title: string;
        rationale: string;
        owner_key: string;
        owner_name: string;
        created_at: string;
      }[];
    }>(`/api/projects/${projectId}/conference/latest`),

  getWorkspacePreview: (projectId: string) =>
    req<{
      project_id: string;
      source_kind: string;
      preview_html: string;
      files: { path: string; size_bytes: number; content: string }[];
      storage: { mode: string; durable: boolean; detail: string };
    }>(`/api/projects/${projectId}/workspace/preview`),

  getDownloadTicket: (projectId: string, artifactId: string) =>
    req<{ dl_token: string; expires_in: number; url: string }>(
      `/api/projects/${projectId}/artifacts/${artifactId}/download-token`,
      { method: "POST" }
    ),

  downloadArtifact: async (projectId: string, artifactId: string, filename: string) => {
    const ticket = await req<{ dl_token: string; expires_in: number; url: string }>(
      `/api/projects/${projectId}/artifacts/${artifactId}/download-token`,
      { method: "POST" }
    );
    const link = document.createElement("a");
    link.href = ticket.url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  getPreviewTicket: (projectId: string, versionNumber: number) =>
    req<{ preview_token: string; expires_in: number }>(
      `/api/projects/${projectId}/prototype/${versionNumber}/preview-token`,
      { method: "POST" }
    ),

  getWsTicket: (projectId: string) =>
    req<{ ws_token: string; expires_in: number }>(
      `/api/projects/${projectId}/ws-token`,
      { method: "POST" }
    ),

  getEvents: (projectId: string, sinceId = "", limit = 50) => {
    const qs = new URLSearchParams({ limit: String(limit) });
    if (sinceId) qs.set("since_id", sinceId);
    return req<{ events: Record<string, unknown>[]; last_id: string }>(
      `/api/projects/${projectId}/events?${qs.toString()}`
    );
  },

  exportToGithub: (
    projectId: string,
    payload: { repo_owner: string; repo_name: string; branch: string; github_token?: string }
  ) =>
    req<{
      pushed: boolean;
      mode: string;
      repo: string;
      branch: string;
      branch_url?: string;
      file_count: number;
      files: string[];
      message: string;
    }>(`/api/projects/${projectId}/export/github`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export function openProjectSocket(
  projectId: string,
  onEvent: (event: Record<string, unknown>) => void,
  onStatus?: (connected: boolean) => void
): () => void {
  const token = getStoredToken();
  if (!token) return () => {};
  const proto = window.location.protocol === "https:" ? "wss" : "ws";
  let closed = false;
  let ws: WebSocket | null = null;
  let retryTimer = 0;

  const connect = async () => {
    if (closed) return;
    try {
      // Request a short-lived single-purpose WS ticket over Authorization header (no session JWT in URLs!)
      const ticket = await gameApi.getWsTicket(projectId);
      if (closed) return;
      const url = `${proto}://${window.location.host}/ws/projects/${projectId}?ws_token=${encodeURIComponent(ticket.ws_token)}`;
      ws = new WebSocket(url);
      ws.onopen = () => onStatus?.(true);
      ws.onclose = () => {
        onStatus?.(false);
        if (!closed) {
          retryTimer = window.setTimeout(() => void connect(), 2500);
        }
      };
      ws.onmessage = (msg) => {
        try {
          onEvent(JSON.parse(msg.data));
        } catch {
          // ignore invalid json
        }
      };
    } catch {
      onStatus?.(false);
      if (!closed) {
        retryTimer = window.setTimeout(() => void connect(), 4000);
      }
    }
  };
  void connect();

  return () => {
    closed = true;
    window.clearTimeout(retryTimer);
    ws?.close();
  };
}
