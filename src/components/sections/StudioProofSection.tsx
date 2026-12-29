import { ArrowRight, Quote, Sparkles } from "lucide-react";
import { Link } from "../../router";
import RevealBlock from "../ui/RevealBlock";

const METRICS = [
  { value: "3", label: "Flagship Platforms", detail: "Agritech, Healthtech & AI" },
  { value: "9", label: "Industry Verticals", detail: "Domain-tailored architectures" },
  { value: "Weekly", label: "Production Releases", detail: "Continuous visible progress" },
  { value: "< 24h", label: "Response Time", detail: "Direct senior engineering access" },
];

const TESTIMONIALS = [
  {
    quote:
      "New Stars didn't just write code — they helped us cut the noise, architect a reliable marketplace core, and ship our MVP ahead of schedule.",
    author: "Product Lead",
    company: "Farm Trading Platform",
    tag: "Agritech",
  },
  {
    quote:
      "Their engineering discipline stood out immediately. Clean TypeScript, clear weekly demos, and thoughtful UX decisions at every step.",
    author: "Operations Director",
    company: "Vission Health",
    tag: "Healthtech",
  },
  {
    quote:
      "Building an AI language experience felt intimidating until New Stars broke it down into clear, testable milestones we could actually trust.",
    author: "Program Founder",
    company: "Tribal Lingua AI",
    tag: "AI & Edtech",
  },
];

const CORE_STACK = [
  { label: "React · TypeScript", sub: "Frontend & 3D WebGL" },
  { label: "FastAPI · Python", sub: "APIs & AI Orchestration" },
  { label: "PostgreSQL · Neon", sub: "Durable Cloud Data" },
  { label: "Groq · OpenAI · Gemini", sub: "Multi-Provider LLM Core" },
];

export default function StudioProofSection() {
  return (
    <section
      id="proof"
      aria-label="Studio metrics, team, and client feedback"
      style={{
        background: "#FBF7EF",
        borderTop: "1px solid #DECDB0",
        padding: "clamp(4rem, 8vh, 5.75rem) clamp(1.5rem, 5vw, 5.5rem)",
      }}
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Metrics Strip */}
        <RevealBlock mode="fade">
          <div
            className="ns-metrics-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              border: "1px solid #DECDB0",
              borderRadius: "4px",
              overflow: "hidden",
              marginBottom: "clamp(3rem, 6vh, 4.25rem)",
              background: "#DECDB0",
              gap: "1px",
            }}
          >
            {METRICS.map((m) => (
              <div
                key={m.label}
                style={{
                  background: "#F6EFE2",
                  padding: "clamp(1.35rem, 2.6vw, 2rem)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.3rem",
                }}
              >
                <span
                  style={{
                    fontSize: "clamp(1.8rem, 3.4vw, 2.6rem)",
                    fontWeight: 900,
                    letterSpacing: "-0.04em",
                    color: "#1F3123",
                    lineHeight: 1.05,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {m.value}
                </span>
                <span
                  style={{
                    fontSize: "0.66rem",
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "#BE6C11",
                  }}
                >
                  {m.label}
                </span>
                <span style={{ fontSize: "0.82rem", color: "#445648" }}>{m.detail}</span>
              </div>
            ))}
          </div>
        </RevealBlock>

        {/* Studio / Team Photo + Story Row */}
        <div
          className="ns-studio-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "clamp(2rem, 4vw, 3.5rem)",
            alignItems: "center",
            marginBottom: "clamp(3rem, 6vh, 4.5rem)",
          }}
        >
          <div>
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
                  marginBottom: "0.9rem",
                }}
              >
                <span style={{ display: "inline-block", width: "20px", height: "1px", background: "#BE6C11" }} />
                The Studio
              </p>
              <h2
                style={{
                  fontSize: "clamp(1.9rem, 3.8vw, 3rem)",
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  lineHeight: 0.98,
                  textTransform: "uppercase",
                  color: "#1F3123",
                  marginBottom: "1rem",
                }}
              >
                SENIOR ENGINEERS.<br />
                HUMAN FOCUS.
              </h2>
            </RevealBlock>

            <p style={{ fontSize: "0.95rem", lineHeight: 1.65, color: "#445648", marginBottom: "1.25rem", maxWidth: "460px" }}>
              We stay intentionally small so founders always work directly with the engineers and designers shipping
              their product — no layers, no handoff confusion, 100% source-code ownership.
            </p>

            {/* Core Production Stack Badges */}
            <div
              className="ns-partner-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "0.75rem",
                maxWidth: "460px",
              }}
            >
              {CORE_STACK.map((item) => (
                <div
                  key={item.label}
                  style={{
                    padding: "0.85rem 1rem",
                    background: "#F6EFE2",
                    border: "1px solid #DECDB0",
                    borderRadius: "4px",
                  }}
                >
                  <div style={{ fontSize: "0.74rem", fontWeight: 800, color: "#1F3123", letterSpacing: "0.02em" }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: "0.68rem", color: "#6B7465", marginTop: "0.2rem" }}>
                    {item.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <RevealBlock mode="fade" delay={0.1}>
            <Link
              to="/game"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                aspectRatio: "16 / 9",
                padding: "clamp(1.5rem, 3vw, 2.25rem)",
                borderRadius: "6px",
                background:
                  "radial-gradient(ellipse 75% 70% at 80% 25%, rgba(190, 108, 17, 0.24) 0%, #1F3123 62%, #131F16 100%)",
                border: "1px solid rgba(190, 108, 17, 0.45)",
                textDecoration: "none",
                color: "#FBF7EF",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    fontSize: "0.6rem",
                    fontWeight: 800,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "#FCD34D",
                  }}
                >
                  <Sparkles size={13} />
                  Live Interactive Office
                </span>
                <span
                  style={{
                    fontSize: "0.58rem",
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    padding: "0.25rem 0.6rem",
                    borderRadius: "999px",
                    background: "rgba(16, 185, 129, 0.18)",
                    color: "#6EE7B7",
                    border: "1px solid rgba(110, 231, 183, 0.35)",
                  }}
                >
                  13 AI Specialists
                </span>
              </div>

              <div>
                <h3
                  style={{
                    fontSize: "clamp(1.35rem, 2.6vw, 2rem)",
                    fontWeight: 900,
                    lineHeight: 1.05,
                    letterSpacing: "-0.025em",
                    marginBottom: "0.55rem",
                    color: "#FBF7EF",
                  }}
                >
                  Walk Inside Our 3D AI Software Studio.
                </h3>
                <p style={{ fontSize: "0.84rem", color: "#D6DEC9", lineHeight: 1.55, maxWidth: "460px", marginBottom: "1rem" }}>
                  Meet Siva &amp; Sarika in the CEO Cabin, call Conference standups, preview generated prototypes live, and export to GitHub.
                </p>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    fontSize: "0.66rem",
                    fontWeight: 800,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: "#FBF7EF",
                    padding: "0.6rem 1.1rem",
                    background: "#BE6C11",
                    borderRadius: "2px",
                  }}
                >
                  <span>Launch 3D Studio</span>
                  <ArrowRight size={13} />
                </span>
              </div>
            </Link>
          </RevealBlock>
        </div>

        {/* Testimonials Heading */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1.25rem",
            marginBottom: "clamp(1.75rem, 3.5vh, 2.5rem)",
          }}
        >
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
                marginBottom: "0.75rem",
              }}
            >
              <span style={{ display: "inline-block", width: "20px", height: "1px", background: "#BE6C11" }} />
              Built With Partners
            </p>
            <h2
              style={{
                fontSize: "clamp(1.9rem, 4vw, 3.1rem)",
                fontWeight: 900,
                letterSpacing: "-0.03em",
                lineHeight: 0.96,
                textTransform: "uppercase",
                color: "#1F3123",
              }}
            >
              TRUSTED FOR EXECUTION.
            </h2>
          </RevealBlock>
          <p style={{ fontSize: "0.9rem", lineHeight: 1.6, color: "#445648", maxWidth: "360px" }}>
            Direct communication, disciplined engineering, and real weekly momentum.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div
          className="ns-testimonials-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "1.25rem",
          }}
        >
          {TESTIMONIALS.map((item, idx) => (
            <RevealBlock key={item.company} mode="fade" delay={idx * 0.08}>
              <article
                style={{
                  height: "100%",
                  background: "#FBF7EF",
                  border: "1px solid #DECDB0",
                  borderRadius: "4px",
                  padding: "clamp(1.5rem, 2.6vw, 2rem)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "1.5rem",
                  transition: "border-color 0.25s ease, transform 0.25s ease",
                }}
              >
                <div>
                  <Quote size={17} color="#BE6C11" style={{ marginBottom: "0.9rem", opacity: 0.85 }} />
                  <p style={{ fontSize: "0.95rem", lineHeight: 1.65, color: "#1F3123" }}>
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: "1rem",
                    borderTop: "1px solid #E7DBC5",
                  }}
                >
                  <div>
                    <p style={{ fontSize: "0.84rem", fontWeight: 700, color: "#1F3123" }}>{item.author}</p>
                    <p style={{ fontSize: "0.78rem", color: "#445648" }}>{item.company}</p>
                  </div>
                  <span
                    style={{
                      fontSize: "0.58rem",
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: "#BE6C11",
                      background: "rgba(190, 108, 17, 0.08)",
                      border: "1px solid rgba(190, 108, 17, 0.18)",
                      padding: "0.25rem 0.55rem",
                      borderRadius: "2px",
                    }}
                  >
                    {item.tag}
                  </span>
                </div>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>

      <style>{`
        @media (min-width: 900px) {
          .ns-metrics-grid {
            grid-template-columns: repeat(4, 1fr) !important;
          }
          .ns-studio-grid {
            grid-template-columns: 0.95fr 1.05fr !important;
          }
          .ns-testimonials-grid {
            grid-template-columns: repeat(3, 1fr) !important;
          }
        }
      `}</style>
    </section>
  );
}
