import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useRouter } from "../../router";
import RevealBlock from "../ui/RevealBlock";

interface ServiceData {
  number: string;
  name: string;
  description: string;
  tags: string[];
  visualId: string;
}

const SERVICES: ServiceData[] = [
  {
    number: "01",
    name: "STARTUP MVP DEVELOPMENT",
    description: "Turn an early-stage idea into a validated, production-ready digital product with high velocity and architectural rigor.",
    tags: ["React", "Node.js", "Python", "Firebase"],
    visualId: "mvp",
  },
  {
    number: "02",
    name: "WEB DEVELOPMENT",
    description: "Scalable digital experiences, mission-critical dashboards, and enterprise platforms built for longevity and conversion.",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind"],
    visualId: "web",
  },
  {
    number: "03",
    name: "MOBILE APP DEVELOPMENT",
    description: "Fluid, high-performance iOS and Android applications crafted for native responsiveness, offline capability, and daily engagement.",
    tags: ["React Native", "Swift", "Kotlin", "Expo"],
    visualId: "mobile",
  },
  {
    number: "04",
    name: "AI & GENAI",
    description: "Deploy production LLMs, intelligent autonomous agents, and custom fine-tuned workflows embedded directly into your core product.",
    tags: ["OpenAI", "LangChain", "PyTorch", "Vector DBs"],
    visualId: "ai",
  },
  {
    number: "05",
    name: "SAAS DEVELOPMENT",
    description: "Multi-tenant cloud architecture, automated tier-based billing, user onboarding funnels, and real-time revenue telemetry.",
    tags: ["AWS", "Docker", "Stripe", "GraphQL"],
    visualId: "saas",
  },
  {
    number: "06",
    name: "UI/UX DESIGN",
    description: "Editorial, conversion-driven product design systems, user journey maps, and high-fidelity interactive prototypes tested with real users.",
    tags: ["Figma", "Design Systems", "Prototypes", "User Testing"],
    visualId: "uiux",
  },
  {
    number: "07",
    name: "CLOUD & DEVOPS",
    description: "Resilient, automated cloud infrastructure with zero-downtime CI/CD pipelines, container orchestration, and multi-region failover.",
    tags: ["Terraform", "Kubernetes", "GitHub Actions", "Cloudflare"],
    visualId: "cloud",
  },
  {
    number: "08",
    name: "SOFTWARE MAINTENANCE",
    description: "Dedicated senior engineering retainer, 24/7 telemetry monitoring, continuous performance tuning, and preventative security audits.",
    tags: ["24/7 Monitoring", "Performance", "Security", "Retainer"],
    visualId: "maintenance",
  },
];

// ── MINIMAL PROCEDURAL VISUAL SYSTEM ────────────────────────────────────────
function ServiceVisual({ id, active }: { id: string; active: boolean }) {
  const strokeColor = active ? "#BE6C11" : "#6B7465";
  const accentColor = active ? "#9E7B4F" : "#CFAC7F";

  switch (id) {
    case "mvp":
      // Connected modular product blocks
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect x="6" y="6" width="11" height="11" rx="1.5" stroke={strokeColor} strokeWidth="1.5" />
          <rect x="23" y="6" width="11" height="11" rx="1.5" stroke={strokeColor} strokeWidth="1.5" />
          <rect x="14.5" y="23" width="11" height="11" rx="1.5" stroke={accentColor} strokeWidth="1.5" />
          <line x1="17" y1="11.5" x2="23" y2="11.5" stroke={strokeColor} strokeWidth="1.5" />
          <line x1="11.5" y1="17" x2="16" y2="23" stroke={strokeColor} strokeWidth="1.2" strokeDasharray="2 2" />
          <line x1="28.5" y1="17" x2="24" y2="23" stroke={strokeColor} strokeWidth="1.2" strokeDasharray="2 2" />
        </svg>
      );
    case "web":
      // Minimal browser frame
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect x="5" y="8" width="30" height="24" rx="2" stroke={strokeColor} strokeWidth="1.5" />
          <line x1="5" y1="15" x2="35" y2="15" stroke={strokeColor} strokeWidth="1.5" />
          <circle cx="9" cy="11.5" r="1" fill={accentColor} />
          <circle cx="13" cy="11.5" r="1" fill={accentColor} />
          <circle cx="17" cy="11.5" r="1" fill={accentColor} />
          <rect x="9" y="19" width="12" height="2" rx="1" fill={strokeColor} />
          <rect x="9" y="24" width="22" height="2" rx="1" fill={accentColor} opacity="0.6" />
        </svg>
      );
    case "mobile":
      // Mobile device outline
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect x="11" y="6" width="18" height="28" rx="3.5" stroke={strokeColor} strokeWidth="1.5" />
          <line x1="17" y1="9" x2="23" y2="9" stroke={accentColor} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="20" cy="30" r="1.2" fill={strokeColor} />
          <rect x="14" y="13" width="12" height="12" rx="1" stroke={accentColor} strokeWidth="1" strokeDasharray="2 2" />
        </svg>
      );
    case "ai":
      // Intelligence node with satellites
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="4.5" stroke={strokeColor} strokeWidth="1.8" fill={active ? "rgba(190,108,17,0.12)" : "none"} />
          <circle cx="20" cy="8" r="2" stroke={accentColor} strokeWidth="1.4" />
          <circle cx="31" cy="26" r="2" stroke={accentColor} strokeWidth="1.4" />
          <circle cx="9" cy="26" r="2" stroke={accentColor} strokeWidth="1.4" />
          <line x1="20" y1="12.5" x2="20" y2="15.5" stroke={strokeColor} strokeWidth="1.2" />
          <line x1="27.5" y1="24" x2="23.5" y2="22" stroke={strokeColor} strokeWidth="1.2" />
          <line x1="12.5" y1="24" x2="16.5" y2="22" stroke={strokeColor} strokeWidth="1.2" />
        </svg>
      );
    case "saas":
      // Multi-tenant cloud mesh
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <path d="M12 25C9.5 25 7.5 23 7.5 20.5C7.5 18.2 9.2 16.3 11.5 16.1C12.3 12.6 15.5 10 19.3 10C23.6 10 27.1 13.2 27.5 17.5C29.5 17.8 31 19.5 31 21.5C31 23.8 29.2 25.5 27 25.5H12Z" stroke={strokeColor} strokeWidth="1.5" />
          <line x1="15" y1="25.5" x2="15" y2="30" stroke={accentColor} strokeWidth="1.5" />
          <line x1="24" y1="25.5" x2="24" y2="30" stroke={accentColor} strokeWidth="1.5" />
          <circle cx="15" cy="30" r="1.5" fill={strokeColor} />
          <circle cx="24" cy="30" r="1.5" fill={strokeColor} />
        </svg>
      );
    case "uiux":
      // Interface wireframe structure
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect x="6" y="8" width="28" height="24" rx="2" stroke={strokeColor} strokeWidth="1.5" />
          <line x1="14" y1="8" x2="14" y2="32" stroke={strokeColor} strokeWidth="1.2" />
          <rect x="18" y="13" width="12" height="6" rx="1" stroke={accentColor} strokeWidth="1.2" />
          <rect x="18" y="22" width="12" height="6" rx="1" stroke={accentColor} strokeWidth="1.2" />
        </svg>
      );
    case "cloud":
      // Distributed cloud nodes
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect x="7" y="10" width="10" height="8" rx="1.5" stroke={strokeColor} strokeWidth="1.5" />
          <rect x="23" y="10" width="10" height="8" rx="1.5" stroke={strokeColor} strokeWidth="1.5" />
          <rect x="15" y="24" width="10" height="8" rx="1.5" stroke={accentColor} strokeWidth="1.5" />
          <line x1="12" y1="18" x2="18" y2="24" stroke={strokeColor} strokeWidth="1.2" />
          <line x1="28" y1="18" x2="22" y2="24" stroke={strokeColor} strokeWidth="1.2" />
        </svg>
      );
    case "maintenance":
      // Continuous circular orbital system
      return (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="11" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="20" cy="20" r="3.5" stroke={accentColor} strokeWidth="1.5" fill={active ? "rgba(207,172,127,0.15)" : "none"} />
          <circle cx="20" cy="9" r="2" fill={strokeColor} />
          <circle cx="20" cy="31" r="2" fill={strokeColor} />
        </svg>
      );
    default:
      return null;
  }
}

export default function Services() {
  const { navigate } = useRouter();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <section
      id="services"
      style={{
        background: "#FBF7EF",
        padding: "clamp(4rem, 8vh, 5.75rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
      }}
      aria-label="New Stars Engineering Services"
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Section Header */}
        <div style={{ marginBottom: "clamp(2.5rem, 5vh, 3.75rem)" }}>
          <RevealBlock>
            <p
              style={{
                fontSize: "0.6rem",
                fontWeight: 700,
                letterSpacing: "0.24em",
                textTransform: "uppercase",
                color: "#BE6C11",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                margin: "0 0 1rem 0",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  width: "20px",
                  height: "1px",
                  background: "#BE6C11",
                }}
              />
              Services
            </p>

            <h2
              style={{
                fontSize: "clamp(2.5rem, 6.5vw, 5.5rem)",
                fontWeight: 900,
                letterSpacing: "-0.035em",
                lineHeight: 0.93,
                color: "#1F3123",
                textTransform: "uppercase",
                margin: "0 0 clamp(1rem, 2.5vh, 1.5rem)",
              }}
            >
              FROM IDEA<br />
              TO PRODUCT.
            </h2>
          </RevealBlock>

          <p
            style={{
              fontSize: "clamp(0.95rem, 1.35vw, 1.12rem)",
              lineHeight: 1.65,
              color: "#445648",
              maxWidth: "520px",
              margin: 0,
            }}
          >
            End-to-end product engineering for ambitious startups and growing businesses. Click any service to start a
            conversation.
          </p>
        </div>

        {/* Large Horizontal Service Rows */}
        <ul
          role="list"
          style={{ listStyle: "none", margin: 0, padding: 0 }}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {SERVICES.map((srv, i) => {
            const isHovered = hoveredIdx === i;
            const hasHoverElsewhere = hoveredIdx !== null && !isHovered;

            return (
              <motion.li
                key={srv.number}
                className="service-row"
                role="button"
                tabIndex={0}
                aria-label={`Inquire about ${srv.name}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.5, delay: Math.min(i * 0.04, 0.24), ease: [0.22, 1, 0.36, 1] }}
                onClick={() => navigate("/contact")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate("/contact");
                  }
                }}
                style={{
                  borderTop: i === 0 ? "1px solid #DECDB0" : undefined,
                  borderBottom: isHovered ? "1px solid #1F3123" : "1px solid #DECDB0",
                  padding: isHovered
                    ? "clamp(1.65rem, 3vh, 2.25rem) 1.5rem"
                    : "clamp(1.5rem, 2.8vh, 2rem) 0",
                  background: isHovered ? "#F6EFE2" : "transparent",
                  cursor: "pointer",
                  transition:
                    "background 0.28s cubic-bezier(0.16, 1, 0.3, 1), padding 0.28s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s ease",
                  position: "relative",
                  borderRadius: isHovered ? "4px" : "0px",
                }}
                onMouseEnter={() => setHoveredIdx(i)}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "clamp(3rem, 5vw, 4.5rem) 1fr auto",
                    alignItems: "center",
                    gap: "clamp(1.5rem, 3vw, 3rem)",
                    opacity: hasHoverElsewhere ? 0.5 : 1,
                    transition: "opacity 0.25s ease",
                  }}
                >
                {/* 01 Number */}
                <span
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    color: isHovered ? "#BE6C11" : "#6B7465",
                    fontVariantNumeric: "tabular-nums",
                    transition: "color 0.25s ease",
                    alignSelf: "flex-start",
                    paddingTop: "0.2rem",
                  }}
                >
                  {srv.number}
                </span>

                {/* Service Details */}
                <div>
                  <h3
                    style={{
                      fontSize: "clamp(1.25rem, 2.4vw, 1.85rem)",
                      fontWeight: 900,
                      letterSpacing: "-0.02em",
                      color: "#1F3123",
                      margin: "0 0 0.5rem",
                      textTransform: "uppercase",
                      transition: "color 0.25s ease",
                    }}
                  >
                    {srv.name}
                  </h3>

                  <p
                    style={{
                      fontSize: "clamp(0.85rem, 1.15vw, 0.98rem)",
                      lineHeight: 1.62,
                      color: isHovered ? "#1F3123" : "#445648",
                      margin: "0 0 1rem",
                      maxWidth: "580px",
                      transition: "color 0.25s ease",
                    }}
                  >
                    {srv.description}
                  </p>

                  {/* Technology Tags */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                    }}
                  >
                    {srv.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontSize: "0.58rem",
                          fontWeight: 600,
                          letterSpacing: "0.12em",
                          textTransform: "uppercase",
                          padding: "2px 8px",
                          borderRadius: "2px",
                          background: isHovered ? "#FBF7EF" : "#F6EFE2",
                          border: isHovered ? "1px solid #CFAC7F" : "1px solid #DECDB0",
                          color: isHovered ? "#1F3123" : "#6B7465",
                          transition: "all 0.25s ease",
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right-Side Visual System + Arrow */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1.5rem",
                  }}
                  className="service-right-col"
                >
                  {/* Procedural minimal visual */}
                  <div
                    style={{
                      opacity: isHovered ? 1 : 0.65,
                      transform: isHovered ? "scale(1.08)" : "scale(1)",
                      transition: "opacity 0.3s ease, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    <ServiceVisual id={srv.visualId} active={isHovered} />
                  </div>

                  {/* Moving arrow */}
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      background: isHovered ? "#1F3123" : "transparent",
                      border: isHovered ? "1px solid #1F3123" : "1px solid #DECDB0",
                      color: isHovered ? "#FBF7EF" : "#6B7465",
                      transform: isHovered ? "translateX(4px)" : "translateX(0)",
                      transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    <ArrowRight size={15} strokeWidth={2.2} />
                  </div>
                </div>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .service-right-col {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}
