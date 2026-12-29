export type AgentState =
  | "IDLE"
  | "THINKING"
  | "PLANNING"
  | "WORKING"
  | "COLLABORATING"
  | "IN_MEETING"
  | "TESTING"
  | "WAITING_FOR_APPROVAL"
  | "COMPLETED"
  | "FAILED";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface ProjectSummary {
  id: string;
  owner_id: string;
  name: string;
  tagline: string;
  idea_text: string;
  reference_url: string;
  target_platforms: string[];
  current_stage: string;
  status: string;
  health: string;
  current_version: number;
  provider_used: string;
  git_commit_sha: string;
  idea_analysis: {
    product_name?: string;
    problem_statement?: string;
    proposed_solution?: string;
    target_audience?: string[];
    initial_features?: string[];
    keywords?: string[];
  };
  strategy_plan: {
    theme_preference?: string;
    user_stories?: string[];
    tech_stack?: Record<string, string>;
    security_architecture?: string[];
    roadmap?: string[];
    api_spec?: Record<string, unknown>;
  };
  created_at: string;
  updated_at: string;
}

export type HairStyle =
  | "locs_swept"
  | "wavy_bob"
  | "ponytail_high"
  | "spiky_swept"
  | "space_buns"
  | "curly_crop"
  | "fade_short";

export type OutfitStyle =
  | "utility_hoodie"
  | "executive_blazer"
  | "cardigan_blouse"
  | "techwear_cropped"
  | "bomber_casual";

export type AccessoryStyle =
  | "none"
  | "smart_glasses"
  | "round_glasses"
  | "wire_glasses"
  | "ar_headset"
  | "beret_cap"
  | "lanyard_id";

export type ExpressionStyle = "confident" | "cheerful" | "focused" | "curious";

export interface AgentAppearanceConfig {
  model_preset: string;
  hair_style: HairStyle;
  hair_color: string;
  skin_tone: string;
  eye_color: string;
  outfit_style: OutfitStyle;
  outfit_color: string;
  secondary_color: string;
  accent_color: string;
  accessory: AccessoryStyle;
  expression: ExpressionStyle;
  height_scale: number;
  width_scale: number;
  glb_url?: string;
}

export interface AgentInfo {
  id: string;
  agent_key: string;
  name: string;
  role_title: string;
  role_description: string;
  accent_color: string;
  home_room: string;
  current_room: string;
  desk_pos: [number, number, number];
  target_pos: [number, number, number];
  state: AgentState;
  current_task_title: string;
  permissions: string[];
  progress: number;
  appearance?: AgentAppearanceConfig | null;
}

export interface StageInfo {
  order_index: number;
  stage_key: string;
  title: string;
  room_key: string;
  status: "LOCKED" | "ACTIVE" | "WAITING_APPROVAL" | "COMPLETED";
  summary: string;
  completed_at: string | null;
}

export interface TaskInfo {
  id: string;
  agent_key: string;
  stage: string;
  title: string;
  description: string;
  status: string;
  iteration: number;
  created_at: string;
  completed_at: string | null;
}

export interface LogInfo {
  id: string;
  agent_key: string;
  level: string;
  message: string;
  created_at: string;
}

export interface RequirementInfo {
  id: string;
  category: string;
  title: string;
  priority: string;
  approved: boolean;
}

export interface ResearchInfo {
  id: string;
  title: string;
  provider: string;
  summary: string;
  sections: {
    market_demand?: string;
    target_users?: string[];
    competitors?: { name: string; gap: string }[];
    technical_feasibility?: string;
    unique_selling_points?: string[];
    revenue_opportunities?: string[];
    risks?: string[];
  };
  sources: string[];
  approved: boolean;
}

export interface MeetingQuestion {
  id: string;
  speaker: string;
  question: string;
}

export interface MeetingTranscriptItem {
  id: string;
  speaker: string;
  speaker_role: string;
  content: string;
  created_at: string;
}

export interface MeetingInfo {
  id: string;
  meeting_type: string;
  title: string;
  status: string;
  questions: MeetingQuestion[];
  summary: string;
  action_items: string[];
  transcript: MeetingTranscriptItem[];
  created_at: string;
}

export interface PrototypeVersionInfo {
  id: string;
  version_number: number;
  theme: string;
  changelog: string;
  screens: { id: string; title: string }[];
  created_at: string;
}

export interface PrototypeInfo {
  id: string;
  title: string;
  active_version: number;
  versions: PrototypeVersionInfo[];
}

export interface FeedbackInfo {
  id: string;
  feedback_type: string;
  message: string;
  target_version: number;
  status: string;
  created_at: string;
}

export interface TestInfo {
  id: string;
  version_number: number;
  suite_name: string;
  status: string;
  passed_count: number;
  failed_count: number;
  checks: { name: string; passed: boolean; detail: string }[];
  evidence_log: string;
  executed_at: string;
}

export interface BuildInfo {
  id: string;
  version_number: number;
  status: string;
  git_commit_sha: string;
  files_generated: string[];
  log_output: string;
  created_at: string;
}

export interface ArtifactInfo {
  id: string;
  artifact_type: string;
  title: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  version_number: number;
  sha256: string;
  download_url: string;
}

export interface ProjectEventInfo {
  id: string;
  event_type: string;
  agent_key: string | null;
  stage: string | null;
  message: string;
  created_at: string;
}

export interface SquadMemberInfo {
  agent_key: string;
  name: string;
  base_role: string;
  squad_role: string;
  track: string;
  responsibility: string;
  accent_color: string;
  home_room: string;
  active_in_squad: boolean;
}

export interface SopPhaseInfo {
  phase: string;
  lead: string;
  reviewer: string;
  artifact: string;
  gate: string;
  room_key: string;
}

export interface TeamTopologyInfo {
  topology_id: string;
  label: string;
  methodology: string;
  cadence: string;
  team_topology: string;
  rationale: string;
  core_keys: string[];
  meeting_attendees: string[];
  core_squad: SquadMemberInfo[];
  supporting_specialists: SquadMemberInfo[];
  sop_pipeline: SopPhaseInfo[];
  sdlc_rituals: string[];
  assembled_at: string;
}

export interface ExecutedActionInfo {
  type: string;
  summary: string;
  moment_id?: string;
  title?: string;
  badge?: string;
  prop?: "none" | "coffee" | "notebook" | "celebrate" | "focus";
  topology_label?: string;
  steps_count?: number;
  core_keys?: string[];
  handoff_to?: string | null;
  handoff_name?: string;
}

export interface HandoffPacketInfo {
  packet_id: string;
  phase: string;
  from_agent: string;
  to_agent: string;
  objective: string;
  verified_artifacts: string[];
  open_risks: string[];
  dor_checks: string[];
  dod_checks: string[];
  next_owner: string;
  route: string;
  created_at: string;
}

export interface ProjectMetricsInfo {
  flow: {
    flow_efficiency_pct: number;
    flow_velocity: number;
    flow_load_wip: number;
    failed_tasks: number;
    avg_cycle_seconds: number;
    active_seconds: number;
    lead_time_seconds: number;
    flow_distribution: { features: number; defects: number; risks: number; debt: number };
    wip_limit_per_agent: number;
    wip_by_agent: Record<string, number>;
    wip_by_room: Record<string, number>;
    wip_alerts: { agent_key: string; active_tasks: number; limit: number }[];
    completed_stages: number;
    total_stages: number;
    waiting_approval_stages: string[];
  };
  dora: {
    deployment_frequency: number;
    change_lead_time_seconds: number;
    change_failure_rate_pct: number;
    deployment_rework_rate_pct: number;
    failed_recovery_seconds: number;
    qa_runs: number;
    qa_passed: number;
    auto_repairs_triggered: number;
  };
  llm_routing?: {
    fast: number;
    strong: number;
    local_fallback: number;
    retries: number;
    circuit_open: boolean;
    consecutive_failures: number;
    active_provider: string;
  };
  computed_at: string;
}

export interface BotGateWidgetInfo {
  type:
    | "redirect"
    | "confirm_vision"
    | "confirm_cofounder"
    | "idea_upload"
    | "approve_research"
    | "meeting_qa"
    | "approve_plan"
    | "confirm_schema"
    | "prototype_picker"
    | "run_build"
    | "run_qa"
    | "approve_security"
    | "final_delivery"
    | "downloads_ready";
  title: string;
  subtitle?: string;
  summary?: string;
  risks?: string[];
  target_agent_key?: string;
  target_name?: string;
  target_role?: string;
  target_room_key?: string;
  target_room_label?: string;
  uploads_count?: number;
  platforms?: string[];
  meeting_id?: string;
  questions?: MeetingQuestion[];
  stories_count?: number;
  stack?: Record<string, string>;
  security?: string[];
  tables?: string[];
  note?: string;
  version?: number;
  themes?: string[];
  last_status?: string;
  failed_count?: number;
  checks?: string[];
}

export interface BotGateInfo {
  agent_key: string;
  step: number;
  total_steps: number;
  is_done: boolean;
  is_blocked?: boolean;
  blocked_by?: RelayNextInfo | null;
  missing_reason: string;
  widget: BotGateWidgetInfo | null;
  next_person: RelayNextInfo | null;
}

export interface RelayNextInfo {
  current_step: number;
  next_step: number;
  total_steps: number;
  agent_key: string;
  name: string;
  role_title: string;
  room_key: string;
  room_label: string;
  reason: string;
  is_final: boolean;
}

export interface ProjectSnapshot {
  project: ProjectSummary;
  provider: string;
  team_topology?: TeamTopologyInfo;
  metrics?: ProjectMetricsInfo;
  blackboard_count?: number;
  latest_handoffs?: HandoffPacketInfo[];
  relay_visited?: string[];
  recommended_next?: RelayNextInfo;
  agents: AgentInfo[];
  stages: StageInfo[];
  tasks: TaskInfo[];
  logs: LogInfo[];
  requirements: RequirementInfo[];
  research: ResearchInfo | null;
  meetings: MeetingInfo[];
  prototype: PrototypeInfo | null;
  feedback: FeedbackInfo[];
  tests: TestInfo[];
  builds: BuildInfo[];
  artifacts: ArtifactInfo[];
  events: ProjectEventInfo[];
}
