import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function setupHeroScroll(
  heroSection: HTMLElement,
  textLayer: HTMLElement,
  prefersReducedMotion: boolean,
): () => void {
  if (prefersReducedMotion) return () => {}

  const ctx = gsap.context(() => {
    // Text drifts upward and fades as user scrolls
    gsap.to(textLayer, {
      y: -70,
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: '+=640',
        scrub: 1.2,
      },
    })
  })

  return () => ctx.revert()
}

export function setupSectionReveal(prefersReducedMotion: boolean): () => void {
  if (prefersReducedMotion) return () => {}

  const ctx = gsap.context(() => {
    // Reveal elements with [data-reveal] attribute
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el, i) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay: i * 0.04,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        },
      )
    })
  })

  return () => ctx.revert()
}
