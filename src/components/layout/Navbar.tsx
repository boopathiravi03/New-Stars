import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = ["WORK", "SERVICES", "SOLUTIONS", "PROCESS", "ABOUT"];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <nav
        aria-label="Main navigation"
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
          transition: "background 0.4s ease, border-color 0.4s ease",
          background: scrolled ? "rgba(5,6,10,0.88)" : "transparent",
          backdropFilter: scrolled ? "blur(20px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(20px)" : "none",
          borderBottom: scrolled ? "1px solid rgba(245,247,250,0.07)" : "1px solid transparent",
        }}
      >
        <div style={{
          maxWidth: "1400px", margin: "0 auto",
          padding: "0 clamp(1.5rem,4vw,3.5rem)",
          height: scrolled ? "68px" : "84px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          transition: "height 0.3s ease",
        }}>
          {/* Logo */}
          <a href="/" style={{ display:"flex", alignItems:"center", gap:"0.375rem",
            fontSize:"0.78rem", fontWeight:800, letterSpacing:"0.18em", color:"#F5F7FA",
            textTransform:"uppercase", textDecoration:"none" }}>
            NEW STARS
            <span style={{ color:"rgba(160,184,255,0.85)", fontSize:"1rem" }}>★</span>
          </a>

          {/* Desktop links */}
          <ul style={{ display:"flex", alignItems:"center", gap:"clamp(1.5rem,3vw,3rem)",
            listStyle:"none", margin:0, padding:0 }} className="ns-desktop-nav">
            {NAV_LINKS.map((link) => (
              <li key={link}>
                <a href={`#${link.toLowerCase()}`} style={{
                  fontSize:"0.6rem", fontWeight:600, letterSpacing:"0.18em",
                  color:"rgba(245,247,250,0.5)", textTransform:"uppercase",
                  textDecoration:"none", transition:"color 0.2s"
                }}
                onMouseEnter={(e)=>{ (e.target as HTMLElement).style.color="rgba(245,247,250,0.95)"; }}
                onMouseLeave={(e)=>{ (e.target as HTMLElement).style.color="rgba(245,247,250,0.5)"; }}
                >{link}</a>
              </li>
            ))}
          </ul>

          <div style={{ display:"flex", alignItems:"center", gap:"1rem" }}>
            {/* Desktop CTA */}
            <a href="#contact" className="ns-desktop-cta" style={{
              display:"inline-flex", padding:"0.6rem 1.25rem", fontSize:"0.6rem",
              fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase",
              color:"#F5F7FA", border:"1px solid rgba(245,247,250,0.22)",
              textDecoration:"none", transition:"border-color 0.2s, color 0.2s",
            }}
            onMouseEnter={(e)=>{ const el=e.currentTarget; el.style.borderColor="rgba(245,247,250,0.6)"; el.style.color="#DDEAFF"; }}
            onMouseLeave={(e)=>{ const el=e.currentTarget; el.style.borderColor="rgba(245,247,250,0.22)"; el.style.color="#F5F7FA"; }}
            >START A PROJECT ↗</a>

            {/* Mobile hamburger */}
            <button className="ns-hamburger" aria-label={menuOpen?"Close menu":"Open menu"}
              aria-expanded={menuOpen} onClick={()=>setMenuOpen(v=>!v)}
              style={{ display:"none", alignItems:"center", justifyContent:"center",
                width:"40px", height:"40px", color:"#F5F7FA", background:"none",
                border:"none", cursor:"pointer" }}>
              {menuOpen ? <X size={20}/> : <Menu size={20}/>}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog" aria-modal="true" aria-label="Navigation menu"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ position:"fixed", inset:0, zIndex:99,
              background:"rgba(5,6,10,0.97)", backdropFilter:"blur(24px)",
              display:"flex", flexDirection:"column", alignItems:"flex-start",
              justifyContent:"center", padding:"clamp(2rem,8vw,5rem)" }}
          >
            <ul role="list" style={{ listStyle:"none", margin:0, padding:0, display:"flex", flexDirection:"column", gap:"0.2rem" }}>
              {NAV_LINKS.map((link, i) => (
                <motion.li key={link}
                  initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
                  transition={{ delay: 0.06 + i*0.06, duration: 0.45 }}>
                  <a href={`#${link.toLowerCase()}`} onClick={()=>setMenuOpen(false)} style={{
                    fontSize:"clamp(2rem,7vw,3.5rem)", fontWeight:800, letterSpacing:"-0.02em",
                    color:"rgba(245,247,250,0.2)", textTransform:"uppercase", display:"block",
                    lineHeight:1.15, textDecoration:"none", transition:"color 0.2s",
                  }}
                  onMouseEnter={(e)=>{ (e.target as HTMLElement).style.color="#F5F7FA"; }}
                  onMouseLeave={(e)=>{ (e.target as HTMLElement).style.color="rgba(245,247,250,0.2)"; }}
                  >{link}</a>
                </motion.li>
              ))}
            </ul>
            <motion.a href="#contact" onClick={()=>setMenuOpen(false)}
              initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}
              style={{ display:"inline-flex", marginTop:"2.5rem", fontSize:"0.7rem",
                fontWeight:700, letterSpacing:"0.18em", color:"#F5F7FA",
                textTransform:"uppercase", border:"1px solid rgba(245,247,250,0.25)",
                padding:"0.875rem 2rem", textDecoration:"none" }}>
              START A PROJECT ↗
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (min-width: 768px) { .ns-hamburger { display:none !important; } .ns-desktop-nav { display:flex !important; } .ns-desktop-cta { display:inline-flex !important; } }
        @media (max-width: 767px) { .ns-desktop-nav { display:none !important; } .ns-desktop-cta { display:none !important; } .ns-hamburger { display:flex !important; } }
      `}</style>
    </>
  );
}
