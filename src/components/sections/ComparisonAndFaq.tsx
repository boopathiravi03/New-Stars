import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Minus, Plus, X } from "lucide-react";
import RevealBlock from "../ui/RevealBlock";

const COMPARISON_ROWS = [
  {
    feature: "Full Source-Code & IP Ownership",
    freelancer: "Sometimes",
    agency: "Extra fee",
    newstars: "100% yours day 1",
    newstarsGood: true,
  },
  {
    feature: "Direct Senior Engineer Access",
    freelancer: "Yes (solo)",
    agency: "Account managers",
    newstars: "Direct Slack + demos",
    newstarsGood: true,
  },
  {
    feature: "MVP / First Release Speed",
    freelancer: "Variable",
    agency: "12–24 weeks",
    newstars: "Weekly shipping",
    newstarsGood: true,
  },
  {
    feature: "UI/UX + Engineering + AI Together",
    freelancer: "Rarely",
    agency: "Siloed teams",
    newstars: "Integrated squad",
    newstarsGood: true,
  },
  {
    feature: "Transparent Scoping & Milestones",
    freelancer: "Limited",
    agency: "Heavy contracts",
    newstars: "Clear roadmap",
    newstarsGood: true,
  },
  {
    feature: "Post-Launch Support & Scaling",
    freelancer: "Often drops off",
    agency: "High retainers",
    newstars: "Flexible partner",
    newstarsGood: true,
  },
];

const FAQS = [
  {
    q: "Do we get 100% ownership of the source code and design?",
    a: "Yes. Every repository, Figma file, cloud config, and line of code belongs to your company from day one — zero proprietary lock-in or hidden licensing fees.",
  },
  {
    q: "How fast can we go from idea to a working MVP?",
    a: "Most focused MVPs ship their first interactive milestone within 2–3 weeks and reach production launch in 6–10 weeks, with weekly deployed builds you can test yourself.",
  },
  {
    q: "Do you work remotely with startups outside your city?",
    a: "Yes — we operate as a senior-led remote studio working seamlessly across time zones with founders in India, the US, Europe, and Southeast Asia via async updates and weekly live demos.",
  },
  {
    q: "Can you integrate AI features into an existing product?",
    a: "Yes. We build practical AI workflows — document/speech pipelines, RAG search, LLM agents, and automation — directly into your existing web or mobile stack with proper evaluation and guardrails.",
  },
  {
    q: "What happens after the product launches?",
    a: "We stay available for post-launch monitoring, performance tuning, feature iterations, and clean handover to your internal engineering team whenever you're ready to hire in-house.",
  },
];

export default function ComparisonAndFaq() {
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <section
      id="compare-and-faq"
      aria-label="Engagement comparison and frequently asked questions"
      style={{
        background: "#F6EFE2",
        borderTop: "1px solid #DECDB0",
        padding: "clamp(4rem, 8vh, 5.75rem) clamp(1.5rem, 5vw, 5.5rem)",
      }}
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* ── Comparison Table ─────────────────────────────────────────── */}
        <div style={{ marginBottom: "clamp(3.5rem, 7vh, 5rem)" }}>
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
              Transparent Comparison
            </p>
            <h2
              style={{
                fontSize: "clamp(2rem, 4.4vw, 3.4rem)",
                fontWeight: 900,
                letterSpacing: "-0.03em",
                lineHeight: 0.96,
                textTransform: "uppercase",
                color: "#1F3123",
                marginBottom: "1rem",
              }}
            >
              HOW WE COMPARE.
            </h2>
          </RevealBlock>

          <p style={{ fontSize: "0.95rem", color: "#445648", maxWidth: "560px", marginBottom: "2rem" }}>
            Picking the right technical partner saves months of rework. Here is an honest look at how a dedicated
            product studio stacks up.
          </p>

          <div
            style={{
              background: "#FBF7EF",
              border: "1px solid #DECDB0",
              borderRadius: "4px",
              overflowX: "auto",
            }}
          >
            <table
              style={{
                width: "100%",
                minWidth: "640px",
                borderCollapse: "collapse",
                textAlign: "left",
              }}
            >
              <thead>
                <tr style={{ borderBottom: "1px solid #DECDB0", background: "#F5ECDB" }}>
                  <th style={thStyle}>Criteria</th>
                  <th style={thStyle}>Freelancers</th>
                  <th style={thStyle}>Traditional Agency</th>
                  <th
                    style={{
                      ...thStyle,
                      color: "#BE6C11",
                      background: "rgba(190, 108, 17, 0.05)",
                    }}
                  >
                    New Stars Studio ★
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row, idx) => (
                  <tr
                    key={row.feature}
                    style={{
                      borderBottom: idx < COMPARISON_ROWS.length - 1 ? "1px solid #E7DBC5" : "none",
                    }}
                  >
                    <td style={{ ...tdStyle, fontWeight: 600, color: "#1F3123" }}>{row.feature}</td>
                    <td style={{ ...tdStyle, color: "#445648" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                        <Minus size={13} color="#6B7465" />
                        {row.freelancer}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, color: "#445648" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                        <X size={13} color="#9CA3AF" />
                        {row.agency}
                      </span>
                    </td>
                    <td
                      style={{
                        ...tdStyle,
                        fontWeight: 700,
                        color: "#1F3123",
                        background: "rgba(190, 108, 17, 0.035)",
                      }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                        <span
                          style={{
                            width: "18px",
                            height: "18px",
                            borderRadius: "50%",
                            background: "rgba(190, 108, 17, 0.12)",
                            color: "#BE6C11",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Check size={11} strokeWidth={3} />
                        </span>
                        {row.newstars}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── FAQ Accordion ────────────────────────────────────────────── */}
        <div
          className="ns-faq-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "clamp(2rem, 4vw, 4rem)",
            alignItems: "start",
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
                Answers
              </p>
              <h2
                style={{
                  fontSize: "clamp(2rem, 4vw, 3.1rem)",
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  lineHeight: 0.96,
                  textTransform: "uppercase",
                  color: "#1F3123",
                  marginBottom: "1rem",
                }}
              >
                FREQUENTLY<br />
                ASKED.
              </h2>
            </RevealBlock>
            <p style={{ fontSize: "0.92rem", lineHeight: 1.65, color: "#445648", maxWidth: "360px" }}>
              Straight answers on code ownership, timelines, AI readiness, and working with our team.
            </p>
          </div>

          <div
            style={{
              background: "#FBF7EF",
              border: "1px solid #DECDB0",
              borderRadius: "4px",
              overflow: "hidden",
            }}
          >
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  style={{
                    borderBottom: idx < FAQS.length - 1 ? "1px solid #E7DBC5" : "none",
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "1rem",
                      textAlign: "left",
                      padding: "1.25rem 1.5rem",
                      background: isOpen ? "#F5ECDB" : "#FBF7EF",
                      color: "#1F3123",
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      transition: "background 0.2s ease",
                    }}
                  >
                    <span>{item.q}</span>
                    <span
                      style={{
                        width: "26px",
                        height: "26px",
                        flexShrink: 0,
                        borderRadius: "2px",
                        border: "1px solid #DECDB0",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: isOpen ? "#BE6C11" : "#445648",
                        background: "#FBF7EF",
                      }}
                    >
                      {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        style={{ overflow: "hidden" }}
                      >
                        <p
                          style={{
                            padding: "0 1.5rem 1.35rem",
                            fontSize: "0.9rem",
                            lineHeight: 1.65,
                            color: "#445648",
                            maxWidth: "680px",
                            background: "#F5ECDB",
                          }}
                        >
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 960px) {
          .ns-faq-grid {
            grid-template-columns: minmax(0, 0.36fr) minmax(0, 0.64fr) !important;
          }
        }
      `}</style>
    </section>
  );
}

const thStyle: React.CSSProperties = {
  padding: "1rem 1.25rem",
  fontSize: "0.62rem",
  fontWeight: 800,
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  color: "#445648",
};

const tdStyle: React.CSSProperties = {
  padding: "0.95rem 1.25rem",
  fontSize: "0.88rem",
  lineHeight: 1.4,
};
