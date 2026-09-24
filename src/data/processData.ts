export interface ProcessStep {
  number: string;
  slug: string;
  phaseLabel: string;
  heading: string;
  description: string;
  deliverables: string[];
  meaning?: string;
  shortAction: string;
  tangibleOutput: string;
  techNodes?: string[];
}

export interface ProcessPrinciple {
  number: string;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: "01",
    slug: "discover",
    phaseLabel: "01 / DISCOVER",
    heading: "UNDERSTAND\nTHE PROBLEM.",
    description: "Before writing code, we understand the business, users, constraints and opportunity.",
    shortAction: "Understand the problem",
    meaning: "WE FIND THE SIGNAL.",
    tangibleOutput: "Insights",
    deliverables: [
      "Discovery Workshop",
      "User & Market Research",
      "Problem Definition",
      "Technical Feasibility",
      "Initial Product Direction"
    ]
  },
  {
    number: "02",
    slug: "define",
    phaseLabel: "02 / DEFINE",
    heading: "TURN\nUNCERTAINTY\nINTO DIRECTION.",
    description: "We transform research into a clear product scope, feature priorities and technical direction.",
    shortAction: "Turn uncertainty into direction",
    tangibleOutput: "Product Direction",
    deliverables: [
      "Product Requirements",
      "Feature Prioritization",
      "User Flows",
      "Technical Architecture",
      "MVP Roadmap"
    ]
  },
  {
    number: "03",
    slug: "design",
    phaseLabel: "03 / DESIGN",
    heading: "DESIGN THE\nEXPERIENCE.",
    description: "We design interfaces that make complex technology simple, useful and intuitive.",
    shortAction: "Design intuitive interfaces",
    tangibleOutput: "Prototype",
    deliverables: [
      "UX Architecture",
      "Wireframes",
      "UI Design",
      "Design System",
      "Interactive Prototype"
    ]
  },
  {
    number: "04",
    slug: "build",
    phaseLabel: "04 / BUILD",
    heading: "ENGINEER\nTHE PRODUCT.",
    description: "Our engineers turn the approved product direction into a working digital system.",
    shortAction: "Engineer the product",
    tangibleOutput: "Working Product",
    techNodes: ["WEB", "MOBILE", "API", "DATABASE", "AI", "CLOUD"],
    deliverables: [
      "Frontend",
      "Backend",
      "Mobile",
      "APIs",
      "Database",
      "AI Integration",
      "Cloud Infrastructure"
    ]
  },
  {
    number: "05",
    slug: "test",
    phaseLabel: "05 / TEST",
    heading: "MAKE IT\nREADY FOR REAL USERS.",
    description: "We test the product across functionality, usability, performance and reliability before launch.",
    shortAction: "Validate and harden systems",
    tangibleOutput: "Validated Experience",
    deliverables: [
      "Functional Testing",
      "UI Testing",
      "API Testing",
      "Performance Testing",
      "Bug Fixing",
      "User Validation"
    ]
  },
  {
    number: "06",
    slug: "launch",
    phaseLabel: "06 / LAUNCH",
    heading: "MOVE FROM\nBUILD TO REALITY.",
    description: "We prepare the product for deployment and real-world usage.",
    shortAction: "Deploy to production",
    tangibleOutput: "Production System",
    deliverables: [
      "Deployment",
      "Production Configuration",
      "Analytics",
      "Monitoring",
      "Documentation",
      "Launch Support"
    ]
  },
  {
    number: "07",
    slug: "scale",
    phaseLabel: "07 / SCALE",
    heading: "KEEP\nMOVING FORWARD.",
    description: "Launch is not the end. We help products evolve through new features, optimization, AI and infrastructure.",
    shortAction: "Scale into an ecosystem",
    meaning: "PRODUCT → PLATFORM → ECOSYSTEM",
    tangibleOutput: "Growing Platform",
    deliverables: [
      "Feature Development",
      "Performance Optimization",
      "AI Enhancement",
      "Cloud Scaling",
      "Maintenance",
      "Product Evolution"
    ]
  }
];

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
