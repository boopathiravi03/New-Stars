import { Link, useRouter } from "../../router";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import VissionHealthVisual from "../../components/work/VissionHealthVisual";
import MagneticButton from "../../components/ui/MagneticButton";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function VissionHealthCaseStudy() {
  const { navigate } = useRouter();
  return (
    <>
      <Navbar />
      <main style={{ background: "#F6EFE2", color: "#1F3123", minHeight: "100vh" }}>
        {/* Project Hero Header */}
        <section
          style={{
            padding: "clamp(7rem, 12vh, 9.5rem) clamp(1.5rem, 5vw, 5.5rem) clamp(3rem, 6vh, 5rem)",
            maxWidth: "1400px",
            margin: "0 auto",
          }}
        >
          {/* Back Link */}
          <div style={{ marginBottom: "2rem" }}>
            <Link
              to="/work"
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
              <span>Back to Selected Work</span>
            </Link>
          </div>

          {/* Badges */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.2rem", flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: "0.58rem",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                padding: "3px 8px",
                background: "rgba(13, 148, 136, 0.1)",
                color: "#0D9488",
                borderRadius: "2px",
              }}
            >
              HEALTHTECH / PRODUCT CONCEPT
            </span>
            <span
              style={{
                fontSize: "0.58rem",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                padding: "3px 8px",
                background: "#FBF7EF",
                border: "1px solid #DECDB0",
                color: "#445648",
                borderRadius: "2px",
              }}
            >
              SELECTED PROJECT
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
            VISSION HEALTH
          </h1>

          <p
            style={{
              fontSize: "clamp(1.1rem, 2vw, 1.45rem)",
              lineHeight: 1.5,
              fontWeight: 600,
              color: "#0D9488",
              maxWidth: "760px",
              margin: "0 0 1.5rem",
              textTransform: "uppercase",
              letterSpacing: "-0.01em",
            }}
          >
            AI-Powered Rural Healthcare Platform
          </p>

          <p
            style={{
              fontSize: "clamp(0.95rem, 1.25vw, 1.1rem)",
              lineHeight: 1.7,
              color: "#445648",
              maxWidth: "680px",
              margin: "0 0 3rem",
            }}
          >
            An AI-assisted healthcare platform concept designed to support frontline healthcare workflows, patient assessment and access to healthcare services in underserved regions.
          </p>

          {/* Large Hero Interactive Visual */}
          <div style={{ maxWidth: "100%", margin: "0 auto" }}>
            <VissionHealthVisual />
          </div>
        </section>

        {/* Overview & The Problem */}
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
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#0D9488", marginBottom: "0.75rem" }}>
                01 / The Context
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.2rem" }}>
                Platform Concept
              </h2>
              <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "#445648", margin: 0 }}>
                Frontline healthcare workers (such as ASHAs and ANMs) serve millions across rural communities, often with manual paper registers and fragmented communication with Primary Health Centres (PHCs). Vission Health explores how lightweight mobile triage tools, guided decision trees, and offline-first syncing can accelerate patient assessment and preventive care without clinical overreach.
              </p>
            </div>

            <div>
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#0D9488", marginBottom: "0.75rem" }}>
                02 / The Challenge
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.2rem" }}>
                Systemic Bottlenecks
              </h2>
              <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "#445648", margin: 0 }}>
                Low connectivity in remote villages, high cognitive overload on health workers, and delayed referral tracking often lead to preventable complications. Vission Health tackles this with deterministic triage logic, local-first SQLite caching, and automated speech-driven intake.
              </p>
            </div>
          </div>
        </section>

        {/* Key Features & Capabilities */}
        <section
          style={{
            padding: "clamp(5rem, 9vh, 7rem) clamp(1.5rem, 5vw, 5.5rem)",
            maxWidth: "1400px",
            margin: "0 auto",
          }}
        >
          <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#0D9488", marginBottom: "0.75rem" }}>
            03 / System Capabilities
          </p>
          <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 3rem)", fontWeight: 900, letterSpacing: "-0.025em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 2.5rem" }}>
            Core Capabilities
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {[
              { title: "AI Health Analysis", desc: "Rule-based and probabilistic triage models providing immediate risk scoring for maternal health, pediatric nutrition, and chronic hypertension indicators." },
              { title: "ASHA Worker Workflow", desc: "Intuitive step-by-step checklist guiding home visits, prenatal screenings, vaccine reminders, and medicine distribution logs." },
              { title: "Patient Management", desc: "Universal longitudinal health records encrypted locally, accessible via QR tokens or biometric matching even without internet connectivity." },
              { title: "PHC Dashboard", desc: "Real-time geographical telemetry for medical officers to monitor outbreak clusters, stock inventory, and high-risk pregnancy emergencies." },
              { title: "Voice Interaction", desc: "Conversational voice-prompt intake in localized dialects allowing workers to record patient observations hands-free." },
              { title: "Healthcare Schemes", desc: "Automated eligibility matching connecting rural families with government medical subsidies, insurance coverages, and maternal welfare stipends." },
            ].map((f) => (
              <div
                key={f.title}
                style={{
                  background: "#FBF7EF",
                  border: "1px solid #DECDB0",
                  borderRadius: "4px",
                  padding: "1.5rem",
                  boxShadow: "0 2px 10px rgba(31, 49, 35, 0.02)",
                }}
              >
                <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#1F3123", margin: "0 0 0.5rem", textTransform: "uppercase" }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: "0.88rem", lineHeight: 1.6, color: "#445648", margin: 0 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Technology Visual System */}
        <section
          style={{
            background: "#FBF7EF",
            borderTop: "1px solid #DECDB0",
            borderBottom: "1px solid #DECDB0",
            padding: "clamp(5rem, 9vh, 7rem) clamp(1.5rem, 5vw, 5.5rem)",
          }}
        >
          <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
            <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#0D9488", marginBottom: "0.75rem" }}>
              04 / Engineering Stack
            </p>
            <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 3rem)", fontWeight: 900, letterSpacing: "-0.025em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 2.5rem" }}>
              Technology Visual Hierarchy
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "2rem",
              }}
            >
              {[
                { category: "CLIENT / MOBILE", items: ["Flutter Cross-Platform", "SQLite Local Storage", "Zero-Network Queue Sync"] },
                { category: "BACKEND API", items: ["FastAPI Asynchronous Python", "FHIR / HL7 Data Models", "Pydantic Schema Enforcement"] },
                { category: "INTELLIGENCE", items: ["Decision Support Tree Models", "Whisper Small-Scale Inference", "Risk Classification Pipelines"] },
                { category: "INFRASTRUCTURE", items: ["End-to-End AES-256 Encryption", "PostgreSQL Medical Database", "Docker Container Registry"] },
              ].map((stack) => (
                <div
                  key={stack.category}
                  style={{
                    background: "#F6EFE2",
                    border: "1px solid #DECDB0",
                    borderRadius: "4px",
                    padding: "1.5rem",
                  }}
                >
                  <span style={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.14em", color: "#0D9488", textTransform: "uppercase", display: "block", marginBottom: "1rem" }}>
                    {stack.category}
                  </span>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {stack.items.map((it) => (
                      <li key={it} style={{ fontSize: "0.85rem", color: "#1F3123", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#0D9488" }} />
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Architecture Topology */}
        <section
          style={{
            padding: "clamp(5rem, 9vh, 7rem) clamp(1.5rem, 5vw, 5.5rem)",
            maxWidth: "1400px",
            margin: "0 auto",
          }}
        >
          <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#0D9488", marginBottom: "0.75rem" }}>
            05 / Technical Topology
          </p>
          <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 3rem)", fontWeight: 900, letterSpacing: "-0.025em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 2rem" }}>
            Data Flow &amp; Offline Sync Topology
          </h2>

          <div
            style={{
              background: "#FBF7EF",
              border: "1px solid #DECDB0",
              borderRadius: "6px",
              padding: "2rem",
              overflowX: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "1.5rem",
                minWidth: "700px",
              }}
            >
              {[
                { title: "FIELD WORKER", subtitle: "Flutter App · Offline DB", color: "#0D9488" },
                { title: "LOCAL SYNC", subtitle: "SQLite WAL Replication", color: "#BE6C11" },
                { title: "FASTAPI HUB", subtitle: "JWT Auth & FHIR Protocol", color: "#1F3123" },
                { title: "TRIAGE ENGINE", subtitle: "Deterministic Risk Model", color: "#9E7B4F" },
                { title: "PHC DASHBOARD", subtitle: "Doctor Escalation Alert", color: "#059669" },
              ].map((tier, idx) => (
                <div key={tier.title} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                  <div
                    style={{
                      background: "#F6EFE2",
                      border: `1px solid ${tier.color}`,
                      borderRadius: "4px",
                      padding: "1rem",
                      textAlign: "center",
                      width: "100%",
                    }}
                  >
                    <span style={{ fontSize: "0.65rem", fontWeight: 800, color: tier.color, letterSpacing: "0.1em", textTransform: "uppercase", display: "block" }}>
                      {tier.title}
                    </span>
                    <span style={{ fontSize: "0.72rem", color: "#445648", marginTop: "4px", display: "block" }}>
                      {tier.subtitle}
                    </span>
                  </div>
                  {idx < 4 && (
                    <span style={{ color: "#6B7465", padding: "0 0.5rem", fontSize: "1.1rem" }}>
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Project Navigation */}
        <section
          style={{
            borderTop: "1px solid #DECDB0",
            borderBottom: "1px solid #DECDB0",
            background: "#FBF7EF",
            padding: "2.5rem clamp(1.5rem, 5vw, 5.5rem)",
          }}
        >
          <div
            style={{
              maxWidth: "1400px",
              margin: "0 auto",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1.5rem",
            }}
          >
            <Link
              to="/work/farm-trading"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.65rem",
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "#445648",
                textDecoration: "none",
              }}
            >
              <ArrowLeft size={14} />
              <span>Previous: Farm Trading</span>
            </Link>

            <Link
              to="/work/tribal-lingua-ai"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.65rem",
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "#1F3123",
                textDecoration: "none",
              }}
            >
              <span>Next: Tribal Lingua AI</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>

        {/* Case Study CTA */}
        <section
          style={{
            padding: "clamp(6rem, 10vh, 8rem) clamp(1.5rem, 5vw, 5.5rem)",
            textAlign: "center",
            background: "#F6EFE2",
          }}
        >
          <div style={{ maxWidth: "700px", margin: "0 auto" }}>
            <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#0D9488", marginBottom: "0.75rem" }}>
              Have an idea like this?
            </p>
            <h2 style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", fontWeight: 900, letterSpacing: "-0.03em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.25rem" }}>
              Let&apos;s Build What&apos;s Next.
            </h2>
            <p style={{ fontSize: "1rem", lineHeight: 1.6, color: "#445648", margin: "0 0 2rem" }}>
              We collaborate with visionary founders to turn complex product hypotheses into production-ready platforms.
            </p>
            <MagneticButton
              primary
              onClick={() => navigate("/contact")}
            >
              START A PROJECT →
            </MagneticButton>
            <div style={{ marginTop: "3rem", paddingTop: "2rem", borderTop: "1px solid #DECDB0" }}>
              <p style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "#6B7465", marginBottom: "0.5rem" }}>
                Next Case Study
              </p>
              <Link
                to="/work/tribal-lingua-ai"
                style={{ fontSize: "clamp(1.2rem, 2.4vw, 1.7rem)", fontWeight: 800, color: "#1F3123", letterSpacing: "-0.02em" }}
              >
                Tribal Lingua AI →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
