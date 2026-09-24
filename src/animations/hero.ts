import gsap from 'gsap'

export interface HeroAnimationTargets {
  badge: Element | null
  headline: Element | null
  description: Element | null
  buttons: Element | null
}

export function runHeroEntrance(
  targets: HeroAnimationTargets,
  prefersReducedMotion: boolean,
): gsap.core.Timeline {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

  if (prefersReducedMotion) {
    // Just make everything visible immediately
    Object.values(targets).forEach((el) => {
      if (el) gsap.set(el, { opacity: 1, y: 0 })
    })
    return tl
  }

  // Set initial hidden state
  if (targets.badge) gsap.set(targets.badge, { opacity: 0, y: 12 })
  if (targets.headline) gsap.set(targets.headline, { opacity: 0, y: 48 })
  if (targets.description) gsap.set(targets.description, { opacity: 0, y: 28 })
  if (targets.buttons) gsap.set(targets.buttons, { opacity: 0, y: 20 })

  // Sequence — 3D scene has already started fading in by these delays
  tl.to(targets.badge, { opacity: 1, y: 0, duration: 0.7 }, 1.8)
    .to(targets.headline, { opacity: 1, y: 0, duration: 1.1, ease: 'power4.out' }, 2.1)
    .to(targets.description, { opacity: 1, y: 0, duration: 0.9 }, 2.8)
    .to(targets.buttons, { opacity: 1, y: 0, duration: 0.8 }, 3.1)

  return tl
}
