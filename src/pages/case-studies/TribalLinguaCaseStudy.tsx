import { Link, useRouter } from "../../router";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import TribalLinguaVisual from "../../components/work/TribalLinguaVisual";
import MagneticButton from "../../components/ui/MagneticButton";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function TribalLinguaCaseStudy() {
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
                background: "rgba(207, 172, 127, 0.1)",
                color: "#7C3AED",
                borderRadius: "2px",
              }}
            >
              AI / LANGUAGE TECH / PROTOTYPE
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
            TRIBAL LINGUA AI
          </h1>

          <p
            style={{
              fontSize: "clamp(1.1rem, 2vw, 1.45rem)",
              lineHeight: 1.5,
              fontWeight: 600,
              color: "#9E7B4F",
              maxWidth: "760px",
              margin: "0 0 1.5rem",
              textTransform: "uppercase",
              letterSpacing: "-0.01em",
            }}
          >
            Multilingual AI Language Platform Prototype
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
            An AI language technology prototype exploring translation, speech recognition, and pedagogical learning support for underserved and low-resource Indian languages.
          </p>

          {/* Large Hero Interactive Visual */}
          <div style={{ maxWidth: "100%", margin: "0 auto" }}>
            <TribalLinguaVisual />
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
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#9E7B4F", marginBottom: "0.75rem" }}>
                01 / The Context
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.2rem" }}>
                The Vision
              </h2>
              <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "#445648", margin: 0 }}>
                Over 700 indigenous and regional languages are spoken across the Indian subcontinent, yet conventional commercial LLMs are trained almost entirely on English and high-resource languages. Tribal Lingua AI investigates how open-weights foundational transformer models (such as IndicTrans2) can be fine-tuned on curated parallel corpora to preserve endangered dialects and empower indigenous communities.
              </p>
            </div>

            <div>
              <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#9E7B4F", marginBottom: "0.75rem" }}>
                02 / The Challenge
              </p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 900, letterSpacing: "-0.02em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 1.2rem" }}>
                Low-Resource Scarcity
              </h2>
              <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "#445648", margin: 0 }}>
                Many indigenous tongues lack standardized digital keyboards, optical character recognition (OCR) datasets, or parallel digital text. The challenge was creating synthetic parallel data via back-translation while maintaining high morphological fidelity for complex scripts like Ol Chiki (Santali) and Warang Citi (Ho).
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
          <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#9E7B4F", marginBottom: "0.75rem" }}>
            03 / System Capabilities
          </p>
          <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 3rem)", fontWeight: 900, letterSpacing: "-0.025em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 2.5rem" }}>
            Prototype Pillars
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {[
              { title: "AI Translation Engine", desc: "Fine-tuned transformer models supporting multi-way translation between indigenous dialects, standard Hindi, Odia, Bengali, and English." },
              { title: "IndicTrans2 Integration", desc: "Leveraging state-of-the-art multilingual encoder-decoder architectures optimized for Indo-Aryan and Dravidian linguistic features." },
              { title: "Interactive Language Learning", desc: "Gamified vocabulary acquisition modules with spaced repetition algorithms to assist youth in reconnecting with heritage tongues." },
              { title: "Digital Flashcards", desc: "Phonetic audio cards with synchronized native speaker pronunciations and stroke-order script guides for Ol Chiki writing." },
              { title: "Voice Interaction", desc: "Fine-tuned acoustic models for automatic speech recognition (ASR) allowing natural conversational translation without keyboard typing." },
              { title: "Multilingual Processing", desc: "High-throughput tokenization pipelines capable of parsing non-standard dialectal variations and transliterated Roman text." },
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
            <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#9E7B4F", marginBottom: "0.75rem" }}>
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
                { category: "NEURAL MODELS", items: ["IndicTrans2 (1B params)", "Wav2Vec2.0 Indic ASR", "FastSpeech2 TTS Synthesizer"] },
                { category: "BACKEND & API", items: ["Python 3.11 Runtime", "FastAPI Streaming Endpoint", "Triton Inference Server"] },
                { category: "DATA PIPELINE", items: ["Hugging Face Transformers", "SentencePiece Tokenizer", "Synthetic Back-Translation"] },
                { category: "CLIENT INTERFACE", items: ["React / Next.js Web App", "Web Audio API Streaming", "SVG Font Glyphs"] },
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
                  <span style={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.14em", color: "#9E7B4F", textTransform: "uppercase", display: "block", marginBottom: "1rem" }}>
                    {stack.category}
                  </span>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {stack.items.map((it) => (
                      <li key={it} style={{ fontSize: "0.85rem", color: "#1F3123", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#9E7B4F" }} />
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
          <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#9E7B4F", marginBottom: "0.75rem" }}>
            05 / Technical Topology
          </p>
          <h2 style={{ fontSize: "clamp(2rem, 3.5vw, 3rem)", fontWeight: 900, letterSpacing: "-0.025em", color: "#1F3123", textTransform: "uppercase", margin: "0 0 2rem" }}>
            Translation &amp; Audio Processing Pipeline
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
                { title: "AUDIO / TEXT", subtitle: "Speech Ingest & Whisper", color: "#BE6C11" },
                { title: "TOKENIZER", subtitle: "SentencePiece Byte Pairs", color: "#9E7B4F" },
                { title: "INDICTRANS2", subtitle: "PyTorch GPU Quantized", color: "#1F3123" },
                { title: "SPEECH SYNTH", subtitle: "FastSpeech2 Vocoder", color: "#0D9488" },
                { title: "CLIENT STREAM", subtitle: "Sub-200ms WebSocket Audio", color: "#10B981" },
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
              to="/work/vission-health"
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
              <span>Previous: Vission Health</span>
            </Link>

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
                color: "#1F3123",
                textDecoration: "none",
              }}
            >
              <span>Next: Farm Trading</span>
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
            <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#9E7B4F", marginBottom: "0.75rem" }}>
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
                to="/work/farm-trading"
                style={{ fontSize: "clamp(1.2rem, 2.4vw, 1.7rem)", fontWeight: 800, color: "#1F3123", letterSpacing: "-0.02em" }}
              >
                Farm Trading →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
