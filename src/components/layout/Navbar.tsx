import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = ["WORK", "SERVICES", "SOLUTIONS", "PROCESS", "ABOUT"];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        aria-label="Site header"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          transition: "background 0.35s ease, border-color 0.35s ease, backdrop-filter 0.35s ease",
          background: scrolled ? "rgba(5, 6, 10, 0.85)" : "transparent",
          backdropFilter: scrolled ? "blur(18px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(18px)" : "none",
          borderBottom: scrolled
            ? "1px solid rgba(245, 247, 250, 0.07)"
            : "1px solid transparent",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "0 clamp(1.5rem, 5vw, 5.5rem)",
            height: scrolled ? "64px" : "80px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            transition: "height 0.3s ease",
            boxSizing: "border-box",
          }}
        >
          {/* Brand Logo */}
          <a
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.78rem",
              fontWeight: 800,
              letterSpacing: "0.2em",
              color: "#F5F7FA",
              textTransform: "uppercase",
              textDecoration: "none",
            }}
            aria-label="New Stars Home"
          >
            <span>NEW STARS</span>
            <span
              style={{
                color: "rgba(160, 184, 255, 0.85)",
                fontSize: "0.95rem",
                lineHeight: 1,
              }}
            >
              ★
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <nav aria-label="Main Navigation" className="ns-desktop-nav">
            <ul
              style={{
                display: "flex",
                alignItems: "center",
                gap: "clamp(1.5rem, 2.5vw, 2.75rem)",
                listStyle: "none",
                margin: 0,
                padding: 0,
              }}
            >
              {NAV_LINKS.map((link) => (
                <li key={link}>
                  <a
                    href={`#${link.toLowerCase()}`}
                    style={{
                      fontSize: "0.58rem",
                      fontWeight: 600,
                      letterSpacing: "0.2em",
                      color: "rgba(245, 247, 250, 0.52)",
                      textTransform: "uppercase",
                      textDecoration: "none",
                      transition: "color 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      (e.target as HTMLElement).style.color = "#F5F7FA";
                    }}
                    onMouseLeave={(e) => {
                      (e.target as HTMLElement).style.color = "rgba(245, 247, 250, 0.52)";
                    }}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop Right CTA + Mobile Toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <a
              href="#contact"
              className="ns-desktop-cta"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.55rem 1.15rem",
                fontSize: "0.58rem",
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "#F5F7FA",
                border: "1px solid rgba(245, 247, 250, 0.2)",
                textDecoration: "none",
                transition: "border-color 0.25s ease, background 0.25s ease, color 0.25s ease",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget;
                el.style.borderColor = "rgba(245, 247, 250, 0.55)";
                el.style.background = "rgba(245, 247, 250, 0.04)";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget;
                el.style.borderColor = "rgba(245, 247, 250, 0.2)";
                el.style.background = "transparent";
              }}
            >
              <span>START A PROJECT</span>
              <span style={{ fontSize: "0.75rem", transform: "translateY(-0.5px)" }}>↗</span>
            </a>

            {/* Mobile hamburger button */}
            <button
              className="ns-hamburger"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              style={{
                display: "none",
                alignItems: "center",
                justifyContent: "center",
                width: "40px",
                height: "40px",
                color: "#F5F7FA",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
              }}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 99,
              background: "rgba(5, 6, 10, 0.98)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              justifyContent: "center",
              padding: "clamp(2rem, 8vw, 5rem)",
            }}
          >
            <ul
              role="list"
              style={{
                listStyle: "none",
                margin: 0,
                padding: 0,
                display: "flex",
                flexDirection: "column",
                gap: "0.3rem",
              }}
            >
              {NAV_LINKS.map((link, i) => (
                <motion.li
                  key={link}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.4 }}
                >
                  <a
                    href={`#${link.toLowerCase()}`}
                    onClick={() => setMenuOpen(false)}
                    style={{
                      fontSize: "clamp(2.2rem, 8vw, 3.5rem)",
                      fontWeight: 800,
                      letterSpacing: "-0.02em",
                      color: "rgba(245, 247, 250, 0.24)",
                      textTransform: "uppercase",
                      display: "block",
                      lineHeight: 1.15,
                      textDecoration: "none",
                      transition: "color 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      (e.target as HTMLElement).style.color = "#F5F7FA";
                    }}
                    onMouseLeave={(e) => {
                      (e.target as HTMLElement).style.color = "rgba(245, 247, 250, 0.24)";
                    }}
                  >
                    {link}
                  </a>
                </motion.li>
              ))}
            </ul>

            <motion.a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                marginTop: "2.5rem",
                fontSize: "0.68rem",
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: "#F5F7FA",
                textTransform: "uppercase",
                border: "1px solid rgba(245, 247, 250, 0.28)",
                padding: "0.85rem 1.85rem",
                textDecoration: "none",
              }}
            >
              <span>START A PROJECT</span>
              <span style={{ fontSize: "0.85rem" }}>↗</span>
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (min-width: 768px) {
          .ns-hamburger { display: none !important; }
          .ns-desktop-nav { display: flex !important; }
          .ns-desktop-cta { display: inline-flex !important; }
        }
        @media (max-width: 767px) {
          .ns-desktop-nav { display: none !important; }
          .ns-desktop-cta { display: none !important; }
          .ns-hamburger { display: flex !important; }
        }
      `}</style>
    </>
  );
}
