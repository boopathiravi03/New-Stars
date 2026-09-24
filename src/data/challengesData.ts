export interface ChallengeItem {
  id: string;
  problem: string;
  diagnosis: string;
  approach: string[];
  deliverables: string[];
  timeline: string;
  ctaText: string;
}

export const CHALLENGES_DATA: ChallengeItem[] = [
  {
    id: "idea",
    problem: "I have an idea but don't know where to start.",
    diagnosis: "You have a compelling hypothesis but need technical clarity, feature prioritization, and an architectural roadmap.",
    approach: ["DISCOVER", "DEFINE", "PROTOTYPE", "BUILD", "LAUNCH"],
    deliverables: ["Technical Scoping Document", "Interactive Figma Wireframes", "Architecture Blueprint & Budget"],
    timeline: "2 to 3 Weeks (Discovery Sprint)",
    ctaText: "TALK ABOUT YOUR IDEA →",
  },
  {
    id: "mvp",
    problem: "I need an MVP.",
    diagnosis: "You need a functional, high-craft product launched rapidly to validate user demand, onboard early adopters, or raise capital.",
    approach: ["SCOPE", "DESIGN", "RAPID BUILD", "QA", "PRODUCTION LAUNCH"],
    deliverables: ["Full-Stack Production App", "Automated User Onboarding & Auth", "Analytics & Error Telemetry"],
    timeline: "6 to 8 Weeks",
    ctaText: "SCOPING YOUR MVP →",
  },
  {
    id: "manual",
    problem: "My business still depends on manual processes.",
    diagnosis: "Repetitive spreadsheet workflows, paper trails, and human re-entry are bottlenecking your growth and introducing errors.",
    approach: ["AUDIT", "PROCESS MAP", "AUTOMATE", "INTEGRATE", "DEPLOY"],
    deliverables: ["Custom Operations Dashboard", "Automated Webhook Pipelines", "Role-Based Staff Access Portal"],
    timeline: "4 to 6 Weeks",
    ctaText: "AUTOMATE YOUR WORKFLOW →",
  },
  {
    id: "app",
    problem: "I need a web or mobile application.",
    diagnosis: "You require a bespoke customer-facing digital product with native responsiveness, fluid animations, and high conversion.",
    approach: ["UX ARCHITECTURE", "CROSS-PLATFORM DEV", "API INTEGRATION", "APP STORE SUBMISSION"],
    deliverables: ["iOS & Android Apps (React Native/Flutter)", "Responsive Web Application", "Content Management Backend"],
    timeline: "8 to 12 Weeks",
    ctaText: "BUILD YOUR APP →",
  },
  {
    id: "ai",
    problem: "I want to add AI to my product.",
    diagnosis: "You want to move beyond gimmicky wrappers and embed production-grade LLMs, vector search, or autonomous agents into your software.",
    approach: ["DATA EVALUATION", "MODEL SELECTION", "PIPELINE ENGINEERING", "EVALS & LATENCY TUNING"],
    deliverables: ["RAG Vector Pipeline", "Fine-Tuned Prompt Infrastructure", "Deterministic Fallbacks & Guardrails"],
    timeline: "4 to 6 Weeks",
    ctaText: "INTEGRATE AI →",
  },
  {
    id: "modernize",
    problem: "Our existing software needs modernization.",
    diagnosis: "Your legacy codebase is slow, brittle, hard to maintain, or failing modern security and cloud performance standards.",
    approach: ["DECOUPLING", "API WRAPPING", "INCREMENTAL REWRITE", "ZERO-DOWNTIME CUTOVER"],
    deliverables: ["Modern React/TypeScript Frontend", "Refactored Cloud Microservices", "CI/CD Pipeline & Automated Tests"],
    timeline: "Phased 6 to 16 Weeks",
    ctaText: "MODERNIZE YOUR STACK →",
  },
  {
    id: "connect",
    problem: "We need to connect multiple systems.",
    diagnosis: "Disjointed tools, external vendor APIs, and siloed databases need a unified, real-time synchronization layer.",
    approach: ["API AUDIT", "MIDDLEWARE ARCHITECTURE", "EVENT-DRIVEN SYNC", "RETRY QUEUES"],
    deliverables: ["Unified GraphQL / REST Middleware", "Event-Driven Webhook Broker", "Live Sync Monitoring Dashboard"],
    timeline: "3 to 6 Weeks",
    ctaText: "CONNECT YOUR SYSTEMS →",
  },
  {
    id: "scale",
    problem: "We need to scale an existing product.",
    diagnosis: "Your user base is expanding, causing database locks, slow response times, or infrastructure cost spikes.",
    approach: ["LOAD TESTING", "DB OPTIMIZATION", "EDGE CACHING", "ELASTIC CLUSTER DEPLOYMENT"],
    deliverables: ["Database Indexing & Read Replicas", "Global Edge CDN Configuration", "Auto-Scaling Microservices Infrastructure"],
    timeline: "4 to 8 Weeks",
    ctaText: "SCALE YOUR ARCHITECTURE →",
  },
];
