import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function setupHeroScroll(
  heroSection: HTMLElement,
  textLayer: HTMLElement,
  prefersReducedMotion: boolean
): () => void {
  if (prefersReducedMotion) return () => {};

  const ctx = gsap.context(() => {
    // Cinematic scroll transition: headline drifts up, description softens
    gsap.to(textLayer, {
      y: -65,
      opacity: 0.15,
      ease: "power1.inOut",
      scrollTrigger: {
        trigger: heroSection,
        start: "top top",
        end: "+=680",
        scrub: 1.2,
      },
    });
  });

  return () => ctx.revert();
}

export function setupSectionReveal(prefersReducedMotion: boolean): () => void {
  if (prefersReducedMotion) return () => {};

  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el, i) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          delay: i * 0.035,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none none",
          },
        }
      );
    });
  });

  return () => ctx.revert();
}
