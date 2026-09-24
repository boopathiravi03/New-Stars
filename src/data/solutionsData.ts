export interface SolutionItem {
  slug: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  whoItsFor: string;
  commonChallenges: string[];
  howNewStarsHelps: string;
  capabilities: string[];
  technology: string[];
  visualFlow: string[];
  relatedWorkSlug?: string;
  relatedWorkName?: string;
}

export const SOLUTIONS_DATA: Record<string, SolutionItem> = {
  "startups": {
    slug: "startups",
    number: "01",
    title: "STARTUPS",
    tagline: "Idea to Scalable Product",
    description: "Turn ambitious ideas into focused, scalable digital products without overbuilding the first version.",
    whoItsFor: "Early-stage founders, angel-backed teams, and technical pioneers looking for architectural conviction without bureaucratic overhead.",
    commonChallenges: [
      "Over-scoping the initial product and running out of runway before launching",
      "Accumulating unmaintainable technical debt that breaks upon early user adoption",
      "Lacking senior full-stack and AI engineering expertise to ship on schedule",
    ],
    howNewStarsHelps: "We compress product strategy, rapid design validation, and modular engineering into focused sprints, delivering a production-grade MVP that validates product-market fit.",
    capabilities: [
      "Idea Validation",
      "Product Strategy",
      "UI/UX Design",
      "MVP Development",
      "AI Integration",
      "Launch Support",
      "Product Scaling",
    ],
    technology: [
      "React & Next.js",
      "FastAPI & Node.js",
      "React Native",
      "PostgreSQL & Redis",
      "OpenAI & LLM Tooling",
    ],
    visualFlow: ["IDEA", "PROTOTYPE", "MVP", "LAUNCH", "SCALE"],
    relatedWorkSlug: "/work/farm-trading",
    relatedWorkName: "Farm Trading Product Concept",
  },
  "small-business": {
    slug: "small-business",
    number: "02",
    title: "SMALL BUSINESSES",
    tagline: "Operational Automation & Custom Tools",
    description: "Replace repetitive processes and disconnected tools with software designed around the way your business works.",
    whoItsFor: "Growing businesses, regional operators, and specialty service providers constrained by generic, disjointed SaaS subscriptions.",
    commonChallenges: [
      "Manual spreadsheet data entry causing human errors and operational delays",
      "Paying high monthly seat fees for monolithic SaaS tools that only fit 30% of actual needs",
      "Lack of real-time visibility across inventory, billing, and customer fulfillment",
    ],
    howNewStarsHelps: "We architect bespoke internal tools, customer-facing portals, and automated data pipelines that eliminate manual labor and unite your entire operating stack.",
    capabilities: [
      "Business Automation",
      "Custom Web Apps",
      "Mobile Field Apps",
      "Telemetry Dashboards",
      "AI Assistants",
      "CRM & ERP Integrations",
    ],
    technology: [
      "TypeScript & Tailwind",
      "Tailored API Gateways",
      "SQLite / Cloud SQL",
      "Automated Webhooks",
      "Stripe Billing",
    ],
    visualFlow: ["BUSINESS", "DATA", "AUTOMATION", "INSIGHTS"],
    relatedWorkSlug: "/work/farm-trading",
    relatedWorkName: "Agricultural Supply Chain Platform",
  },
  "enterprise": {
    slug: "enterprise",
    number: "03",
    title: "ENTERPRISES",
    tagline: "High-Throughput Distributed Architecture",
    description: "Build and modernize software systems with scalable architecture, integrations and intelligent automation.",
    whoItsFor: "Engineering leaders, CTOs, and innovation heads within established organizations seeking dedicated high-craft technical partnership.",
    commonChallenges: [
      "Siloed departmental databases that do not talk to modern customer touchpoints",
      "Security compliance and strict multi-tenant access control requirements",
      "Difficulty innovating rapidly within entrenched legacy IT infrastructure",
    ],
    howNewStarsHelps: "We architect decoupled microservices, unified enterprise API layers, and private cloud deployments engineered for 99.99% uptime and zero-downtime rollouts.",
    capabilities: [
      "Custom Platforms",
      "API Integration",
      "AI Systems",
      "Cloud Architecture",
      "Workflow Automation",
      "Modernization",
    ],
    technology: [
      "Kubernetes & Docker",
      "Golang & Python",
      "Kafka / Event-Driven",
      "Terraform IaC",
      "Multi-Region AWS / GCP",
    ],
    visualFlow: ["DISTRIBUTED SYSTEMS", "UNIFIED API", "ENTERPRISE HUB", "INTELLIGENT INSIGHTS"],
    relatedWorkSlug: "/work/vission-health",
    relatedWorkName: "Vission Health Rural Telemetry Platform",
  },
  "digital-transformation": {
    slug: "digital-transformation",
    number: "04",
    title: "DIGITAL TRANSFORMATION",
    tagline: "Legacy to Cloud-Native Evolution",
    description: "Turn manual and disconnected processes into connected, data-driven digital workflows.",
    whoItsFor: "Organizations transitioning away from paper-based, analog, or monolithic desktop installations to modern cloud ecosystems.",
    commonChallenges: [
      "Mission-critical operations tethered to obsolete on-premises servers",
      "Fear of operational downtime during system transitions",
      "Staff friction adopting poorly designed enterprise software",
    ],
    howNewStarsHelps: "We execute phased, risk-mitigated migrations, wrapping existing legacy backends with modern reactive interfaces before systematically upgrading core data pipelines.",
    capabilities: [
      "Process Automation",
      "Legacy Modernization",
      "Data Systems",
      "AI Adoption",
      "Cloud Migration",
      "Digital Platforms",
    ],
    technology: [
      "Next.js Hybrid SSR",
      "GraphQL Gateway",
      "Cloudflare Workers",
      "Elastic Data Pipelines",
      "Modern Design Systems",
    ],
    visualFlow: ["LEGACY SYSTEMS", "DIGITAL LAYER", "CONNECTED ECOSYSTEM"],
    relatedWorkSlug: "/work/tribal-lingua-ai",
    relatedWorkName: "Tribal Lingua Multilingual AI Prototype",
  },
};

export const SOLUTIONS_LIST = Object.values(SOLUTIONS_DATA);
