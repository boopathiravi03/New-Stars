import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { Link, useRouter } from "../../router";

const NAV_LINKS = [
  { label: "WORK", href: "/work", isRoute: true },
  { label: "SERVICES", href: "/#services", isRoute: false },
  { label: "PROCESS", href: "/process", isRoute: true },
  { label: "ABOUT", href: "/#why-new-stars", isRoute: false },
  { label: "ANIMATION GAME", href: "/game", isRoute: true },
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

  const isLinkActive = (href: string, isRoute: boolean) => {
    if (!isRoute) return false;
    if (href === "/") return path === "/";
    return path === href || path.startsWith(`${href}/`);
  };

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
          background: scrolled ? "rgba(251, 247, 239, 0.92)" : "transparent",
          backdropFilter: scrolled ? "blur(18px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(18px)" : "none",
          borderBottom: scrolled
            ? "1px solid #DECDB0"
            : "1px solid transparent",
          boxShadow: scrolled ? "0 2px 14px rgba(31, 49, 35, 0.03)" : "none",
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
              color: "#1F3123",
              textTransform: "uppercase",
              textDecoration: "none",
            }}
            aria-label="New Stars Home"
          >
            <span>NEW STARS</span>
            <span
              style={{
                color: "#BE6C11",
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
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link.href, link.isRoute);
                return (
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
                      color: active ? "#1F3123" : "#445648",
                      textTransform: "uppercase",
                      textDecoration: "none",
                      transition: "color 0.2s ease",
                      borderBottom: active ? "1px solid #BE6C11" : "1px solid transparent",
                      paddingBottom: "2px",
                    }}
                    onMouseEnter={(e) => {
                      (e.target as HTMLElement).style.color = "#1F3123";
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        (e.target as HTMLElement).style.color = "#445648";
                      }
                    }}
                  >
                    {link.label}
                  </a>
                </li>
                );
              })}
            </ul>
          </nav>

          {/* Desktop Right CTA + Mobile Toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <Link
              to="/contact"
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
                color: "#FBF7EF",
                border: path === "/contact" ? "1px solid #BE6C11" : "1px solid #1F3123",
                background: path === "/contact" ? "#BE6C11" : "#1F3123",
                borderRadius: "2px",
                textDecoration: "none",
                transition: "border-color 0.25s ease, background 0.25s ease, color 0.25s ease, box-shadow 0.25s ease",
              }}
              onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => {
                const el = e.currentTarget;
                el.style.borderColor = "#BE6C11";
                el.style.background = "#BE6C11";
                el.style.color = "#FBF7EF";
              }}
              onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => {
                if (path === "/contact") return;
                const el = e.currentTarget;
                el.style.borderColor = "#1F3123";
                el.style.background = "#1F3123";
                el.style.color = "#FBF7EF";
              }}
            >
              <span>START A PROJECT</span>
              <span style={{ fontSize: "0.75rem", transform: "translateY(-0.5px)" }}>↗</span>
            </Link>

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
                color: "#1F3123",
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
              background: "rgba(251, 247, 239, 0.98)",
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
              {NAV_LINKS.map((link, i) => {
                const active = isLinkActive(link.href, link.isRoute);
                return (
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
                      color: active ? "#1F3123" : "rgba(31, 49, 35, 0.28)",
                      textTransform: "uppercase",
                      display: "block",
                      lineHeight: 1.15,
                      textDecoration: "none",
                      transition: "color 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      (e.target as HTMLElement).style.color = "#1F3123";
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        (e.target as HTMLElement).style.color = "rgba(31, 49, 35, 0.28)";
                      }
                    }}
                  >
                    {link.label}
                  </a>
                </motion.li>
                );
              })}
            </ul>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{ marginTop: "2.5rem" }}
            >
              <Link
                to="/contact"
                onClick={() => setMenuOpen(false)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  color: "#FBF7EF",
                  background: "#1F3123",
                  textTransform: "uppercase",
                  padding: "0.85rem 1.85rem",
                  borderRadius: "2px",
                  textDecoration: "none",
                }}
              >
                <span>START A PROJECT</span>
                <span style={{ fontSize: "0.85rem" }}>↗</span>
              </Link>
            </motion.div>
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
