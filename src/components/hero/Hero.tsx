import { Component, useEffect, useMemo, useRef, type ReactNode } from 'react'
import HeroScene from './HeroScene'
import MagneticButton from '../ui/MagneticButton'
import { runHeroEntrance } from '../../animations/hero'
import { setupHeroScroll } from '../../animations/scroll'

// ─── WebGL Error Boundary ───────────────────────────────────────────────────

interface EBState { hasError: boolean }
interface EBProps { children: ReactNode; fallback: ReactNode }

class WebGLBoundary extends Component<EBProps, EBState> {
  constructor(props: EBProps) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

// Static constellation SVG — fallback when WebGL unavailable
function StaticConstellation() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        background: `
          radial-gradient(ellipse 55% 65% at 72% 48%, rgba(60,90,200,0.07) 0%, transparent 65%),
          radial-gradient(ellipse 40% 50% at 20% 30%, rgba(30,50,120,0.05) 0%, transparent 60%)
        `,
        pointerEvents: 'none',
      }}
    />
  )
}

// ─── Hero ──────────────────────────────────────────────────────────────────

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<HTMLDivElement>(null)
  const headlineRef = useRef<HTMLHeadingElement>(null)
  const descRef = useRef<HTMLDivElement>(null)
  const buttonsRef = useRef<HTMLDivElement>(null)

  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  const isMobile = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    [],
  )

  // Entrance animation
  useEffect(() => {
    const tl = runHeroEntrance(
      {
        badge: badgeRef.current,
        headline: headlineRef.current,
        description: descRef.current,
        buttons: buttonsRef.current,
      },
      prefersReducedMotion,
    )
    return () => { tl.kill() }
  }, [prefersReducedMotion])

  // Scroll parallax on text layer
  useEffect(() => {
    const section = sectionRef.current
    const text = textRef.current
    if (!section || !text) return
    return setupHeroScroll(section, text, prefersReducedMotion)
  }, [prefersReducedMotion])

  return (
    <section
      ref={sectionRef}
      id="hero"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        overflow: 'hidden',
        background: '#05060A',
        display: 'flex',
        flexDirection: 'column',
      }}
      aria-label="New Stars — Build What's Next"
    >
      {/* 3D Scene layer */}
      <WebGLBoundary fallback={<StaticConstellation />}>
        <HeroScene isMobile={isMobile} reduced={prefersReducedMotion} />
      </WebGLBoundary>

      {/* Radial gradient — keeps left text area readable */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 2,
          pointerEvents: 'none',
          background: `
            radial-gradient(ellipse 50% 100% at 0% 50%, rgba(5,6,10,0.85) 30%, transparent 75%),
            radial-gradient(ellipse 100% 30% at 50% 100%, rgba(5,6,10,0.9) 0%, transparent 70%)
          `,
        }}
      />

      {/* Text content */}
      <div
        ref={textRef}
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 'clamp(6rem, 10vh, 10rem) clamp(1.5rem, 5vw, 6rem) clamp(4rem, 8vh, 7rem)',
          maxWidth: '1400px',
          margin: '0 auto',
          width: '100%',
        }}
      >
        {/* Studio badge */}
        <div
          ref={badgeRef}
          style={{ marginBottom: 'clamp(1.5rem, 3vh, 2.5rem)', opacity: 0 }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.6rem',
              fontWeight: 600,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: 'rgba(160,184,255,0.7)',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                display: 'inline-block',
                width: '20px',
                height: '1px',
                background: 'rgba(160,184,255,0.5)',
              }}
            />
            Software &amp; Product Studio
          </span>
        </div>

        {/* Main headline */}
        <h1
          ref={headlineRef}
          style={{
            margin: 0,
            fontSize: 'clamp(3.2rem, 9.5vw, 9.5rem)',
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: '-0.025em',
            color: '#F5F7FA',
            textTransform: 'uppercase',
            maxWidth: isMobile ? '100%' : '55%',
            opacity: 0,
          }}
        >
          BUILD<br />
          WHAT&apos;S<br />
          NEXT.
        </h1>

        {/* Supporting text */}
        <div
          ref={descRef}
          style={{
            marginTop: 'clamp(1.75rem, 3.5vh, 3rem)',
            maxWidth: '400px',
            opacity: 0,
          }}
        >
          <p
            style={{
              fontSize: 'clamp(0.95rem, 1.5vw, 1.1rem)',
              lineHeight: 1.7,
              color: 'rgba(245,247,250,0.62)',
              margin: 0,
            }}
          >
            We transform ambitious ideas into intelligent, scalable digital products.
          </p>
          <p
            style={{
              marginTop: '0.9rem',
              fontSize: 'clamp(0.8rem, 1.1vw, 0.9rem)',
              lineHeight: 1.75,
              color: 'rgba(245,247,250,0.34)',
            }}
          >
            From early-stage ideas to production-ready platforms, New Stars helps
            startups and businesses design, build and scale meaningful technology.
          </p>
        </div>

        {/* CTA buttons */}
        <div
          ref={buttonsRef}
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginTop: 'clamp(2rem, 4vh, 3.25rem)',
            opacity: 0,
          }}
        >
          <MagneticButton primary aria-label="Start a project with New Stars">
            START A PROJECT →
          </MagneticButton>
          <MagneticButton aria-label="Explore New Stars work">
            EXPLORE OUR WORK
          </MagneticButton>
        </div>
      </div>

      {/* Bottom fade into next section */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '180px',
          background: 'linear-gradient(to bottom, transparent, #05060A)',
          zIndex: 8,
          pointerEvents: 'none',
        }}
      />
    </section>
  )
}
