import { Link } from "../router";
import Navbar from "../components/layout/Navbar";
import { SOLUTIONS_DATA } from "../data/solutionsData";
import MagneticButton from "../components/ui/MagneticButton";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

export default function SolutionDetail({ slug }: { slug: string }) {
  const solution = SOLUTIONS_DATA[slug] || SOLUTIONS_DATA["startups"];

  return (
    <>
      <Navbar />
      <main style={{ background: "#F7F8FA", color: "#111216", minHeight: "100vh" }}>
        {/* Solution Hero */}
        <section
          style={{
            padding: "clamp(7rem, 12vh, 9.5rem) clamp(1.5rem, 5vw, 5.5rem) clamp(3rem, 6vh, 5rem)",
            maxWidth: "1400px",
            margin: "0 auto",
          }}
        >
          {/* Back to Solutions */}
          <div style={{ marginBottom: "2rem" }}>
            <Link
              to="/solutions"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.62rem",
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: "#5F6470",
                textTransform: "uppercase",
                textDecoration: "none",
                transition: "color 0.2s ease",
              }}
              onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => {
                e.currentTarget.style.color = "#111216";
              }}
              onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => {
                e.currentTarget.style.color = "#5F6470";
              }}
            >
              <ArrowLeft size={14} />
              <span>Back to All Solutions</span>
            </Link>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <span
              style={{
                fontSize: "0.6rem",
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#3B66FF",
                textTransform: "uppercase",
              }}
            >
              Solution {solution.number}
            </span>
            <span style={{ fontSize: "0.6rem", color: "#8A909B" }}>·</span>
            <span style={{ fontSize: "0.6rem", color: "#8A909B", textTransform: "uppercase", fontWeight: 700 }}>
              Architecture Profile
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(2.5rem, 6.5vw, 5.5rem)",
              fontWeight: 900,
              letterSpacing: "-0.035em",
              lineHeight: 0.94,
              color: "#111216",
              textTransform: "uppercase",
              margin: "0 0 1rem",
            }}
          >
            {solution.title}
          </h1>

          <p
            style={{
              fontSize: "clamp(1.1rem, 2vw, 1.45rem)",
              lineHeight: 1.5,
              fontWeight: 700,
              color: "#3B66FF",
              maxWidth: "760px",
              margin: "0 0 1.5rem",
              textTransform: "uppercase",
              letterSpacing: "-0.01em",
            }}
          >
            {solution.tagline}
          </p>

          <p
            style={{
              fontSize: "clamp(0.95rem, 1.25vw, 1.12rem)",
              lineHeight: 1.7,
              color: "#5F6470",
              maxWidth: "680px",
              margin: "0 0 3rem",
            }}
          >
            {solution.description}
          </p>

          {/* Workflow Diagram */}
          <div
            style={{
              background: "#FFFFFF",
              border: "1px solid #E4E7EC",
              borderRadius: "6px",
              padding: "2rem",
              boxShadow: "0 4px 16px rgba(17, 18, 22, 0.03)",
            }}
          >
            <span style={{ fontSize: "0.58rem", fontWeight: 800, letterSpacing: "0.14em", color: "#8A909B", textTransform: "uppercase", display: "block", marginBottom: "1rem" }}>
              Engineered Progression
            </span>
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
              {solution.visualFlow.map((stage, i) => (
                <div key={stage} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div
                    style={{
                      padding: "8px 14px",
                      background: i === solution.visualFlow.length - 1 ? "rgba(59, 102, 255, 0.08)" : "#F7F8FA",
                      border: i === solution.visualFlow.length - 1 ? "1px solid #3B66FF" : "1px solid #E4E7EC",
                      borderRadius: "3px",
                      fontSize: "0.72rem",
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      color: i === solution.visualFlow.length - 1 ? "#3B66FF" : "#111216",
                      textTransform: "uppercase",
                    }}
                  >
                    {stage}
                  </div>
                  {i < solution.visualFlow.length - 1 && (
                    <span style={{ color: "#3B66FF", fontSize: "0.95rem", fontWeight: 700 }}>
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Who It's For & Common Challenges */}
        <section
          style={{
            background: "#FFFFFF",
            borderTop: "1px solid #E4E7EC",
            borderBottom: "1px solid #E4E7EC",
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
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#3B66FF", marginBottom: "0.75rem" }}>
                01 / Ideal Profile
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#111216", textTransform: "uppercase", margin: "0 0 1.2rem" }}>
                Who It&apos;s For
              </h2>
              <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "#5F6470", margin: "0 0 2rem" }}>
                {solution.whoItsFor}
              </p>

              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#3B66FF", marginBottom: "0.75rem" }}>
                02 / The Approach
              </p>
              <h3 style={{ fontSize: "clamp(1.2rem, 2vw, 1.6rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#111216", textTransform: "uppercase", margin: "0 0 0.85rem" }}>
                How New Stars Helps
              </h3>
              <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "#5F6470", margin: 0 }}>
                {solution.howNewStarsHelps}
              </p>
            </div>

            <div>
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#3B66FF", marginBottom: "0.75rem" }}>
                03 / Critical Bottlenecks
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#111216", textTransform: "uppercase", margin: "0 0 1.5rem" }}>
                Common Challenges We Solve
              </h2>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
                {solution.commonChallenges.map((ch) => (
                  <li key={ch} style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", fontSize: "0.92rem", lineHeight: 1.6, color: "#111216" }}>
                    <span style={{ color: "#3B66FF", marginTop: "3px" }}>✦</span>
                    <span>{ch}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Capabilities & Technology */}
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
            {/* Capabilities */}
            <div>
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#3B66FF", marginBottom: "0.75rem" }}>
                04 / Key Capabilities
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#111216", textTransform: "uppercase", margin: "0 0 1.5rem" }}>
                What We Deliver
              </h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {solution.capabilities.map((c) => (
                  <span
                    key={c}
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      padding: "6px 12px",
                      background: "#FFFFFF",
                      border: "1px solid #E4E7EC",
                      color: "#111216",
                      borderRadius: "2px",
                    }}
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Tech Stack */}
            <div>
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#3B66FF", marginBottom: "0.75rem" }}>
                05 / Core Technologies
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#111216", textTransform: "uppercase", margin: "0 0 1.5rem" }}>
                Proven Modern Stack
              </h2>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                {solution.technology.map((tech) => (
                  <li key={tech} style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.9rem", fontWeight: 700, color: "#111216" }}>
                    <CheckCircle2 size={16} color="#3B66FF" />
                    <span>{tech}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Related Work Link (if available) */}
          {solution.relatedWorkSlug && (
            <div
              style={{
                marginTop: "4rem",
                padding: "1.75rem 2rem",
                background: "#FFFFFF",
                border: "1px solid #E4E7EC",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              <div>
                <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", color: "#3B66FF", textTransform: "uppercase", display: "block" }}>
                  Related Portfolio Exploration
                </span>
                <span style={{ fontSize: "1.05rem", fontWeight: 800, color: "#111216", textTransform: "uppercase" }}>
                  {solution.relatedWorkName}
                </span>
              </div>
              <Link
                to={solution.relatedWorkSlug}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.65rem",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#3B66FF",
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

        {/* CTA */}
        <section
          style={{
            padding: "clamp(6rem, 10vh, 8rem) clamp(1.5rem, 5vw, 5.5rem)",
            textAlign: "center",
            background: "#FFFFFF",
            borderTop: "1px solid #E4E7EC",
          }}
        >
          <div style={{ maxWidth: "700px", margin: "0 auto" }}>
            <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#3B66FF", marginBottom: "0.75rem" }}>
              Ready to execute?
            </p>
            <h2 style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", fontWeight: 900, letterSpacing: "-0.03em", color: "#111216", textTransform: "uppercase", margin: "0 0 1.25rem" }}>
              Let&apos;s Build What&apos;s Next.
            </h2>
            <p style={{ fontSize: "1rem", lineHeight: 1.6, color: "#5F6470", margin: "0 0 2rem" }}>
              Partner with senior product engineers to bring your {solution.title.toLowerCase()} architecture to production.
            </p>
            <MagneticButton
              primary
              onClick={() => {
                window.location.href = "mailto:hello@newstars.studio";
              }}
            >
              START A PROJECT →
            </MagneticButton>
          </div>
        </section>
      </main>
    </>
  );
}
