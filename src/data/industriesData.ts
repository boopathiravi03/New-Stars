export interface IndustryItem {
  slug: string;
  number: string;
  name: string;
  tagline: string;
  flow: string[];
  challenges: string[];
  opportunities: string[];
  solutions: string[];
  tech: string[];
  relatedProjectSlug?: string;
  relatedProjectName?: string;
  relatedLabel?: string;
}

export const INDUSTRIES_DATA: Record<string, IndustryItem> = {
  "agritech": {
    slug: "agritech",
    number: "01",
    name: "AGRITECH",
    tagline: "Transparent Agricultural Supply Chains",
    flow: ["FARMER", "PICKUP", "DEALER", "SERVICES"],
    challenges: [
      "Asymmetric commodity spot pricing disempowering rural growers",
      "Delayed logistics coordination leading to preventable post-harvest spoilage",
      "Multi-tier intermediary markups eroding farmgate margins",
    ],
    opportunities: [
      "Algorithmic price benchmarking based on regional wholesale APMC data",
      "Decentralized verified logistics booking and cold-chain monitoring",
      "Multilingual voice interfaces for non-literate agricultural workers",
    ],
    solutions: [
      "Commodity Trading & Reverse-Auction Platforms",
      "Produce Transit Telemetry & GPS Check-ins",
      "Integrated Farmgate Agronomy & Input Supply Desks",
    ],
    tech: ["Time-Series Prediction", "Offline-First Mobile PWA", "FastAPI & TimescaleDB"],
    relatedProjectSlug: "/work/farm-trading",
    relatedProjectName: "Farm Trading Product Concept",
    relatedLabel: "RELATED PROJECT CONCEPT",
  },
  "healthtech": {
    slug: "healthtech",
    number: "02",
    name: "HEALTHTECH",
    tagline: "Connected Frontline Healthcare Telemetry",
    flow: ["PATIENT", "AI ANALYSIS", "HEALTHCARE WORKFLOW", "PHC"],
    challenges: [
      "Remote primary health centers cut off by low connectivity",
      "Manual paper registers causing lost patient histories and delayed triage",
      "High cognitive burden on community health workers without diagnostic aids",
    ],
    opportunities: [
      "Deterministic, rule-based mobile triage guidance for frontline workers",
      "Encrypted universal patient records synchronized locally via SQLite",
      "Real-time outbreak and maternal risk telemetry for district medical officers",
    ],
    solutions: [
      "Frontline Health Companion Apps",
      "Primary Health Centre (PHC) Central Telemetry Consoles",
      "Automated Welfare & Healthcare Scheme Matching Engines",
    ],
    tech: ["Flutter Cross-Platform", "FHIR / HL7 Data Models", "Local SQLite WAL Sync"],
    relatedProjectSlug: "/work/vission-health",
    relatedProjectName: "Vission Health Rural Healthcare Platform",
    relatedLabel: "RELATED PROJECT CONCEPT",
  },
  "edtech": {
    slug: "edtech",
    number: "03",
    name: "EDTECH",
    tagline: "Adaptive & Multilingual Learning Systems",
    flow: ["LEARNER", "CONTENT", "AI", "PERSONALIZED LEARNING"],
    challenges: [
      "Passive video lectures resulting in sub-15% course completion rates",
      "Lack of educational materials in indigenous and vernacular mother tongues",
      "Rigid standardized testing failing diverse learning speeds",
    ],
    opportunities: [
      "Adaptive spaced-repetition algorithms tailored to student mastery",
      "Real-time audio speech pronunciation feedback using edge neural models",
      "Dynamic interactive flashcard generation from raw curriculum textbooks",
    ],
    solutions: [
      "Vernacular Language Learning Platforms",
      "Personalized Student Mastery Dashboards",
      "Conversational AI Tutors with Deterministic Lesson Boundaries",
    ],
    tech: ["Web Audio API", "IndicTrans2 Transformers", "Next.js & Supabase"],
    relatedProjectSlug: "/work/tribal-lingua-ai",
    relatedProjectName: "Tribal Lingua Multilingual AI Prototype",
    relatedLabel: "RELATED PROJECT CONCEPT",
  },
  "fintech": {
    slug: "fintech",
    number: "04",
    name: "FINTECH",
    tagline: "Algorithmic Transactions & Ledger Intelligence",
    flow: ["USER", "TRANSACTION", "DATA", "INTELLIGENCE"],
    challenges: [
      "Manual reconciliation latency across multiple banking rails and gateways",
      "High fraud detection false positive rates rejecting legitimate users",
      "Clunky checkout UX driving cart abandonment on mobile checkouts",
    ],
    opportunities: [
      "Instant automated ledger reconciliation with immutable audit logs",
      "Real-time behavioral risk scoring and biometric authorization",
      "Embedded micro-lending and milestone-based escrow smart workflows",
    ],
    solutions: [
      "Embedded Payment & B2B Invoicing Desks",
      "Automated Reconciliation & Multi-Gateway Routing Engines",
      "Risk Telemetry & Anomaly Detection Monitors",
    ],
    tech: ["Stripe Connect / Banking APIs", "PostgreSQL ACID Ledgers", "Redis Streams"],
  },
  "industrialtech": {
    slug: "industrialtech",
    number: "05",
    name: "INDUSTRIALTECH",
    tagline: "Sensor Telemetry & Automated Factory Decisions",
    flow: ["SENSORS", "DATA", "AI", "DECISION"],
    challenges: [
      "Unplanned machinery downtime costing thousands per production hour",
      "Data locked in isolated legacy PLC controllers on the factory floor",
      "Manual quality control inspection failing under high-throughput lines",
    ],
    opportunities: [
      "Predictive acoustic and vibration telemetry catching failures days in advance",
      "Edge computer vision defect identification running directly on hardware",
      "Automated preventative work orders dispatched to technician devices",
    ],
    solutions: [
      "Factory Floor Telemetry Dashboards",
      "Edge IoT Sensor Ingestion Gateways",
      "Computer Vision Quality Inspection Consoles",
    ],
    tech: ["MQTT & WebSockets", "Edge PyTorch Models", "TimescaleDB Time-Series"],
  },
  "logistics": {
    slug: "logistics",
    number: "06",
    name: "LOGISTICS",
    tagline: "End-to-End Multimodal Fleet Dispatch",
    flow: ["ORIGIN", "PICKUP", "WAREHOUSE", "DELIVERY"],
    challenges: [
      "Deadheading and empty return legs wasting fuel and capacity",
      "Fragmented proof of delivery with delayed paper sign-offs",
      "Unreliable ETAs leading to dock congestion and demurrage charges",
    ],
    opportunities: [
      "Dynamic load matching and algorithmic multi-stop route optimization",
      "Digital electronic bills of lading (eBOL) signed on mobile glass",
      "Sub-minute geofenced arrival notifications and milestone telemetry",
    ],
    solutions: [
      "Driver Mobile Telematics & POD Applications",
      "Dispatcher Central Route Optimization Command Desks",
      "Consignee Real-Time Live Map Tracking Portals",
    ],
    tech: ["Mapbox GL & Geofencing", "FastAPI Asynchronous Gateway", "Node.js Event Workers"],
  },
  "ecommerce": {
    slug: "ecommerce",
    number: "07",
    name: "E-COMMERCE",
    tagline: "Headless High-Conversion Digital Commerce",
    flow: ["CUSTOMER", "CATALOG", "ORDER", "FULFILLMENT"],
    challenges: [
      "Bloated storefront themes causing slow load times and 40%+ dropoffs",
      "Stockouts caused by desynchronized multi-warehouse inventory",
      "Generic product catalog search failing to understand customer intent",
    ],
    opportunities: [
      "Sub-second headless storefronts pre-rendered on global edge CDNs",
      "Semantic vector search and personalized recommendation carousels",
      "Streamlined one-click multi-currency checkout funnels",
    ],
    solutions: [
      "Bespoke Headless Commerce Storefronts",
      "Multi-Warehouse Inventory & ERP Sync Engines",
      "B2B Wholesale Portals with Custom Price Lists",
    ],
    tech: ["Next.js App Router", "Shopify Storefront API", "Tailwind CSS"],
  },
  "govtech": {
    slug: "govtech",
    number: "08",
    name: "GOVTECH",
    tagline: "Citizen Services & Transparent Workflows",
    flow: ["CITIZEN", "SERVICE", "WORKFLOW", "OUTCOME"],
    challenges: [
      "Physical queues and tedious paper verification delaying critical permits",
      "Zero citizen visibility into application status and SLA milestones",
      "Fragmented municipal databases without interoperable identity",
    ],
    opportunities: [
      "Mobile-first citizen portals accessible on basic smartphones",
      "Automated optical document verification and digital identity tokens",
      "Transparent public status dashboards with tamper-evident audit trails",
    ],
    solutions: [
      "Public Service Registration & Grievance Desks",
      "Automated Document Verification & Approval Pipelines",
      "Civic Telemetry & Municipal Service Dashboards",
    ],
    tech: ["Digital ID APIs", "Role-Based Immutable Audit Logs", "PostgreSQL"],
  },
  "ai-automation": {
    slug: "ai-automation",
    number: "09",
    name: "AI & AUTOMATION",
    tagline: "Autonomous Agentic Multi-Step Workflows",
    flow: ["DATA", "AI", "AUTOMATION", "ACTION"],
    challenges: [
      "High staff cognitive burnout on repetitive data extraction and email tasks",
      "Unstructured PDF documents, contracts, and invoices trapped in silos",
      "Fragile traditional RPA scripts breaking whenever a webpage changes",
    ],
    opportunities: [
      "Autonomous agent workflows that plan, reason, and self-correct across tools",
      "Multimodal document extraction with deterministic validation schemas",
      "Human-in-the-loop review queues ensuring 100% operational precision",
    ],
    solutions: [
      "Autonomous Customer Operations & Support Agents",
      "Intelligent Document Ingestion & Contract Parsing Pipelines",
      "Cross-Platform Workflow Integrations & Webhook Orchestrators",
    ],
    tech: ["LangChain & LangGraph", "OpenAI / Claude APIs", "FastAPI & Celery"],
  },
};

export const INDUSTRIES_LIST = Object.values(INDUSTRIES_DATA);
