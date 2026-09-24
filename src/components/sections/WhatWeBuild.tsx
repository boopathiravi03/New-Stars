import { useEffect, useRef } from 'react'
import { setupSectionReveal } from '../../animations/scroll'

const CAPABILITIES = [
  {
    number: '01',
    title: 'AI Products',
    description:
      'Intelligent systems that learn, adapt, and automate — built with production-grade infrastructure and real product thinking.',
    tag: 'LLMs · ML Systems · Automation',
  },
  {
    number: '02',
    title: 'Web Applications',
    description:
      'Performant, scalable web products designed for clarity and built for growth. From complex dashboards to consumer apps.',
    tag: 'React · Next.js · Full-Stack',
  },
  {
    number: '03',
    title: 'Mobile Products',
    description:
      'Cross-platform mobile applications that feel native. Thoughtful UX, smooth performance, built for the long run.',
    tag: 'iOS · Android · React Native',
  },
  {
    number: '04',
    title: 'SaaS Platforms',
    description:
      'End-to-end SaaS infrastructure: multi-tenant architecture, billing, onboarding, and growth-ready foundations.',
    tag: 'Platforms · APIs · B2B · B2C',
  },
  {
    number: '05',
    title: 'Digital Automation',
    description:
      'Intelligent workflows that replace manual overhead. Process automation, data pipelines, and integration systems.',
    tag: 'Workflows · Integrations · APIs',
  },
  {
    number: '06',
    title: 'Custom Software',
    description:
      'Bespoke digital tools engineered precisely for your business logic, team workflow, and strategic objectives.',
    tag: 'Bespoke · Enterprise · Tooling',
  },
]

interface CapabilityRowProps {
  number: string
  title: string
  description: string
  tag: string
  index: number
}

function CapabilityRow({ number, title, description, tag, index }: CapabilityRowProps) {
  const rowRef = useRef<HTMLLIElement>(null)

  return (
    <li
      ref={rowRef}
      data-reveal
      style={{
        borderTop: index === 0 ? '1px solid rgba(245,247,250,0.07)' : undefined,
        borderBottom: '1px solid rgba(245,247,250,0.07)',
        padding: 'clamp(1.5rem, 3vh, 2.25rem) 0',
        display: 'grid',
        gridTemplateColumns: '3.5rem 1fr auto',
        gap: '2rem',
        alignItems: 'start',
        cursor: 'default',
        transition: 'background 0.25s ease',
        // Extend to full-bleed for padding area
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget
        el.style.background = 'rgba(245,247,250,0.018)'
        const numEl = el.querySelector('.cap-num') as HTMLElement
        const titleEl = el.querySelector('.cap-title') as HTMLElement
        const lineEl = el.querySelector('.cap-line') as HTMLElement
        if (numEl) numEl.style.color = 'rgba(160,184,255,0.7)'
        if (titleEl) titleEl.style.color = '#F5F7FA'
        if (lineEl) lineEl.style.width = '100%'
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget
        el.style.background = 'transparent'
        const numEl = el.querySelector('.cap-num') as HTMLElement
        const titleEl = el.querySelector('.cap-title') as HTMLElement
        const lineEl = el.querySelector('.cap-line') as HTMLElement
        if (numEl) numEl.style.color = 'rgba(245,247,250,0.18)'
        if (titleEl) titleEl.style.color = 'rgba(245,247,250,0.85)'
        if (lineEl) lineEl.style.width = '0%'
      }}
    >
      {/* Number */}
      <span
        className="cap-num"
        aria-hidden="true"
        style={{
          fontSize: '0.65rem',
          fontWeight: 600,
          letterSpacing: '0.1em',
          color: 'rgba(245,247,250,0.18)',
          paddingTop: '0.35rem',
          transition: 'color 0.25s ease',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {number}
      </span>

      {/* Content */}
      <div>
        {/* Expanding line */}
        <div
          style={{
            height: '1px',
            background: 'rgba(160,184,255,0.4)',
            marginBottom: '0.85rem',
            overflow: 'hidden',
          }}
        >
          <div
            className="cap-line"
            style={{
              width: '0%',
              height: '100%',
              background: 'rgba(160,184,255,0.6)',
              transition: 'width 0.4s cubic-bezier(0.16,1,0.3,1)',
            }}
          />
        </div>

        <h3
          className="cap-title"
          style={{
            fontSize: 'clamp(1.1rem, 2.5vw, 1.6rem)',
            fontWeight: 700,
            letterSpacing: '-0.01em',
            color: 'rgba(245,247,250,0.85)',
            margin: '0 0 0.625rem',
            transition: 'color 0.25s ease',
          }}
        >
          {title}
        </h3>

        <p
          style={{
            fontSize: 'clamp(0.8rem, 1.2vw, 0.9rem)',
            lineHeight: 1.7,
            color: 'rgba(245,247,250,0.38)',
            margin: 0,
            maxWidth: '460px',
          }}
        >
          {description}
        </p>
      </div>

      {/* Tag */}
      <span
        style={{
          fontSize: '0.6rem',
          fontWeight: 500,
          letterSpacing: '0.1em',
          color: 'rgba(245,247,250,0.2)',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
          paddingTop: '0.35rem',
          display: 'none',
        }}
        className="cap-tag"
      >
        {tag}
      </span>

      <style>{`
        @media (min-width: 900px) {
          .cap-tag { display: block !important; }
        }
      `}</style>
    </li>
  )
}

export default function WhatWeBuild() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return setupSectionReveal(prefersReducedMotion)
  }, [])

  return (
    <section
      ref={sectionRef}
      id="services"
      style={{
        background: '#05060A',
        padding: 'clamp(6rem, 12vh, 11rem) clamp(1.5rem, 5vw, 6rem)',
      }}
      aria-label="What we build"
    >
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Section header */}
        <div
          data-reveal
          style={{ marginBottom: 'clamp(3.5rem, 7vh, 6rem)' }}
        >
          <p
            style={{
              fontSize: '0.6rem',
              fontWeight: 600,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: 'rgba(160,184,255,0.6)',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                width: '20px',
                height: '1px',
                background: 'rgba(160,184,255,0.45)',
              }}
            />
            Capabilities
          </p>

          <h2
            style={{
              fontSize: 'clamp(2.5rem, 6vw, 5.5rem)',
              fontWeight: 900,
              letterSpacing: '-0.025em',
              lineHeight: 0.92,
              color: '#F5F7FA',
              textTransform: 'uppercase',
              margin: 0,
            }}
          >
            What We
            <br />
            Build.
          </h2>

          <p
            style={{
              marginTop: 'clamp(1.25rem, 2.5vh, 2rem)',
              fontSize: 'clamp(0.9rem, 1.4vw, 1.05rem)',
              lineHeight: 1.7,
              color: 'rgba(245,247,250,0.42)',
              maxWidth: '480px',
            }}
          >
            Digital products designed to move ambitious ideas forward.
          </p>
        </div>

        {/* Capability list */}
        <ul
          role="list"
          style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
          }}
        >
          {CAPABILITIES.map((cap, i) => (
            <CapabilityRow key={cap.number} {...cap} index={i} />
          ))}
        </ul>
      </div>
    </section>
  )
}
