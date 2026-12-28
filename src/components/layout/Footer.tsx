import { useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { Link } from "../../router";

const STUDIO_LINKS = [
  { label: "Work", to: "/work" },
  { label: "Solutions", to: "/solutions" },
  { label: "Industries", to: "/industries" },
  { label: "Process", to: "/process" },
  { label: "Technologies", to: "/technologies" },
  { label: "Brand Intro / Logo", to: "/logo" },
  { label: "Animation Game", to: "/game" },
  { label: "Contact", to: "/contact" },
];

const CASE_STUDY_LINKS = [
  { label: "Farm Trading", to: "/work/farm-trading" },
  { label: "Vission Health", to: "/work/vission-health" },
  { label: "Tribal Lingua AI", to: "/work/tribal-lingua-ai" },
];

const CONNECT_LINKS = [
  { label: "GitHub", href: "https://github.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "X / Twitter", href: "https://x.com" },
];

export default function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("hello@newstars.studio");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = "mailto:hello@newstars.studio";
    }
  };

  return (
    <footer
      aria-label="Site footer"
      style={{
        background: "#F6EFE2",
        borderTop: "1px solid #DECDB0",
        color: "#1F3123",
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "clamp(4rem, 9vh, 6rem) clamp(1.5rem, 5vw, 5.5rem) clamp(2rem, 4vh, 3rem)",
        }}
      >
        {/* Top Row: Brand statement + Columns */}
        <div
          className="ns-footer-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "clamp(2.5rem, 5vw, 4rem)",
            paddingBottom: "clamp(3rem, 6vh, 4.5rem)",
            borderBottom: "1px solid #DECDB0",
          }}
        >
          {/* Brand Column */}
          <div>
            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                fontSize: "0.85rem",
                fontWeight: 800,
                letterSpacing: "0.2em",
                color: "#1F3123",
                textTransform: "uppercase",
                marginBottom: "1.2rem",
              }}
            >
              <span>NEW STARS</span>
              <span style={{ color: "#BE6C11", fontSize: "1rem", lineHeight: 1 }}>★</span>
            </Link>

            <p
              style={{
                fontSize: "0.95rem",
                lineHeight: 1.65,
                color: "#445648",
                maxWidth: "380px",
                marginBottom: "1.5rem",
              }}
            >
              A software &amp; product studio partnering with ambitious founders and teams to design,
              engineer, and scale enduring digital products.
            </p>

            {/* Availability indicator */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.55rem",
                padding: "0.45rem 0.85rem",
                background: "#FBF7EF",
                border: "1px solid #DECDB0",
                borderRadius: "2px",
                marginBottom: "1.5rem",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: "#16A34A",
                  boxShadow: "0 0 0 3px rgba(22, 163, 74, 0.14)",
                }}
              />
              <span
                style={{
                  fontSize: "0.62rem",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#1F3123",
                }}
              >
                Accepting new projects
              </span>
            </div>

            {/* Direct email + copy */}
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
              <a
                href="mailto:hello@newstars.studio"
                style={{
                  fontSize: "0.92rem",
                  fontWeight: 600,
                  color: "#1F3123",
                  borderBottom: "1px solid #1F3123",
                  paddingBottom: "2px",
                }}
              >
                hello@newstars.studio
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  padding: "0.28rem 0.6rem",
                  fontSize: "0.62rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: copied ? "#16A34A" : "#445648",
                  border: `1px solid ${copied ? "rgba(22,163,74,0.3)" : "#DECDB0"}`,
                  background: "#FBF7EF",
                  borderRadius: "2px",
                }}
              >
                {copied ? <Check size={11} /> : <Copy size={11} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          {/* Navigation Column */}
          <div>
            <p
              style={{
                fontSize: "0.58rem",
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "#6B7465",
                marginBottom: "1.1rem",
              }}
            >
              Navigation
            </p>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {STUDIO_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="ns-footer-link"
                    style={{ fontSize: "0.88rem", color: "#445648", fontWeight: 500 }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Selected Work Column */}
          <div>
            <p
              style={{
                fontSize: "0.58rem",
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "#6B7465",
                marginBottom: "1.1rem",
              }}
            >
              Selected Work
            </p>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {CASE_STUDY_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="ns-footer-link"
                    style={{ fontSize: "0.88rem", color: "#445648", fontWeight: 500 }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect Column */}
          <div>
            <p
              style={{
                fontSize: "0.58rem",
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "#6B7465",
                marginBottom: "1.1rem",
              }}
            >
              Connect
            </p>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {CONNECT_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="ns-footer-link"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.25rem",
                      fontSize: "0.88rem",
                      color: "#445648",
                      fontWeight: 500,
                    }}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight size={13} strokeWidth={1.8} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Sub-footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
            paddingTop: "1.75rem",
          }}
        >
          <p style={{ fontSize: "0.75rem", color: "#6B7465" }}>
            © {new Date().getFullYear()} New Stars Studio. Built with precision &amp; craft.
          </p>

          <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
            <Link
              to="/contact"
              style={{
                fontSize: "0.68rem",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#BE6C11",
              }}
            >
              Start a project →
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll back to top"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                fontSize: "0.68rem",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#445648",
                padding: "0.35rem 0.65rem",
                border: "1px solid #DECDB0",
                background: "#FBF7EF",
                borderRadius: "2px",
              }}
            >
              <span>Top</span>
              <ArrowUp size={12} />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .ns-footer-link {
          transition: color 0.2s ease;
        }
        .ns-footer-link:hover {
          color: #1F3123 !important;
        }
        @media (min-width: 900px) {
          .ns-footer-grid {
            grid-template-columns: 2fr 1fr 1fr 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
}
