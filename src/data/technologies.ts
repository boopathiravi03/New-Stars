export interface TechnologyCategory {
  id: string;
  number: string;
  title: string;
  heading: string;
  description: string;
  technologies: string[];
  visualType: string;
  visualSummary: string;
  flowSteps: string[];
}

export interface TechnologyMatrixRow {
  domain: string;
  build: string;
  scale: string;
  intelligence: string;
}

export interface ProjectTechMap {
  number: string;
  title: string;
  category: string;
  label: string;
  techTags: string[];
  description: string;
  slug: string;
}

export interface ArchitectureLayer {
  id: string;
  name: string;
  subTitle: string;
  description: string;
  technologies: string[];
}

export interface TechPrinciple {
  number: string;
  title: string;
  description: string;
}

export const TECHNOLOGY_CATEGORIES: TechnologyCategory[] = [
  {
    id: "frontend",
    number: "01",
    title: "FRONTEND",
    heading: "FRONTEND",
    description: "Interfaces engineered for performance, accessibility and modern product experiences.",
    technologies: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS"],
    visualType: "layered-ui",
    visualSummary: "Layered spatial viewport with component hierarchies and design tokens",
    flowSteps: ["Design Tokens", "Component Tree", "State Hydration", "Edge Rendering", "Interactive UI"]
  },
  {
    id: "backend",
    number: "02",
    title: "BACKEND",
    heading: "BACKEND",
    description: "Reliable application logic, APIs and services designed around real product requirements.",
    technologies: ["Node.js", "Python", "FastAPI", "Java", "Spring Boot"],
    visualType: "pipeline-flow",
    visualSummary: "End-to-end request routing from ingress gateway to transactional storage",
    flowSteps: ["Client Request", "API Gateway", "Business Logic", "Microservice", "Database Record"]
  },
  {
    id: "mobile",
    number: "03",
    title: "MOBILE",
    heading: "MOBILE",
    description: "Native and cross-platform mobile experiences designed for real users and real-world conditions.",
    technologies: ["Flutter", "Kotlin", "React Native"],
    visualType: "device-chassis",
    visualSummary: "Adaptive mobile viewport with hardware-accelerated gestures and offline sync",
    flowSteps: ["Native Bridge", "Reactive Store", "Gesture Engine", "Local SQLite", "Cloud Sync"]
  },
  {
    id: "ai-ml",
    number: "04",
    title: "AI & MACHINE LEARNING",
    heading: "AI & MACHINE LEARNING",
    description: "Intelligent capabilities that make products more useful, adaptive and automated.",
    technologies: ["LLMs", "RAG", "AI Agents", "Computer Vision", "NLP", "Speech AI"],
    visualType: "neural-network",
    visualSummary: "Multi-stage pipeline: Data Ingestion → Embedding Model → Context RAG → Action Agent",
    flowSteps: ["DATA", "MODEL", "INTELLIGENCE", "ACTION"]
  },
  {
    id: "database",
    number: "05",
    title: "DATABASE",
    heading: "DATABASE",
    description: "Data architectures designed for reliability, performance and product growth.",
    technologies: ["PostgreSQL", "MySQL", "MongoDB", "Firebase", "Supabase"],
    visualType: "storage-cluster",
    visualSummary: "ACID-compliant transactional relational stores and high-concurrency document streams",
    flowSteps: ["Schema Engine", "Indexing Trees", "Read Replicas", "WAL Persistence", "Analytical Mirror"]
  },
  {
    id: "cloud-devops",
    number: "06",
    title: "CLOUD & DEVOPS",
    heading: "CLOUD & DEVOPS",
    description: "Infrastructure and deployment systems built for reliable operation and scalable growth.",
    technologies: ["AWS", "Azure", "Google Cloud", "Docker", "CI/CD"],
    visualType: "container-infra",
    visualSummary: "Automated container builds, declarative infrastructure and real-time observability",
    flowSteps: ["APPLICATION", "CONTAINER", "CLOUD", "MONITORING"]
  },
  {
    id: "apis-integrations",
    number: "07",
    title: "APIs & INTEGRATIONS",
    heading: "APIs & INTEGRATIONS",
    description: "Connect products, services and data into a single working ecosystem.",
    technologies: ["REST APIs", "Webhooks", "Authentication", "Third-party APIs", "Microservices"],
    visualType: "integration-hub",
    visualSummary: "Unified message brokers, OAuth2 identity federation and event-driven webhooks",
    flowSteps: ["API Contract", "Auth Protocol", "Event Broker", "Downstream Service", "Webhook Callback"]
  },
  {
    id: "design",
    number: "08",
    title: "DESIGN",
    heading: "PRODUCT DESIGN",
    description: "Interfaces designed around clarity, usability and the behavior of real users.",
    technologies: ["Figma", "Design Systems", "Prototyping", "UX Research", "Interaction Design"],
    visualType: "design-system",
    visualSummary: "Progressive transformation from wireframe to interactive design system",
    flowSteps: ["wireframe", "prototype", "design system", "product"]
  }
];

export const TECHNOLOGY_MATRIX: TechnologyMatrixRow[] = [
  {
    domain: "WEB",
    build: "React",
    scale: "Next.js",
    intelligence: "AI APIs"
  },
  {
    domain: "MOBILE",
    build: "Flutter",
    scale: "Cloud",
    intelligence: "AI"
  },
  {
    domain: "BACKEND",
    build: "Python",
    scale: "Docker",
    intelligence: "APIs"
  },
  {
    domain: "DATA",
    build: "PostgreSQL",
    scale: "Cloud",
    intelligence: "Analytics"
  },
  {
    domain: "AI",
    build: "LLMs",
    scale: "RAG",
    intelligence: "Agents"
  }
];

export const PROJECT_TECH_MAPS: ProjectTechMap[] = [
  {
    number: "01",
    title: "FARM TRADING",
    category: "AgriTech",
    label: "RELATED PROJECT CONCEPT",
    techTags: ["AI", "WEB", "MOBILE", "DATA", "CLOUD"],
    description: "Multi-party agricultural commodity marketplace connecting regional producers with real-time dynamic pricing, mandi liquidity feeds, and cold-chain route intelligence.",
    slug: "/work/farm-trading"
  },
  {
    number: "02",
    title: "VISSION HEALTH",
    category: "HealthTech",
    label: "RELATED PROJECT CONCEPT",
    techTags: ["AI", "MOBILE", "CLOUD", "BACKEND"],
    description: "Real-time biometric computer vision and gait analysis platform delivering precision physical therapy posture tracking on consumer mobile hardware.",
    slug: "/work/vission-health"
  },
  {
    number: "03",
    title: "TRIBAL LINGUA AI",
    category: "Language Technology",
    label: "RELATED PROJECT CONCEPT",
    techTags: ["AI", "NLP", "PYTHON", "BACKEND"],
    description: "Acoustic preservation and automated linguistic model architecture for low-resource oral dialects utilizing phoneme cross-attention Transformers.",
    slug: "/work/tribal-lingua-ai"
  }
];

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    id: "user",
    name: "USER LAYER",
    subTitle: "Consumers, Enterprise Operators, Device Clients",
    description: "Primary touchpoint interfaces interacting via web browsers, native mobile touch screens, hardware kiosks, and background automated agents.",
    technologies: ["Chrome", "iOS / Android", "Edge Touch Kiosks", "Headless Bots"]
  },
  {
    id: "frontend-mobile",
    name: "WEB / MOBILE",
    subTitle: "Client Application Runtimes",
    description: "High-concurrency reactive rendering engines delivering fluid 60fps microinteractions, offline data caching, and accessible layout trees.",
    technologies: ["React", "Next.js", "TypeScript", "Flutter", "Tailwind CSS"]
  },
  {
    id: "api",
    name: "API GATEWAY",
    subTitle: "Edge Routing, Auth & Rate Limiting",
    description: "Unified ingress layer verifying JWT cryptographic signatures, throttling malicious traffic bursts, and translating public REST/GraphQL contracts to internal microservices.",
    technologies: ["FastAPI", "Kong / Envoy", "OAuth2 / JWT", "WebSockets"]
  },
  {
    id: "backend",
    name: "BACKEND SERVICES",
    subTitle: "Domain Logic & Orchestration",
    description: "Modular microservices implementing core business rules, transactional payment state machines, asynchronous job queues, and cross-system notifications.",
    technologies: ["Python", "Node.js", "FastAPI", "Java / Spring", "Celery / Redis"]
  },
  {
    id: "database",
    name: "DATABASE & CACHE",
    subTitle: "Transactional Persistence & Streams",
    description: "Strict ACID relational engines paired with sub-millisecond in-memory cache stores and distributed search indices for high-volume read/write operations.",
    technologies: ["PostgreSQL", "Supabase", "Redis", "Elasticsearch"]
  },
  {
    id: "ai",
    name: "AI & INTELLIGENCE",
    subTitle: "Cognitive Models, RAG & Agents",
    description: "Intelligent capabilities such as language understanding, semantic vector search, dynamic predictions, document extraction, and computer vision classification.",
    technologies: ["OpenAI / Anthropic APIs", "LangChain / LlamaIndex", "pgvector", "PyTorch"]
  },
  {
    id: "cloud",
    name: "CLOUD & INFRASTRUCTURE",
    subTitle: "Container Orchestration & Global Delivery",
    description: "Containerized deployment clusters with automated CI/CD pipelines, multi-region CDN caching, VPC network isolation, and telemetry metrics logging.",
    technologies: ["AWS", "Google Cloud", "Docker", "Terraform", "Datadog / Prometheus"]
  }
];

export const TECHNOLOGY_FLOW_STEPS = [
  { step: "01", name: "IDEA", desc: "Product vision and domain challenge" },
  { step: "02", name: "PRODUCT DESIGN", desc: "User journeys, tokens and spatial wireframes" },
  { step: "03", name: "FRONTEND + MOBILE", desc: "High-performance reactive user interfaces" },
  { step: "04", name: "BACKEND + APIs", desc: "Reliable domain orchestration and security contracts" },
  { step: "05", name: "DATA", desc: "Structured ACID storage and low-latency caches" },
  { step: "06", name: "AI", desc: "Cognitive augmentation, embeddings and agents" },
  { step: "07", name: "CLOUD", desc: "Automated container pipelines and global infra" },
  { step: "08", name: "PRODUCT", desc: "Production software operating at scale" }
];

export const TECH_PRINCIPLES: TechPrinciple[] = [
  {
    number: "01",
    title: "PURPOSE OVER HYPE",
    description: "We choose technology because it solves a problem, not because it is trending."
  },
  {
    number: "02",
    title: "SCALE WITH INTENT",
    description: "Architecture should match the current product while leaving room for growth."
  },
  {
    number: "03",
    title: "SECURITY BY DESIGN",
    description: "Security and responsible engineering should be considered throughout development."
  },
  {
    number: "04",
    title: "SIMPLE WHERE POSSIBLE",
    description: "Complexity should exist only when it creates value."
  }
];
