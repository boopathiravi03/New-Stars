import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { Link } from "../../router";
import FarmTradingVisual from "../work/FarmTradingVisual";
import VissionHealthVisual from "../work/VissionHealthVisual";
import TribalLinguaVisual from "../work/TribalLinguaVisual";

gsap.registerPlugin(ScrollTrigger);

export default function SelectedWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const proj1Ref = useRef<HTMLDivElement>(null);
  const proj2Ref = useRef<HTMLDivElement>(null);
  const proj3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      [proj1Ref, proj2Ref, proj3Ref].forEach((ref) => {
        if (!ref.current) return;

        gsap.fromTo(
          ref.current,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ref.current,
              start: "top 80%",
              toggleActions: "play none none none",
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="work"
      style={{
        background: "#FFFFFF",
        padding: "clamp(6rem, 12vh, 10rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
      }}
      aria-label="Selected Work & Case Studies"
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Section Editorial Intro */}
        <div style={{ marginBottom: "clamp(4rem, 8vh, 6.5rem)" }}>
          <p
            style={{
              fontSize: "0.6rem",
              fontWeight: 700,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#3B66FF",
              marginBottom: "1.2rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              margin: "0 0 1.2rem 0",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "20px",
                height: "1px",
                background: "#3B66FF",
              }}
            />
            Selected Work
          </p>

          <h2
            style={{
              fontSize: "clamp(2.5rem, 6.5vw, 5.5rem)",
              fontWeight: 900,
              letterSpacing: "-0.035em",
              lineHeight: 0.93,
              color: "#111216",
              textTransform: "uppercase",
              margin: "0 0 clamp(1rem, 2.5vh, 1.5rem)",
            }}
          >
            IDEAS<br />
            MADE<br />
            REAL.
          </h2>

          <p
            style={{
              fontSize: "clamp(0.95rem, 1.35vw, 1.15rem)",
              lineHeight: 1.65,
              color: "#5F6470",
              maxWidth: "520px",
              margin: 0,
            }}
          >
            A selection of digital products, intelligent systems and technology concepts we&apos;ve explored and built.
          </p>
        </div>

        {/* ── PROJECT 01: FARM TRADING (Large Horizontal Layout) ── */}
        <div
          ref={proj1Ref}
          style={{
            borderTop: "1px solid #E4E7EC",
            paddingTop: "clamp(2.5rem, 5vh, 4rem)",
            marginBottom: "clamp(5rem, 10vh, 8rem)",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr",
              gap: "clamp(2rem, 4vw, 3.5rem)",
              alignItems: "center",
            }}
            className="proj1-grid"
          >
            {/* Visual */}
            <div
              style={{
                borderRadius: "6px",
                overflow: "hidden",
                transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
              className="proj-visual-wrap"
            >
              <FarmTradingVisual />
            </div>

            {/* Details */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.8rem", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", padding: "3px 8px", background: "rgba(16, 185, 129, 0.1)", color: "#059669", borderRadius: "2px" }}>
                  AGRITECH
                </span>
                <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#8A909B" }}>
                  SELECTED PROJECT / PRODUCT CONCEPT
                </span>
              </div>

              <h3
                style={{
                  fontSize: "clamp(1.8rem, 3.5vw, 2.75rem)",
                  fontWeight: 900,
                  letterSpacing: "-0.025em",
                  color: "#111216",
                  textTransform: "uppercase",
                  margin: "0 0 0.5rem",
                  transition: "transform 0.3s ease",
                }}
                className="proj-title"
              >
                FARM TRADING
              </h3>

              <p
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  color: "#3B66FF",
                  textTransform: "uppercase",
                  margin: "0 0 1rem",
                }}
              >
                AI-Powered Agricultural Supply Chain Platform
              </p>

              <p
                style={{
                  fontSize: "clamp(0.88rem, 1.15vw, 1rem)",
                  lineHeight: 1.65,
                  color: "#5F6470",
                  maxWidth: "540px",
                  margin: "0 0 1.5rem",
                }}
              >
                An AI-powered transparent agricultural supply-chain platform connecting farmers, verified pickup and logistics partners, dealers and agricultural service providers.
              </p>

              {/* Tags */}
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "2rem" }}>
                {["AI", "WEB", "MOBILE", "CLOUD"].map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: "0.58rem",
                      fontWeight: 600,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      padding: "2px 8px",
                      background: "#F7F8FA",
                      border: "1px solid #E4E7EC",
                      color: "#111216",
                      borderRadius: "2px",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Action Link */}
              <Link
                to="/work/farm-trading"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  fontSize: "0.65rem",
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#111216",
                  borderBottom: "1.5px solid #111216",
                  paddingBottom: "4px",
                  textDecoration: "none",
                  transition: "color 0.25s ease, border-color 0.25s ease",
                }}
                className="proj-link"
              >
                <span>EXPLORE PROJECT</span>
                <span className="proj-arrow" style={{ transition: "transform 0.25s ease" }}>
                  <ArrowRight size={14} strokeWidth={2.2} />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* ── PROJECT 02: VISSION HEALTH (Reversed Layout) ── */}
        <div
          ref={proj2Ref}
          style={{
            borderTop: "1px solid #E4E7EC",
            paddingTop: "clamp(2.5rem, 5vh, 4rem)",
            marginBottom: "clamp(5rem, 10vh, 8rem)",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr",
              gap: "clamp(2rem, 4vw, 3.5rem)",
              alignItems: "center",
            }}
            className="proj2-grid"
          >
            {/* Details (Left on desktop) */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.8rem", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", padding: "3px 8px", background: "rgba(13, 148, 136, 0.1)", color: "#0D9488", borderRadius: "2px" }}>
                  HEALTHTECH
                </span>
                <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#8A909B" }}>
                  SELECTED PROJECT / PRODUCT CONCEPT
                </span>
              </div>

              <h3
                style={{
                  fontSize: "clamp(1.8rem, 3.5vw, 2.75rem)",
                  fontWeight: 900,
                  letterSpacing: "-0.025em",
                  color: "#111216",
                  textTransform: "uppercase",
                  margin: "0 0 0.5rem",
                  transition: "transform 0.3s ease",
                }}
                className="proj-title"
              >
                VISSION HEALTH
              </h3>

              <p
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  color: "#0D9488",
                  textTransform: "uppercase",
                  margin: "0 0 1rem",
                }}
              >
                AI-Powered Rural Healthcare Platform
              </p>

              <p
                style={{
                  fontSize: "clamp(0.88rem, 1.15vw, 1rem)",
                  lineHeight: 1.65,
                  color: "#5F6470",
                  maxWidth: "540px",
                  margin: "0 0 1.5rem",
                }}
              >
                An AI-assisted healthcare platform concept designed to support frontline healthcare workflows, patient assessment and access to healthcare services.
              </p>

              {/* Tags */}
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "2rem" }}>
                {["FLUTTER", "AI", "FASTAPI", "CLOUD"].map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: "0.58rem",
                      fontWeight: 600,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      padding: "2px 8px",
                      background: "#F7F8FA",
                      border: "1px solid #E4E7EC",
                      color: "#111216",
                      borderRadius: "2px",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Action Link */}
              <Link
                to="/work/vission-health"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  fontSize: "0.65rem",
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#111216",
                  borderBottom: "1.5px solid #111216",
                  paddingBottom: "4px",
                  textDecoration: "none",
                  transition: "color 0.25s ease, border-color 0.25s ease",
                }}
                className="proj-link"
              >
                <span>EXPLORE PROJECT</span>
                <span className="proj-arrow" style={{ transition: "transform 0.25s ease" }}>
                  <ArrowRight size={14} strokeWidth={2.2} />
                </span>
              </Link>
            </div>

            {/* Visual (Right on desktop) */}
            <div
              style={{
                borderRadius: "6px",
                overflow: "hidden",
                transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
              className="proj-visual-wrap"
            >
              <VissionHealthVisual />
            </div>
          </div>
        </div>

        {/* ── PROJECT 03: TRIBAL LINGUA AI (Centered / Immersive Layout) ── */}
        <div
          ref={proj3Ref}
          style={{
            borderTop: "1px solid #E4E7EC",
            paddingTop: "clamp(2.5rem, 5vh, 4rem)",
          }}
        >
          {/* Centered Visual Hero */}
          <div
            style={{
              maxWidth: "1000px",
              margin: "0 auto clamp(2rem, 4vh, 3rem)",
              borderRadius: "6px",
              overflow: "hidden",
              transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
            className="proj-visual-wrap"
          >
            <TribalLinguaVisual />
          </div>

          {/* Details Centered Below */}
          <div
            style={{
              maxWidth: "750px",
              margin: "0 auto",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.8rem", flexWrap: "wrap", justifyContent: "center" }}>
              <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", padding: "3px 8px", background: "rgba(139, 92, 246, 0.1)", color: "#7C3AED", borderRadius: "2px" }}>
                AI / LANGUAGE TECHNOLOGY
              </span>
              <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#8A909B" }}>
                SELECTED PROJECT / PROTOTYPE
              </span>
            </div>

            <h3
              style={{
                fontSize: "clamp(1.8rem, 3.5vw, 2.75rem)",
                fontWeight: 900,
                letterSpacing: "-0.025em",
                color: "#111216",
                textTransform: "uppercase",
                margin: "0 0 0.5rem",
              }}
              className="proj-title"
            >
              TRIBAL LINGUA AI
            </h3>

            <p
              style={{
                fontSize: "0.78rem",
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: "#8B5CF6",
                textTransform: "uppercase",
                margin: "0 0 1rem",
              }}
            >
              Multilingual AI Language Platform
            </p>

            <p
              style={{
                fontSize: "clamp(0.88rem, 1.15vw, 1rem)",
                lineHeight: 1.65,
                color: "#5F6470",
                maxWidth: "600px",
                margin: "0 0 1.5rem",
              }}
            >
              An AI language technology prototype exploring translation and learning support for underserved Indian languages.
            </p>

            {/* Tags */}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "center", marginBottom: "2rem" }}>
              {["PYTHON", "FASTAPI", "AI", "INDICTRANS2"].map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: "0.58rem",
                    fontWeight: 600,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    padding: "2px 8px",
                    background: "#F7F8FA",
                    border: "1px solid #E4E7EC",
                    color: "#111216",
                    borderRadius: "2px",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Action Link */}
            <Link
              to="/work/tribal-lingua-ai"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.6rem",
                fontSize: "0.65rem",
                fontWeight: 800,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "#111216",
                borderBottom: "1.5px solid #111216",
                paddingBottom: "4px",
                textDecoration: "none",
                transition: "color 0.25s ease, border-color 0.25s ease",
              }}
              className="proj-link"
            >
              <span>EXPLORE PROJECT</span>
              <span className="proj-arrow" style={{ transition: "transform 0.25s ease" }}>
                <ArrowRight size={14} strokeWidth={2.2} />
              </span>
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 960px) {
          .proj1-grid {
            grid-template-columns: 55% 45% !important;
          }
          .proj2-grid {
            grid-template-columns: 45% 55% !important;
          }
        }
        .proj-link:hover .proj-arrow {
          transform: translateX(5px);
        }
        .proj-link:hover {
          color: #3B66FF !important;
          border-color: #3B66FF !important;
        }
        .proj-visual-wrap:hover {
          transform: scale(1.015);
        }
      `}</style>
    </section>
  );
}
