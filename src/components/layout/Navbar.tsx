import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type Easing } from 'motion/react'
import { Menu, X } from 'lucide-react'

const NAV_LINKS = ['WORK', 'SERVICES', 'SOLUTIONS', 'PROCESS', 'ABOUT']

const EASE_EXPO: Easing = [0.16, 1, 0.3, 1]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const navStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    transition: 'background 0.4s ease, border-color 0.4s ease, padding 0.3s ease',
    background: scrolled ? 'rgba(5, 6, 10, 0.88)' : 'transparent',
    backdropFilter: scrolled ? 'blur(20px)' : 'none',
    borderBottom: scrolled ? '1px solid rgba(245,247,250,0.06)' : '1px solid transparent',
  }

  const innerStyle: React.CSSProperties = {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: scrolled ? '0 clamp(1.5rem, 4vw, 3.5rem)' : '0 clamp(1.5rem, 4vw, 3.5rem)',
    height: scrolled ? '68px' : '84px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    transition: 'height 0.3s ease',
  }

  return (
    <>
      <nav ref={navRef} style={navStyle} aria-label="Main navigation">
        <div style={innerStyle}>
          {/* Logo */}
          <a
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              fontSize: '0.8rem',
              fontWeight: 800,
              letterSpacing: '0.18em',
              color: '#F5F7FA',
              textTransform: 'uppercase',
              textDecoration: 'none',
            }}
            aria-label="New Stars — home"
          >
            NEW STARS
            <span style={{ color: 'rgba(160,184,255,0.8)', fontSize: '1rem' }}>★</span>
          </a>

          {/* Desktop nav */}
          <ul
            role="list"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'clamp(1.5rem, 3vw, 3rem)',
              listStyle: 'none',
            }}
            className="desktop-nav"
          >
            {NAV_LINKS.map((link) => (
              <li key={link}>
                <a
                  href={`#${link.toLowerCase()}`}
                  style={{
                    fontSize: '0.6rem',
                    fontWeight: 600,
                    letterSpacing: '0.18em',
                    color: 'rgba(245,247,250,0.5)',
                    textTransform: 'uppercase',
                    transition: 'color 0.2s ease',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(e) => { (e.target as HTMLElement).style.color = 'rgba(245,247,250,0.95)' }}
                  onMouseLeave={(e) => { (e.target as HTMLElement).style.color = 'rgba(245,247,250,0.5)' }}
                >
                  {link}
                </a>
              </li>
            ))}
          </ul>

          {/* Desktop CTA + Mobile hamburger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Desktop CTA */}
            <a
              href="#contact"
              style={{
                display: 'inline-flex',
                padding: '0.6rem 1.25rem',
                fontSize: '0.6rem',
                fontWeight: 700,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: '#F5F7FA',
                border: '1px solid rgba(245,247,250,0.2)',
                transition: 'border-color 0.2s, color 0.2s',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLElement
                el.style.borderColor = 'rgba(245,247,250,0.6)'
                el.style.color = '#DDEAFF'
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLElement
                el.style.borderColor = 'rgba(245,247,250,0.2)'
                el.style.color = '#F5F7FA'
              }}
              className="desktop-cta"
            >
              START A PROJECT ↗
            </a>

            {/* Mobile hamburger */}
            <button
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
              style={{
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                color: '#F5F7FA',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
              className="hamburger"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile full-screen menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: EASE_EXPO }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 99,
              background: 'rgba(5,6,10,0.97)',
              backdropFilter: 'blur(24px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'center',
              padding: 'clamp(2rem, 8vw, 5rem)',
            }}
          >
            <nav>
              <ul role="list" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {NAV_LINKS.map((link, i) => (
                  <motion.li
                    key={link}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + i * 0.06, ease: EASE_EXPO, duration: 0.5 }}
                  >
                    <a
                      href={`#${link.toLowerCase()}`}
                      onClick={() => setMenuOpen(false)}
                      style={{
                        fontSize: 'clamp(2rem, 7vw, 3.5rem)',
                        fontWeight: 800,
                        letterSpacing: '-0.02em',
                        color: 'rgba(245,247,250,0.18)',
                        textTransform: 'uppercase',
                        transition: 'color 0.2s',
                        display: 'block',
                        lineHeight: 1.15,
                      }}
                      onMouseEnter={(e) => { (e.target as HTMLElement).style.color = '#F5F7FA' }}
                      onMouseLeave={(e) => { (e.target as HTMLElement).style.color = 'rgba(245,247,250,0.18)' }}
                    >
                      {link}
                    </a>
                  </motion.li>
                ))}
              </ul>
              <motion.a
                href="#contact"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                onClick={() => setMenuOpen(false)}
                style={{
                  display: 'inline-flex',
                  marginTop: '3rem',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  color: '#F5F7FA',
                  textTransform: 'uppercase',
                  border: '1px solid rgba(245,247,250,0.25)',
                  padding: '0.875rem 2rem',
                }}
              >
                START A PROJECT ↗
              </motion.a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Responsive styles injected globally */}
      <style>{`
        @media (max-width: 767px) {
          .desktop-nav { display: none !important; }
          .desktop-cta { display: none !important; }
          .hamburger { display: flex !important; }
        }
        @media (min-width: 768px) {
          .hamburger { display: none !important; }
          .desktop-nav { display: flex !important; }
          .desktop-cta { display: inline-flex !important; }
        }
      `}</style>
    </>
  )
}
