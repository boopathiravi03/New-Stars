import { Link, useRouter } from "../../router";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import FarmTradingVisual from "../../components/work/FarmTradingVisual";
import MagneticButton from "../../components/ui/MagneticButton";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function FarmTradingCaseStudy() {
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
                background: "rgba(16, 185, 129, 0.1)",
                color: "#059669",
                borderRadius: "2px",
              }}
            >
              AGRITECH / PRODUCT CONCEPT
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
            FARM TRADING
          </h1>

          <p
            style={{
              fontSize: "clamp(1.1rem, 2vw, 1.45rem)",
              lineHeight: 1.5,
              fontWeight: 600,
              color: "#BE6C11",
              maxWidth: "760px",
              margin: "0 0 1.5rem",
              textTransform: "uppercase",
              letterSpacing: "-0.01em",
            }}
          >
            AI-Powered Agricultural Supply Chain Platform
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
            An AI-powered transparent agricultural supply-chain platform connecting farmers, verified pickup and logistics partners, dealers and agricultural service providers.
          </p>

          {/* Large Hero Interactive Visual */}
          <div style={{ maxWidth: "100%", margin: "0 auto" }}>
            <FarmTradingVisual />
          </div>
        </section>

        {/* Content Section: Overview & Problem */}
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
                01 / The Context
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.2rem" }}>
                Product Overview
              </h2>
              <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "#445648", margin: 0 }}>
                Agricultural commerce in emerging markets is heavily fragmented, relying on multi-tier middlemen with zero price transparency for the farmer. Farm Trading explores an end-to-end digital infrastructure where local commodity pricing is algorithmically benchmarked against spot market data, allowing smallholders to negotiate with verified buyers on equitable terms.
              </p>
            </div>

            <div>
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#BE6C11", marginBottom: "0.75rem" }}>
                02 / The Challenge
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.2rem" }}>
                The Core Problem
              </h2>
              <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "#445648", margin: 0 }}>
                Farmers frequently sell below fair value due to asymmetric information and lack of refrigerated transit options. Additionally, fragmented logistics often cause delayed pickups and post-harvest spoilage. The goal was to design an automated protocol ensuring transparent price breakdowns and verified transport handoffs.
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
          <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#BE6C11", marginBottom: "0.75rem" }}>
            03 / System Capabilities
          </p>
          <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 3rem)", fontWeight: 900, letterSpacing: "-0.025em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 2.5rem" }}>
            Core Architecture Pillars
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {[
              { title: "AI Market Prediction", desc: "Predictive commodity price models trained on historical seasonal fluctuations, localized rainfall data, and regional wholesale APMC benchmarks." },
              { title: "Dealer Price Offers", desc: "Real-time reverse auction marketplace enabling certified regional wholesale buyers to tender bids directly for verified farmer harvest volumes." },
              { title: "Transparent Price Breakdown", desc: "Detailed bill of materials factoring in transit tolls, quality grading margins, and net farmgate payouts without hidden intermediary cuts." },
              { title: "Produce Tracking", desc: "End-to-end telemetry from farm gate weigh-in to final cold storage delivery, with real-time GPS check-ins and temperature monitoring." },
              { title: "AI Voice & Chat", desc: "Multilingual voice interface in regional vernacular languages allowing non-literate farmers to query prices and confirm logistics bookings." },
              { title: "Agricultural Services", desc: "Integrated ecosystem connecting soil testing labs, crop insurance providers, and organic fertilizer distributors directly to registered farms." },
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
            <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#BE6C11", marginBottom: "0.75rem" }}>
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
                { category: "AI & ML", items: ["Market Time-Series Forecasts", "Whisper Voice Transcription", "Quality Classification Models"] },
                { category: "WEB PLATFORM", items: ["Next.js Enterprise Portal", "Real-Time Order Desk", "Dealer Bidding Engine"] },
                { category: "MOBILE", items: ["Offline-First PWA & React Native", "Vernacular Audio Prompts", "Geolocation Dropoff SDK"] },
                { category: "CLOUD & DATA", items: ["PostgreSQL TimescaleDB", "FastAPI Asynchronous Gateway", "Redis Price Cache Cluster"] },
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
                  <span style={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.14em", color: "#10B981", textTransform: "uppercase", display: "block", marginBottom: "1rem" }}>
                    {stack.category}
                  </span>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {stack.items.map((it) => (
                      <li key={it} style={{ fontSize: "0.85rem", color: "#1F3123", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#BE6C11" }} />
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Architecture Diagram (Procedural HTML/CSS/SVG) */}
        <section
          style={{
            padding: "clamp(5rem, 9vh, 7rem) clamp(1.5rem, 5vw, 5.5rem)",
            maxWidth: "1400px",
            margin: "0 auto",
          }}
        >
          <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#BE6C11", marginBottom: "0.75rem" }}>
            05 / Technical Topology
          </p>
          <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 3rem)", fontWeight: 900, letterSpacing: "-0.025em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 2rem" }}>
            End-To-End Architecture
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
                { title: "USER LAYER", subtitle: "Farmers · Dealers · Drivers", color: "#10B981" },
                { title: "EDGE GATEWAY", subtitle: "Cloudflare Workers & SSL", color: "#BE6C11" },
                { title: "CORE SERVICES", subtitle: "FastAPI & Bidding Broker", color: "#1F3123" },
                { title: "AI INFERENCE", subtitle: "PyTorch & APMC Models", color: "#9E7B4F" },
                { title: "PERSISTENCE", subtitle: "PostgreSQL & Timescale", color: "#64748B" },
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

        {/* Project Navigation (Previous / Next) */}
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
              to="/work/tribal-lingua-ai"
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
              <span>Previous: Tribal Lingua AI</span>
            </Link>

            <Link
              to="/work/vission-health"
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
              <span>Next: Vission Health</span>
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
            <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#BE6C11", marginBottom: "0.75rem" }}>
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
                to="/work/vission-health"
                style={{ fontSize: "clamp(1.2rem, 2.4vw, 1.7rem)", fontWeight: 800, color: "#1F3123", letterSpacing: "-0.02em" }}
              >
                Vission Health →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
