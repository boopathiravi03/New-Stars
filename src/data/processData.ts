export interface ProcessStageItem {
  number: string;
  slug: string;
  label: string;
  heading: string;
  description: string;
  focus: string[];
  deliverables: string[];
  visualState: "star" | "network" | "product" | "system" | "scanner" | "launch" | "constellation";
  visualLabel: string;
  tangibleOutput?: string;
  shortAction?: string;
  meaning?: string;
}

export interface ProcessPrinciple {
  number: string;
  title: string;
  description: string;
}

export const PROCESS_STAGES: ProcessStageItem[] = [
  {
    number: "01",
    slug: "discover",
    label: "01 / DISCOVER",
    heading: "START WITH\nTHE RIGHT QUESTIONS.",
    description: "Before writing code, we understand the problem, the users, the business context and the opportunity.",
    focus: [
      "Problem Discovery",
      "User Research",
      "Market Understanding",
      "Technical Feasibility",
      "Opportunity Mapping"
    ],
    deliverables: [
      "Problem Definition",
      "User Insights",
      "Initial Requirements",
      "Feasibility Notes"
    ],
    visualState: "star",
    visualLabel: "ONE SMALL STAR",
    tangibleOutput: "Insights",
    shortAction: "Start with the right questions"
  },
  {
    number: "02",
    slug: "define",
    label: "02 / DEFINE",
    heading: "TURN THE IDEA\nINTO A PLAN.",
    description: "We convert research and ideas into a focused product direction with clear priorities.",
    focus: [
      "Product Strategy",
      "Requirements",
      "Feature Prioritization",
      "User Flows",
      "Technical Architecture"
    ],
    deliverables: [
      "Product Scope",
      "Feature Map",
      "User Flows",
      "Technical Direction"
    ],
    visualState: "network",
    visualLabel: "CONNECTED NETWORK",
    tangibleOutput: "Product Direction",
    shortAction: "Turn the idea into a plan"
  },
  {
    number: "03",
    slug: "design",
    label: "03 / DESIGN",
    heading: "MAKE IT\nUSEFUL AND BEAUTIFUL.",
    description: "We design interfaces that make complex technology feel simple, intuitive and purposeful.",
    focus: [
      "UX Research",
      "Information Architecture",
      "Wireframes",
      "UI Design",
      "Design Systems",
      "Prototyping"
    ],
    deliverables: [
      "Wireframes",
      "UI Screens",
      "Prototype",
      "Design System"
    ],
    visualState: "product",
    visualLabel: "DIGITAL PRODUCT",
    tangibleOutput: "Prototype",
    shortAction: "Make it useful and beautiful"
  },
  {
    number: "04",
    slug: "build",
    label: "04 / BUILD",
    heading: "ENGINEER\nTHE PRODUCT.",
    description: "Our engineers turn validated designs into reliable, scalable software.",
    focus: [
      "Frontend",
      "Backend",
      "Mobile",
      "AI",
      "APIs",
      "Databases",
      "Cloud"
    ],
    deliverables: [
      "Production Code",
      "APIs",
      "Database",
      "Integrations",
      "Working Product"
    ],
    visualState: "system",
    visualLabel: "TECHNOLOGY SYSTEM",
    tangibleOutput: "Working Product",
    shortAction: "Engineer the product"
  },
  {
    number: "05",
    slug: "test",
    label: "05 / TEST",
    heading: "MAKE IT\nREADY FOR REAL USERS.",
    description: "We validate functionality, usability, performance and reliability before launch.",
    focus: [
      "Functional Testing",
      "UI Testing",
      "Performance",
      "Security",
      "Cross-device Testing",
      "Bug Fixing"
    ],
    deliverables: [
      "QA Reports",
      "Bug Fixes",
      "Performance Checks",
      "Release Candidate"
    ],
    visualState: "scanner",
    visualLabel: "DIAGNOSTIC SCANNER",
    tangibleOutput: "Validated Experience",
    shortAction: "Validate for real users"
  },
  {
    number: "06",
    slug: "launch",
    label: "06 / LAUNCH",
    heading: "TAKE IT\nINTO THE REAL WORLD.",
    description: "We prepare the product for production and help move from development into real-world usage.",
    focus: [
      "Deployment",
      "Cloud",
      "Domain",
      "Monitoring",
      "Analytics",
      "Release"
    ],
    deliverables: [
      "Production Deployment",
      "Monitoring",
      "Analytics",
      "Release"
    ],
    visualState: "launch",
    visualLabel: "LAUNCH TRAJECTORY",
    tangibleOutput: "Production System",
    shortAction: "Take it into the real world"
  },
  {
    number: "07",
    slug: "scale",
    label: "07 / SCALE",
    heading: "BUILD WHAT\nCOMES NEXT.",
    description: "Launch is not the end. We continue improving products through new features, AI capabilities, performance optimization and continuous engineering.",
    focus: [
      "Product Analytics",
      "Optimization",
      "New Features",
      "AI Integration",
      "Cloud Scaling",
      "Maintenance"
    ],
    deliverables: [
      "Growth Roadmap",
      "New Releases",
      "Optimization",
      "Long-term Engineering"
    ],
    visualState: "constellation",
    visualLabel: "FULL CONSTELLATION",
    tangibleOutput: "Growing Platform",
    shortAction: "Build what comes next"
  }
];

export const PROCESS_STEPS = PROCESS_STAGES;

export const PROCESS_PRINCIPLES: ProcessPrinciple[] = [
  {
    number: "01",
    title: "TRANSPARENCY",
    description: "Clear scope, communication and progress."
  },
  {
    number: "02",
    title: "PRODUCT THINKING",
    description: "We focus on the problem, not just the technology."
  },
  {
    number: "03",
    title: "ITERATION",
    description: "Build, test, learn and improve."
  },
  {
    number: "04",
    title: "TECHNICAL DEPTH",
    description: "Architecture designed for real-world requirements."
  },
  {
    number: "05",
    title: "COLLABORATION",
    description: "Clients stay involved throughout the process."
  },
  {
    number: "06",
    title: "LONG-TERM THINKING",
    description: "Build for today while preparing for tomorrow."
  }
];

export const HOME_PROCESS_PREVIEW = [
  "DISCOVER",
  "DEFINE",
  "DESIGN",
  "BUILD",
  "LAUNCH",
  "SCALE"
];
