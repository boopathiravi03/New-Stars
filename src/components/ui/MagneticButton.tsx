import { useRef, type CSSProperties, type ReactNode } from 'react'

interface MagneticButtonProps {
  children: ReactNode
  primary?: boolean
  onClick?: () => void
  className?: string
  type?: 'button' | 'submit' | 'reset'
  'aria-label'?: string
}

export default function MagneticButton({
  children,
  primary = false,
  onClick,
  type = 'button',
  'aria-label': ariaLabel,
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null)

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = btnRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    btn.style.transform = `translate(${x * 0.14}px, ${y * 0.14}px)`
    btn.style.transition = 'transform 0.1s ease'
  }

  const handleMouseLeave = () => {
    const btn = btnRef.current
    if (!btn) return
    btn.style.transform = 'translate(0, 0)'
    btn.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
  }

  const base: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.875rem 2rem',
    fontSize: '0.65rem',
    fontWeight: 700,
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    fontFamily: 'inherit',
    position: 'relative',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
  }

  const primaryStyle: CSSProperties = {
    ...base,
    background: '#F5F7FA',
    color: '#05060A',
    border: '1px solid transparent',
  }

  const secondaryStyle: CSSProperties = {
    ...base,
    background: 'transparent',
    color: 'rgba(245,247,250,0.6)',
    border: '1px solid rgba(245,247,250,0.14)',
  }

  return (
    <button
      ref={btnRef}
      type={type}
      style={primary ? primaryStyle : secondaryStyle}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      aria-label={ariaLabel}
      onMouseEnter={() => {
        const btn = btnRef.current
        if (!btn) return
        if (primary) {
          btn.style.background = '#DDEAFF'
        } else {
          btn.style.borderColor = 'rgba(245,247,250,0.3)'
          btn.style.color = 'rgba(245,247,250,0.9)'
        }
      }}
    >
      {children}
    </button>
  )
}
