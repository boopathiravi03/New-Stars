import { Link, useRouter } from "../router";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { INDUSTRIES_DATA } from "../data/industriesData";
import MagneticButton from "../components/ui/MagneticButton";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

export default function IndustryDetail({ slug }: { slug: string }) {
  const { navigate } = useRouter();
  const industry = INDUSTRIES_DATA[slug] || INDUSTRIES_DATA["agritech"];

  return (
    <>
      <Navbar />
      <main style={{ background: "#F6EFE2", color: "#1F3123", minHeight: "100vh" }}>
        {/* Industry Hero */}
        <section
          style={{
            padding: "clamp(7rem, 12vh, 9.5rem) clamp(1.5rem, 5vw, 5.5rem) clamp(3rem, 6vh, 5rem)",
            maxWidth: "1400px",
            margin: "0 auto",
          }}
        >
          {/* Back to Industries */}
          <div style={{ marginBottom: "2rem" }}>
            <Link
              to="/industries"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.62rem",
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: "#445648",
                textTransform: "uppercase",
                textDecoration: "none",
                transition: "color 0.2s ease",
              }}
              onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => {
                e.currentTarget.style.color = "#1F3123";
              }}
              onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => {
                e.currentTarget.style.color = "#445648";
              }}
            >
              <ArrowLeft size={14} />
              <span>Back to All Industries</span>
            </Link>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <span
              style={{
                fontSize: "0.6rem",
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#BE6C11",
                textTransform: "uppercase",
              }}
            >
              Sector {industry.number}
            </span>
            <span style={{ fontSize: "0.6rem", color: "#6B7465" }}>·</span>
            <span style={{ fontSize: "0.6rem", color: "#6B7465", textTransform: "uppercase", fontWeight: 700 }}>
              Domain Architecture
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(2.5rem, 6.5vw, 5.5rem)",
              fontWeight: 900,
              letterSpacing: "-0.035em",
              lineHeight: 0.94,
              color: "#1F3123",
              textTransform: "uppercase",
              margin: "0 0 1rem",
            }}
          >
            {industry.name}
          </h1>

          <p
            style={{
              fontSize: "clamp(1.1rem, 2vw, 1.45rem)",
              lineHeight: 1.5,
              fontWeight: 700,
              color: "#BE6C11",
              maxWidth: "760px",
              margin: "0 0 1.5rem",
              textTransform: "uppercase",
              letterSpacing: "-0.01em",
            }}
          >
            {industry.tagline}
          </p>

          {/* Workflow Diagram */}
          <div
            style={{
              background: "#FBF7EF",
              border: "1px solid #DECDB0",
              borderRadius: "6px",
              padding: "2rem",
              boxShadow: "0 4px 16px rgba(31, 49, 35, 0.03)",
              marginTop: "2rem",
            }}
          >
            <span style={{ fontSize: "0.58rem", fontWeight: 800, letterSpacing: "0.14em", color: "#6B7465", textTransform: "uppercase", display: "block", marginBottom: "1rem" }}>
              Domain System Topology
            </span>
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
              {industry.flow.map((stage, i) => (
                <div key={stage} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div
                    style={{
                      padding: "8px 14px",
                      background: i === industry.flow.length - 1 ? "rgba(190, 108, 17, 0.08)" : "#F6EFE2",
                      border: i === industry.flow.length - 1 ? "1px solid #BE6C11" : "1px solid #DECDB0",
                      borderRadius: "3px",
                      fontSize: "0.72rem",
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      color: i === industry.flow.length - 1 ? "#BE6C11" : "#1F3123",
                      textTransform: "uppercase",
                    }}
                  >
                    {stage}
                  </div>
                  {i < industry.flow.length - 1 && (
                    <span style={{ color: "#BE6C11", fontSize: "0.95rem", fontWeight: 700 }}>
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Challenges & Opportunities */}
        <section
          style={{
            background: "#FBF7EF",
            borderTop: "1px solid #DECDB0",
            borderBottom: "1px solid #DECDB0",
            padding: "clamp(5rem, 9vh, 7rem) clamp(1.5rem, 5vw, 5.5rem)",
          }}
        >
          <div
            style={{
              maxWidth: "1400px",
              margin: "0 auto",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "4rem",
            }}
          >
            <div>
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#BE6C11", marginBottom: "0.75rem" }}>
                01 / Industry Obstacles
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.2rem" }}>
                Core Sector Challenges
              </h2>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
                {industry.challenges.map((ch) => (
                  <li key={ch} style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", fontSize: "0.92rem", lineHeight: 1.6, color: "#1F3123" }}>
                    <span style={{ color: "#EF4444", marginTop: "3px" }}>✕</span>
                    <span>{ch}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#BE6C11", marginBottom: "0.75rem" }}>
                02 / Modern Opportunities
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.2rem" }}>
                Digital Transformation Levers
              </h2>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
                {industry.opportunities.map((opp) => (
                  <li key={opp} style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", fontSize: "0.92rem", lineHeight: 1.6, color: "#1F3123" }}>
                    <span style={{ color: "#BE6C11", marginTop: "3px" }}>✦</span>
                    <span>{opp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Solutions & Technology */}
        <section
          style={{
            padding: "clamp(5rem, 9vh, 7rem) clamp(1.5rem, 5vw, 5.5rem)",
            maxWidth: "1400px",
            margin: "0 auto",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "4rem",
            }}
          >
            {/* Solutions */}
            <div>
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#BE6C11", marginBottom: "0.75rem" }}>
                03 / Tailored Solutions
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.5rem" }}>
                What We Architect
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {industry.solutions.map((sol) => (
                  <div
                    key={sol}
                    style={{
                      background: "#FBF7EF",
                      border: "1px solid #DECDB0",
                      borderRadius: "4px",
                      padding: "1rem",
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      color: "#1F3123",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.6rem",
                    }}
                  >
                    <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#BE6C11" }} />
                    <span>{sol}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tech Stack */}
            <div>
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#BE6C11", marginBottom: "0.75rem" }}>
                04 / Domain Tech Stack
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.5rem" }}>
                Specialized Frameworks
              </h2>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                {industry.tech.map((tech) => (
                  <li key={tech} style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.9rem", fontWeight: 700, color: "#1F3123" }}>
                    <CheckCircle2 size={16} color="#BE6C11" />
                    <span>{tech}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Related Project Concept (if available) */}
          {industry.relatedProjectSlug && (
            <div
              style={{
                marginTop: "4rem",
                padding: "1.75rem 2rem",
                background: "#FBF7EF",
                border: "1px solid #DECDB0",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              <div>
                <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", color: "#059669", textTransform: "uppercase", display: "block" }}>
                  {industry.relatedLabel}
                </span>
                <span style={{ fontSize: "1.05rem", fontWeight: 800, color: "#1F3123", textTransform: "uppercase" }}>
                  {industry.relatedProjectName}
                </span>
              </div>
              <Link
                to={industry.relatedProjectSlug}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.65rem",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#BE6C11",
                  textTransform: "uppercase",
                  textDecoration: "none",
                }}
              >
                <span>VIEW CASE STUDY</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </section>

        {/* Industry CTA */}
        <section
          style={{
            padding: "clamp(6rem, 10vh, 8rem) clamp(1.5rem, 5vw, 5.5rem)",
            textAlign: "center",
            background: "#FBF7EF",
            borderTop: "1px solid #DECDB0",
          }}
        >
          <div style={{ maxWidth: "700px", margin: "0 auto" }}>
            <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#BE6C11", marginBottom: "0.75rem" }}>
              Innovating in {industry.name}?
            </p>
            <h2 style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", fontWeight: 900, letterSpacing: "-0.03em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.25rem" }}>
              Let&apos;s Build What&apos;s Next.
            </h2>
            <p style={{ fontSize: "1rem", lineHeight: 1.6, color: "#445648", margin: "0 0 2rem" }}>
              We partner with domain leaders and startup founders to architect category-defining {industry.name.toLowerCase()} technology.
            </p>
            <MagneticButton
              primary
              onClick={() => navigate("/contact")}
            >
              START A PROJECT →
            </MagneticButton>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
