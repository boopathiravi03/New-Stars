import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Check, CheckCircle2, Clock, Copy, Mail, ShieldCheck, Sparkles } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { Link } from "../router";

const PROJECT_TYPES = [
  "MVP / Startup Build",
  "Web Platform",
  "Mobile App",
  "AI & Automation",
  "UI/UX & Product Design",
  "Architecture / Rescue",
];

const BUDGET_RANGES = [
  "Under $10k",
  "$10k – $25k",
  "$25k – $50k",
  "$50k+",
  "Not sure yet",
];

const TIMELINES = [
  "ASAP (2–4 weeks)",
  "1–2 months",
  "3–6 months",
  "Flexible",
];

const EXPECTATIONS = [
  {
    icon: Clock,
    title: "24-hour response",
    desc: "You hear directly from a senior product lead — never a scripted sales bot.",
  },
  {
    icon: Sparkles,
    title: "Clear technical roadmap",
    desc: "We outline scope, architecture choices, milestones, and honest cost ranges.",
  },
  {
    icon: ShieldCheck,
    title: "NDA-ready & zero lock-in",
    desc: "Full code ownership from day one, built on clean, documented modern stacks.",
  },
];

interface FormData {
  name: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  timeline: string;
  message: string;
}

const INITIAL_FORM: FormData = {
  name: "",
  email: "",
  company: "",
  projectType: PROJECT_TYPES[0],
  budget: "$10k – $25k",
  timeline: "1–2 months",
  message: "",
};

export default function Contact() {
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [inquiryId, setInquiryId] = useState<string>("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = "New Stars | Start a Project";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        "Tell New Stars about your product idea, timeline, and goals. Get a thoughtful technical response within 24 hours."
      );
    }
    window.scrollTo(0, 0);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("hello@newstars.studio");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = "mailto:hello@newstars.studio";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!form.message.trim() || form.message.trim().length < 15) {
      setError("Please share a short summary of your project (at least 15 characters).");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const resp = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          company: form.company.trim(),
          project_type: form.projectType,
          budget: form.budget,
          timeline: form.timeline,
          message: form.message.trim(),
        }),
      });
      if (!resp.ok) {
        const errData = await resp.json().catch(() => null);
        throw new Error(errData?.detail || `HTTP ${resp.status}`);
      }
      const data = await resp.json();
      setInquiryId(String(data.id || ""));
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message}. You can also email hello@newstars.studio directly.`
          : "Could not submit right now. Please email hello@newstars.studio directly."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(`Project Inquiry: ${form.projectType} — ${form.company || form.name}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nCompany: ${form.company || "N/A"}\nProject Type: ${form.projectType}\nBudget: ${form.budget}\nTimeline: ${form.timeline}\n\nBrief:\n${form.message}`
    );
    return `mailto:hello@newstars.studio?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <Navbar />
      <main
        style={{
          background: "#FBF7EF",
          color: "#1F3123",
          minHeight: "100vh",
          paddingTop: "clamp(6.5rem, 12vh, 9rem)",
          paddingBottom: "clamp(5rem, 10vh, 8rem)",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "0 clamp(1.5rem, 5vw, 5.5rem)",
          }}
        >
          {/* Editorial Header */}
          <div style={{ maxWidth: "760px", marginBottom: "clamp(3rem, 6vh, 4.5rem)" }}>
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
                marginBottom: "1.2rem",
              }}
            >
              <span style={{ display: "inline-block", width: "20px", height: "1px", background: "#BE6C11" }} />
              Start a Project
            </p>

            <h1
              style={{
                fontSize: "clamp(2.5rem, 6.5vw, 5.4rem)",
                fontWeight: 900,
                letterSpacing: "-0.035em",
                lineHeight: 0.94,
                textTransform: "uppercase",
                color: "#1F3123",
                marginBottom: "1.4rem",
              }}
            >
              LET&apos;S BUILD<br />
              SOMETHING REAL.
            </h1>

            <p style={{ fontSize: "clamp(0.95rem, 1.3vw, 1.15rem)", lineHeight: 1.65, color: "#445648", maxWidth: "560px" }}>
              Share a quick overview of what you&apos;re building. We&apos;ll review your brief and come back with
              thoughtful scope, architecture direction, and next steps.
            </p>
          </div>

          {/* 2-Column Layout */}
          <div
            className="ns-contact-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr",
              gap: "clamp(3rem, 6vw, 5rem)",
              alignItems: "start",
            }}
          >
            {/* Left: Form or Confirmation */}
            <div>
              {submitted ? (
                <div
                  style={{
                    background: "#F6EFE2",
                    border: "1px solid #DECDB0",
                    borderRadius: "4px",
                    padding: "clamp(2rem, 5vw, 3.5rem)",
                  }}
                >
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      background: "rgba(22, 163, 74, 0.1)",
                      color: "#16A34A",
                      marginBottom: "1.5rem",
                    }}
                  >
                    <CheckCircle2 size={24} />
                  </div>

                  <h2
                    style={{
                      fontSize: "clamp(1.6rem, 3vw, 2.3rem)",
                      fontWeight: 900,
                      letterSpacing: "-0.03em",
                      textTransform: "uppercase",
                      marginBottom: "0.75rem",
                    }}
                  >
                    Brief received, {form.name.split(" ")[0]}.
                  </h2>

                  <p style={{ fontSize: "1rem", lineHeight: 1.65, color: "#445648", marginBottom: "1.75rem", maxWidth: "520px" }}>
                    Your inquiry for <strong>{form.projectType}</strong> ({form.budget}, {form.timeline}) has been
                    saved securely in our database{inquiryId ? <> (ref <code style={{ color: "#1F3123" }}>{inquiryId.slice(0, 8)}</code>)</> : null}.
                    We&apos;ll reply within 24 hours — or click below if you&apos;d also like to send a copy from your email client.
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", marginBottom: "2rem" }}>
                    <a
                      href={buildMailtoHref()}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        padding: "0.9rem 1.75rem",
                        background: "#1F3123",
                        color: "#FBF7EF",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        borderRadius: "2px",
                      }}
                    >
                      <Mail size={14} />
                      <span>Send via Email Client</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm(INITIAL_FORM);
                      }}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        padding: "0.9rem 1.5rem",
                        background: "#FBF7EF",
                        color: "#1F3123",
                        border: "1px solid #DECDB0",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        borderRadius: "2px",
                      }}
                    >
                      Submit Another
                    </button>
                  </div>

                  <Link
                    to="/work"
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: "#BE6C11",
                    }}
                  >
                    Explore our selected work while you wait →
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                  {/* Name & Email */}
                  <div className="ns-form-pair" style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem" }}>
                    <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      <span className="ns-field-label">Your Name *</span>
                      <input
                        type="text"
                        className="ns-input"
                        placeholder="Alex Rivera"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </label>

                    <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      <span className="ns-field-label">Work Email *</span>
                      <input
                        type="email"
                        className="ns-input"
                        placeholder="alex@company.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </label>
                  </div>

                  {/* Company */}
                  <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    <span className="ns-field-label">Company / Startup (Optional)</span>
                    <input
                      type="text"
                      className="ns-input"
                      placeholder="Acme Labs"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                    />
                  </label>

                  {/* Project Type Chips */}
                  <div>
                    <span className="ns-field-label" style={{ display: "block", marginBottom: "0.75rem" }}>
                      What are we building?
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
                      {PROJECT_TYPES.map((type) => {
                        const active = form.projectType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setForm({ ...form, projectType: type })}
                            style={{
                              padding: "0.55rem 0.95rem",
                              fontSize: "0.78rem",
                              fontWeight: 600,
                              borderRadius: "2px",
                              border: active ? "1px solid #1F3123" : "1px solid #DECDB0",
                              background: active ? "#1F3123" : "#FBF7EF",
                              color: active ? "#FBF7EF" : "#445648",
                              transition: "all 0.2s ease",
                            }}
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Budget Range */}
                  <div>
                    <span className="ns-field-label" style={{ display: "block", marginBottom: "0.75rem" }}>
                      Estimated Budget
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
                      {BUDGET_RANGES.map((range) => {
                        const active = form.budget === range;
                        return (
                          <button
                            key={range}
                            type="button"
                            onClick={() => setForm({ ...form, budget: range })}
                            style={{
                              padding: "0.55rem 0.95rem",
                              fontSize: "0.78rem",
                              fontWeight: 600,
                              borderRadius: "2px",
                              border: active ? "1px solid #BE6C11" : "1px solid #DECDB0",
                              background: active ? "rgba(190, 108, 17, 0.08)" : "#FBF7EF",
                              color: active ? "#BE6C11" : "#445648",
                              transition: "all 0.2s ease",
                            }}
                          >
                            {range}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Timeline */}
                  <div>
                    <span className="ns-field-label" style={{ display: "block", marginBottom: "0.75rem" }}>
                      Target Timeline
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
                      {TIMELINES.map((tl) => {
                        const active = form.timeline === tl;
                        return (
                          <button
                            key={tl}
                            type="button"
                            onClick={() => setForm({ ...form, timeline: tl })}
                            style={{
                              padding: "0.55rem 0.95rem",
                              fontSize: "0.78rem",
                              fontWeight: 600,
                              borderRadius: "2px",
                              border: active ? "1px solid #1F3123" : "1px solid #DECDB0",
                              background: active ? "#1F3123" : "#FBF7EF",
                              color: active ? "#FBF7EF" : "#445648",
                              transition: "all 0.2s ease",
                            }}
                          >
                            {tl}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Message */}
                  <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    <span className="ns-field-label">Tell us about your project *</span>
                    <textarea
                      rows={5}
                      className="ns-input"
                      placeholder="What problem are you solving, who is it for, and what does success look like?"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      style={{ resize: "vertical", minHeight: "130px" }}
                    />
                  </label>

                  {error && (
                    <p
                      role="alert"
                      style={{
                        fontSize: "0.85rem",
                        color: "#DC2626",
                        padding: "0.7rem 1rem",
                        background: "rgba(220, 38, 38, 0.06)",
                        border: "1px solid rgba(220, 38, 38, 0.2)",
                        borderRadius: "2px",
                      }}
                    >
                      {error}
                    </p>
                  )}

                  <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "1.25rem" }}>
                    <button
                      type="submit"
                      disabled={submitting}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.55rem",
                        padding: "1rem 2rem",
                        background: submitting ? "#6B7465" : "#1F3123",
                        color: "#FBF7EF",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        letterSpacing: "0.18em",
                        textTransform: "uppercase",
                        borderRadius: "2px",
                        transition: "background 0.2s ease, transform 0.2s ease",
                        cursor: submitting ? "wait" : "pointer",
                      }}
                    >
                      <span>{submitting ? "Sending…" : "Send Project Brief"}</span>
                      <ArrowRight size={14} strokeWidth={2.4} />
                    </button>

                    <span style={{ fontSize: "0.78rem", color: "#6B7465" }}>
                      Or email directly at{" "}
                      <a href="mailto:hello@newstars.studio" style={{ color: "#1F3123", fontWeight: 600 }}>
                        hello@newstars.studio
                      </a>
                    </span>
                  </div>
                </form>
              )}
            </div>

            {/* Right: Expectations & Direct Contact Card */}
            <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div
                style={{
                  background: "#F6EFE2",
                  border: "1px solid #DECDB0",
                  borderRadius: "4px",
                  padding: "clamp(1.75rem, 3vw, 2.25rem)",
                }}
              >
                <p
                  style={{
                    fontSize: "0.58rem",
                    fontWeight: 700,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    color: "#BE6C11",
                    marginBottom: "1.25rem",
                  }}
                >
                  What happens next
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  {EXPECTATIONS.map(({ icon: Icon, title, desc }) => (
                    <div key={title} style={{ display: "flex", gap: "0.9rem", alignItems: "flex-start" }}>
                      <div
                        style={{
                          width: "34px",
                          height: "34px",
                          flexShrink: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "#FBF7EF",
                          border: "1px solid #DECDB0",
                          borderRadius: "2px",
                          color: "#BE6C11",
                        }}
                      >
                        <Icon size={16} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: "0.92rem", fontWeight: 700, color: "#1F3123", marginBottom: "0.25rem" }}>
                          {title}
                        </h3>
                        <p style={{ fontSize: "0.84rem", lineHeight: 1.55, color: "#445648" }}>{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  background: "#FBF7EF",
                  border: "1px solid #DECDB0",
                  borderRadius: "4px",
                  padding: "clamp(1.5rem, 3vw, 2rem)",
                }}
              >
                <p
                  style={{
                    fontSize: "0.58rem",
                    fontWeight: 700,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    color: "#6B7465",
                    marginBottom: "0.75rem",
                  }}
                >
                  Direct Email
                </p>
                <p style={{ fontSize: "1.05rem", fontWeight: 700, color: "#1F3123", marginBottom: "0.9rem" }}>
                  hello@newstars.studio
                </p>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    padding: "0.5rem 0.9rem",
                    border: "1px solid #DECDB0",
                    borderRadius: "2px",
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: copied ? "#16A34A" : "#1F3123",
                    background: "#F6EFE2",
                  }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? "Copied to clipboard" : "Copy address"}</span>
                </button>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />

      <style>{`
        .ns-field-label {
          font-size: 0.62rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #445648;
        }
        .ns-input {
          width: 100%;
          padding: 0.85rem 1rem;
          font: inherit;
          font-size: 0.95rem;
          color: #1F3123;
          background: #F6EFE2;
          border: 1px solid #DECDB0;
          border-radius: 2px;
          outline: none;
          transition: border-color 0.2s ease, background 0.2s ease;
        }
        .ns-input:focus {
          border-color: #BE6C11;
          background: #FBF7EF;
        }
        @media (min-width: 640px) {
          .ns-form-pair {
            grid-template-columns: 1fr 1fr !important;
          }
        }
        @media (min-width: 960px) {
          .ns-contact-grid {
            grid-template-columns: 1.4fr 0.85fr !important;
          }
        }
      `}</style>
    </>
  );
}
