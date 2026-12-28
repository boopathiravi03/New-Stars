import type {
  AccessoryStyle,
  AgentAppearanceConfig,
  AgentInfo,
  ExpressionStyle,
  HairStyle,
  OutfitStyle,
} from "./types";

export interface CharacterMeta {
  personality: string;
  skills: string[];
  department: string;
  defaultAppearance: AgentAppearanceConfig;
}

/**
 * 13 completely distinct stylized character identities (zero repeated robots!).
 * Sunil Kumar directly implements the user's attached Pixar-style tech-explorer
 * reference (twisted locs, iridescent cyan smart glasses, cobalt hoodie under
 * charcoal utility jacket with orange piping, glowing crossbody tech belt,
 * brown leather satchel, copper cuffs, black joggers, steel-blue boots).
 */
export const CHARACTER_CATALOG: Record<string, CharacterMeta> = {
  ceo: {
    personality: "Warm, decisive, visionary CEO who leads the CEO Cabin alongside Co-Founder Sarika.",
    skills: ["Product Strategy", "Squad Orchestration", "Approval Gating", "Executive Reviews"],
    department: "Reception & CEO Cabin",
    defaultAppearance: {
      model_preset: "executive",
      hair_style: "fade_short",
      hair_color: "#1B1616",
      skin_tone: "#C98D63",
      eye_color: "#2B1E14",
      outfit_style: "executive_blazer",
      outfit_color: "#5B21B6",
      secondary_color: "#F8FAFC",
      accent_color: "#C084FC",
      accessory: "wire_glasses",
      expression: "confident",
      height_scale: 1.05,
      width_scale: 1.02,
      glb_url: "",
    },
  },
  cofounder: {
    personality: "Sharp, encouraging Co-Founder partnering with Siva inside the CEO Cabin on vision & MVP focus.",
    skills: ["Vision Alignment", "Product Focus", "Stakeholder Sync", "Milestone Sign-Off"],
    department: "Reception & CEO Cabin",
    defaultAppearance: {
      model_preset: "executive",
      hair_style: "wavy_bob",
      hair_color: "#241618",
      skin_tone: "#C9926E",
      eye_color: "#2C1D15",
      outfit_style: "executive_blazer",
      outfit_color: "#9D174D",
      secondary_color: "#FDF2F8",
      accent_color: "#EC4899",
      accessory: "ar_headset",
      expression: "cheerful",
      height_scale: 1.0,
      width_scale: 0.96,
      glb_url: "",
    },
  },
  ba: {
    personality: "Empathetic, structured listener who turns messy ideas into crisp user stories.",
    skills: ["Requirements Discovery", "User Stories", "PRD Authoring", "Abstract Parsing"],
    department: "Idea Discovery",
    defaultAppearance: {
      model_preset: "analyst",
      hair_style: "ponytail_high",
      hair_color: "#1B1518",
      skin_tone: "#B97D56",
      eye_color: "#2A1B12",
      outfit_style: "cardigan_blouse",
      outfit_color: "#0E7490",
      secondary_color: "#FEF3C7",
      accent_color: "#38BDF8",
      accessory: "round_glasses",
      expression: "cheerful",
      height_scale: 0.98,
      width_scale: 0.95,
      glb_url: "",
    },
  },
  researcher: {
    personality: "Curious, evidence-first explorer who validates demand, competitors, and pricing.",
    skills: ["Market Analysis", "Competitor Mapping", "Pricing Tiers", "Risk Discovery"],
    department: "Research Lab",
    defaultAppearance: {
      model_preset: "tech_explorer",
      hair_style: "locs_swept",
      hair_color: "#3A2116",
      skin_tone: "#B97242",
      eye_color: "#3E2618",
      outfit_style: "utility_hoodie",
      outfit_color: "#2F353F",
      secondary_color: "#1D4ED8",
      accent_color: "#F97316",
      accessory: "smart_glasses",
      expression: "focused",
      height_scale: 1.0,
      width_scale: 1.0,
      glb_url: "",
    },
  },
  ai_eng: {
    personality: "Playful futurist obsessed with fast, grounded LLM pipelines and safety guards.",
    skills: ["LLM Orchestration", "Prompt Engineering", "RAG Design", "Fallback Routing"],
    department: "Research Lab",
    defaultAppearance: {
      model_preset: "ai_specialist",
      hair_style: "spiky_swept",
      hair_color: "#2A1B2E",
      skin_tone: "#C6865A",
      eye_color: "#7C3AED",
      outfit_style: "techwear_cropped",
      outfit_color: "#3B0764",
      secondary_color: "#F1F5F9",
      accent_color: "#C084FC",
      accessory: "ar_headset",
      expression: "curious",
      height_scale: 1.02,
      width_scale: 0.98,
      glb_url: "",
    },
  },
  architect: {
    personality: "Calm systems thinker who designs clean blueprints before a single line ships.",
    skills: ["System Architecture", "OpenAPI 3.1", "Scalability", "Security Boundaries"],
    department: "Strategy & Planning",
    defaultAppearance: {
      model_preset: "architect",
      hair_style: "fade_short",
      hair_color: "#4B5563",
      skin_tone: "#D6A17E",
      eye_color: "#2B3A4A",
      outfit_style: "executive_blazer",
      outfit_color: "#1E293B",
      secondary_color: "#312E81",
      accent_color: "#818CF8",
      accessory: "wire_glasses",
      expression: "confident",
      height_scale: 1.07,
      width_scale: 1.04,
      glb_url: "",
    },
  },
  database: {
    personality: "Pragmatic guardian of clean tables, foreign keys, and zero corrupt records.",
    skills: ["SQL Modeling", "SQLite / PostgreSQL", "Indexing", "Tenant Isolation"],
    department: "Software Development Floor",
    defaultAppearance: {
      model_preset: "engineer",
      hair_style: "fade_short",
      hair_color: "#181414",
      skin_tone: "#7C4E32",
      eye_color: "#24160F",
      outfit_style: "bomber_casual",
      outfit_color: "#1E3A5F",
      secondary_color: "#334155",
      accent_color: "#0EA5E9",
      accessory: "lanyard_id",
      expression: "focused",
      height_scale: 1.05,
      width_scale: 1.08,
      glb_url: "",
    },
  },
  designer: {
    personality: "Expressive visual storyteller crafting bold themes and effortless UX flows.",
    skills: ["UI/UX Design", "Interactive Prototypes", "Design Tokens", "Responsive Layouts"],
    department: "Design Studio",
    defaultAppearance: {
      model_preset: "creator",
      hair_style: "space_buns",
      hair_color: "#261622",
      skin_tone: "#F0C7AC",
      eye_color: "#3B2135",
      outfit_style: "techwear_cropped",
      outfit_color: "#86198F",
      secondary_color: "#FDE68A",
      accent_color: "#E879F9",
      accessory: "beret_cap",
      expression: "cheerful",
      height_scale: 0.96,
      width_scale: 0.94,
      glb_url: "",
    },
  },
  frontend: {
    personality: "Fast, detail-loving builder turning designs into silky responsive interfaces.",
    skills: ["React / TypeScript", "3D WebGL UI", "Responsive CSS", "State Integration"],
    department: "Software Development Floor",
    defaultAppearance: {
      model_preset: "frontend_dev",
      hair_style: "spiky_swept",
      hair_color: "#1E1918",
      skin_tone: "#C98D63",
      eye_color: "#2B1E14",
      outfit_style: "bomber_casual",
      outfit_color: "#0F172A",
      secondary_color: "#0891B2",
      accent_color: "#06B6D4",
      accessory: "smart_glasses",
      expression: "cheerful",
      height_scale: 1.0,
      width_scale: 0.98,
      glb_url: "",
    },
  },
  backend: {
    personality: "Reliable API engineer focused on crisp endpoints, auth, and live WebSockets.",
    skills: ["FastAPI", "JWT & Auth", "WebSockets", "Business Logic"],
    department: "Software Development Floor",
    defaultAppearance: {
      model_preset: "backend_dev",
      hair_style: "curly_crop",
      hair_color: "#1B1514",
      skin_tone: "#A96E47",
      eye_color: "#1D120D",
      outfit_style: "cardigan_blouse",
      outfit_color: "#3730A3",
      secondary_color: "#E0E7FF",
      accent_color: "#6366F1",
      accessory: "round_glasses",
      expression: "confident",
      height_scale: 1.02,
      width_scale: 1.01,
      glb_url: "",
    },
  },
  qa: {
    personality: "Sharp-eyed skeptic who verifies every build with evidence and auto-repair checks.",
    skills: ["Automated Checks", "AST Validation", "Regression QA", "Auto-Repair Loops"],
    department: "QA & Security Lab",
    defaultAppearance: {
      model_preset: "qa_lead",
      hair_style: "curly_crop",
      hair_color: "#231A16",
      skin_tone: "#C9936D",
      eye_color: "#1F2D21",
      outfit_style: "bomber_casual",
      outfit_color: "#14532D",
      secondary_color: "#E2E8F0",
      accent_color: "#34D399",
      accessory: "wire_glasses",
      expression: "curious",
      height_scale: 1.02,
      width_scale: 1.02,
      glb_url: "",
    },
  },
  security: {
    personality: "Calm defender scanning secrets, upload limits, permissions, and isolation.",
    skills: ["Secret Scanning", "OWASP Audits", "Upload Hardening", "Access Control"],
    department: "QA & Security Lab",
    defaultAppearance: {
      model_preset: "security_lead",
      hair_style: "fade_short",
      hair_color: "#1B1715",
      skin_tone: "#B97D56",
      eye_color: "#1F2937",
      outfit_style: "utility_hoodie",
      outfit_color: "#27272A",
      secondary_color: "#78350F",
      accent_color: "#F59E0B",
      accessory: "ar_headset",
      expression: "focused",
      height_scale: 1.03,
      width_scale: 1.02,
      glb_url: "",
    },
  },
  devops: {
    personality: "Steady release captain shipping reproducible builds, Git SHAs, and clean ZIPs.",
    skills: ["Docker Packaging", "Git Checkpoints", "SHA-256 Bundles", "Runbooks"],
    department: "Final Delivery Center",
    defaultAppearance: {
      model_preset: "devops_cap",
      hair_style: "curly_crop",
      hair_color: "#2A1B14",
      skin_tone: "#BC8258",
      eye_color: "#1E2F2C",
      outfit_style: "utility_hoodie",
      outfit_color: "#134E4A",
      secondary_color: "#1E293B",
      accent_color: "#2DD4BF",
      accessory: "lanyard_id",
      expression: "confident",
      height_scale: 1.03,
      width_scale: 1.04,
      glb_url: "",
    },
  },
};

export interface AppearancePreset {
  id: string;
  label: string;
  tagline: string;
  config: AgentAppearanceConfig;
}

export const APPEARANCE_PRESETS: AppearancePreset[] = [
  {
    id: "tech_explorer",
    label: "Tech Explorer",
    tagline: "Locs, cyan smart-glasses, utility jacket & satchel",
    config: CHARACTER_CATALOG.researcher.defaultAppearance,
  },
  {
    id: "executive",
    label: "Executive",
    tagline: "Tailored blazer, wavy bob & AR headset",
    config: CHARACTER_CATALOG.ceo.defaultAppearance,
  },
  {
    id: "analyst",
    label: "Analyst",
    tagline: "Smart cardigan, ponytail & round glasses",
    config: CHARACTER_CATALOG.ba.defaultAppearance,
  },
  {
    id: "creator",
    label: "Creator",
    tagline: "Cropped studio jacket, space-buns & beret",
    config: CHARACTER_CATALOG.designer.defaultAppearance,
  },
  {
    id: "ai_specialist",
    label: "Futurist",
    tagline: "Techwear coat, lavender bob & visor headset",
    config: CHARACTER_CATALOG.ai_eng.defaultAppearance,
  },
  {
    id: "engineer",
    label: "Engineer",
    tagline: "Bomber jacket, short fade & ID lanyard",
    config: CHARACTER_CATALOG.database.defaultAppearance,
  },
];

export const HAIR_OPTIONS: { id: HairStyle; label: string }[] = [
  { id: "locs_swept", label: "Twisted Locs" },
  { id: "wavy_bob", label: "Wavy Bob" },
  { id: "ponytail_high", label: "High Ponytail" },
  { id: "spiky_swept", label: "Spiky Swept" },
  { id: "space_buns", label: "Space Buns" },
  { id: "curly_crop", label: "Curly Crop" },
  { id: "fade_short", label: "Short Fade" },
];

export const OUTFIT_OPTIONS: { id: OutfitStyle; label: string }[] = [
  { id: "utility_hoodie", label: "Utility Jacket + Hoodie" },
  { id: "executive_blazer", label: "Executive Blazer" },
  { id: "cardigan_blouse", label: "Smart Cardigan" },
  { id: "techwear_cropped", label: "Cropped Techwear" },
  { id: "bomber_casual", label: "Studio Bomber" },
];

export const ACCESSORY_OPTIONS: { id: AccessoryStyle; label: string }[] = [
  { id: "none", label: "None" },
  { id: "smart_glasses", label: "Cyan Smart Glasses" },
  { id: "round_glasses", label: "Round Glasses" },
  { id: "wire_glasses", label: "Wire Frames" },
  { id: "ar_headset", label: "AR Headset" },
  { id: "beret_cap", label: "Studio Beret" },
  { id: "lanyard_id", label: "ID Lanyard" },
];

export const EXPRESSION_OPTIONS: { id: ExpressionStyle; label: string }[] = [
  { id: "confident", label: "Confident" },
  { id: "cheerful", label: "Cheerful" },
  { id: "focused", label: "Focused" },
  { id: "curious", label: "Curious" },
];

export const SKIN_SWATCHES = ["#F5D0B5", "#E5B597", "#C98D63", "#B97242", "#8E5A39", "#6A3E27"];
export const HAIR_SWATCHES = ["#181414", "#3A2116", "#6B3820", "#D6A85E", "#4B5563", "#C4B5FD", "#E11D48"];
export const OUTFIT_SWATCHES = ["#2F353F", "#5B21B6", "#0E7490", "#1E293B", "#86198F", "#14532D", "#134E4A", "#3730A3"];

export function getAgentAppearance(agent: Pick<AgentInfo, "agent_key" | "appearance">): AgentAppearanceConfig {
  const base =
    CHARACTER_CATALOG[agent.agent_key]?.defaultAppearance ||
    CHARACTER_CATALOG.researcher.defaultAppearance;
  if (!agent.appearance) return { ...base };
  return {
    ...base,
    ...agent.appearance,
    height_scale: agent.appearance.height_scale || base.height_scale,
    width_scale: agent.appearance.width_scale || base.width_scale,
  };
}

export function getAgentMeta(agentKey: string): CharacterMeta {
  return CHARACTER_CATALOG[agentKey] || CHARACTER_CATALOG.researcher;
}
