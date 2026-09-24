import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { Link, useRouter } from "../../router";

const NAV_LINKS = [
  { label: "WORK", href: "/work", isRoute: true },
  { label: "SERVICES", href: "/#services", isRoute: false },
  { label: "SOLUTIONS", href: "/solutions", isRoute: true },
  { label: "INDUSTRIES", href: "/industries", isRoute: true },
  { label: "PROCESS", href: "/process", isRoute: true },
  { label: "TECHNOLOGIES", href: "/technologies", isRoute: true },
  { label: "ABOUT", href: "/#why-new-stars", isRoute: false },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { path, navigate } = useRouter();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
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

  const handleNavClick = (href: string, isRoute: boolean) => {
    setMenuOpen(false);
    if (isRoute) {
      navigate(href);
    } else {
      if (path !== "/") {
        navigate("/");
        setTimeout(() => {
          const id = href.replace("/#", "");
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        }, 150);
      } else {
        const id = href.replace("/#", "");
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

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
          transition: "background 0.3s ease, border-color 0.3s ease, backdrop-filter 0.3s ease, box-shadow 0.3s ease",
          background: scrolled ? "rgba(255, 255, 255, 0.92)" : "transparent",
          backdropFilter: scrolled ? "blur(18px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(18px)" : "none",
          borderBottom: scrolled
            ? "1px solid #E4E7EC"
            : "1px solid transparent",
          boxShadow: scrolled ? "0 2px 14px rgba(17, 18, 22, 0.03)" : "none",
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
          <Link
            to="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.78rem",
              fontWeight: 800,
              letterSpacing: "0.2em",
              color: "#111216",
              textTransform: "uppercase",
              textDecoration: "none",
            }}
            aria-label="New Stars Home"
          >
            <span>NEW STARS</span>
            <span
              style={{
                color: "#3B66FF",
                fontSize: "0.95rem",
                lineHeight: 1,
              }}
            >
              ★
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Main Navigation" className="ns-desktop-nav">
            <ul
              style={{
                display: "flex",
                alignItems: "center",
                gap: "clamp(0.9rem, 1.8vw, 2.2rem)",
                listStyle: "none",
                margin: 0,
                padding: 0,
              }}
            >
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.href, link.isRoute);
                    }}
                    style={{
                      fontSize: "0.58rem",
                      fontWeight: 600,
                      letterSpacing: "0.2em",
                      color: path === link.href ? "#111216" : "#5F6470",
                      textTransform: "uppercase",
                      textDecoration: "none",
                      transition: "color 0.2s ease",
                      borderBottom: path === link.href ? "1px solid #111216" : "1px solid transparent",
                      paddingBottom: "2px",
                    }}
                    onMouseEnter={(e) => {
                      (e.target as HTMLElement).style.color = "#111216";
                    }}
                    onMouseLeave={(e) => {
                      if (path !== link.href) {
                        (e.target as HTMLElement).style.color = "#5F6470";
                      }
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop Right CTA + Mobile Toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <a
              href="mailto:hello@newstars.studio"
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
                color: "#111216",
                border: "1px solid #E4E7EC",
                background: "#FFFFFF",
                borderRadius: "2px",
                textDecoration: "none",
                transition: "border-color 0.25s ease, background 0.25s ease, color 0.25s ease, box-shadow 0.25s ease",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget;
                el.style.borderColor = "#111216";
                el.style.background = "#111216";
                el.style.color = "#FFFFFF";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget;
                el.style.borderColor = "#E4E7EC";
                el.style.background = "#FFFFFF";
                el.style.color = "#111216";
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
                color: "#111216",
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
            transition={{ duration: 0.25 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 99,
              background: "rgba(255, 255, 255, 0.98)",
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
                  key={link.label}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.4 }}
                >
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.href, link.isRoute);
                    }}
                    style={{
                      fontSize: "clamp(2.2rem, 8vw, 3.5rem)",
                      fontWeight: 800,
                      letterSpacing: "-0.02em",
                      color: path === link.href ? "#111216" : "rgba(17, 18, 22, 0.28)",
                      textTransform: "uppercase",
                      display: "block",
                      lineHeight: 1.15,
                      textDecoration: "none",
                      transition: "color 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      (e.target as HTMLElement).style.color = "#111216";
                    }}
                    onMouseLeave={(e) => {
                      if (path !== link.href) {
                        (e.target as HTMLElement).style.color = "rgba(17, 18, 22, 0.28)";
                      }
                    }}
                  >
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </ul>

            <motion.a
              href="mailto:hello@newstars.studio"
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
                color: "#FFFFFF",
                background: "#111216",
                textTransform: "uppercase",
                padding: "0.85rem 1.85rem",
                borderRadius: "2px",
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
