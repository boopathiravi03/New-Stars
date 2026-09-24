import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import HeroScene from "./HeroScene";
import MagneticButton from "../ui/MagneticButton";
import { runHeroEntrance } from "../../animations/hero";
import { setupHeroScroll } from "../../animations/scroll";

class WebGLBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function StaticFallback() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(ellipse 55% 65% at 75% 45%, rgba(60,90,200,0.08) 0%, transparent 65%)",
        pointerEvents: "none",
      }}
    />
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  useEffect(() => {
    const tl = runHeroEntrance(
      {
        badge: badgeRef.current,
        headline: headlineRef.current,
        description: descRef.current,
        buttons: buttonsRef.current,
      },
      prefersReducedMotion
    );
    return () => {
      tl.kill();
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!sectionRef.current || !textRef.current) return;
    return setupHeroScroll(sectionRef.current, textRef.current, prefersReducedMotion);
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      style={{
        position: "relative",
        width: "100%",
        minHeight: "100vh",
        overflow: "hidden",
        background: "#05060A",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
      aria-label="New Stars hero"
    >
      {/* 3D WebGL Scene */}
      <WebGLBoundary fallback={<StaticFallback />}>
        <HeroScene isMobile={isMobile} reduced={prefersReducedMotion} />
      </WebGLBoundary>

      {/* Atmospheric lighting gradient: protects left-side typography contrast while leaving right 3D bright */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          pointerEvents: "none",
          background: isMobile
            ? "radial-gradient(ellipse 90% 60% at 50% 25%, rgba(5,6,10,0.88) 10%, rgba(5,6,10,0.5) 70%, transparent 100%)"
            : `radial-gradient(ellipse 52% 90% at 0% 50%, rgba(5,6,10,0.92) 20%, rgba(5,6,10,0.45) 60%, transparent 85%),
               radial-gradient(ellipse 100% 25% at 50% 100%, rgba(5,6,10,0.95) 0%, transparent 75%)`,
        }}
      />

      {/* Left 45% Editorial Content Layer */}
      <div
        ref={textRef}
        style={{
          position: "relative",
          zIndex: 10,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "clamp(5rem, 8.5vh, 6.8rem) clamp(1.5rem, 5vw, 5.5rem) clamp(2rem, 5vh, 3.5rem)",
          maxWidth: "1400px",
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* Studio Badge */}
        <div
          ref={badgeRef}
          style={{
            marginBottom: "clamp(0.75rem, 1.8vh, 1.4rem)",
            opacity: 0,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.58rem",
              fontWeight: 600,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "rgba(160, 184, 255, 0.72)",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                display: "inline-block",
                width: "18px",
                height: "1px",
                background: "rgba(160, 184, 255, 0.5)",
              }}
            />
            Software &amp; Product Studio
          </span>
        </div>

        {/* Hero Editorial Headline */}
        <h1
          ref={headlineRef}
          style={{
            margin: 0,
            fontSize: isMobile
              ? "clamp(2.75rem, 15vw, 4.25rem)"
              : "clamp(3.4rem, 7.8vw, 7.2rem)",
            fontWeight: 900,
            lineHeight: 0.93,
            letterSpacing: "-0.035em",
            color: "#F5F7FA",
            textTransform: "uppercase",
            maxWidth: isMobile ? "100%" : "48%",
            opacity: 0,
            wordBreak: "break-word",
          }}
        >
          BUILD<br />
          WHAT&apos;S<br />
          NEXT.
        </h1>

        {/* Supporting Message */}
        <div
          ref={descRef}
          style={{
            marginTop: "clamp(1rem, 2.2vh, 1.85rem)",
            maxWidth: isMobile ? "100%" : "430px",
            opacity: 0,
          }}
        >
          <p
            style={{
              fontSize: "clamp(0.88rem, 1.2vw, 1.02rem)",
              lineHeight: 1.62,
              color: "rgba(245, 247, 250, 0.68)",
              margin: 0,
              fontWeight: 400,
            }}
          >
            We transform ambitious ideas into intelligent, scalable digital products.
          </p>
          <p
            style={{
              marginTop: "0.6rem",
              fontSize: "clamp(0.78rem, 0.95vw, 0.86rem)",
              lineHeight: 1.65,
              color: "rgba(245, 247, 250, 0.36)",
              margin: "0.6rem 0 0",
              fontWeight: 400,
            }}
          >
            From early-stage ideas to production-ready platforms, New Stars helps startups and
            businesses design, build and scale meaningful technology.
          </p>
        </div>

        {/* CTAs — Completely visible in first fold */}
        <div
          ref={buttonsRef}
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.85rem",
            marginTop: "clamp(1.4rem, 3.2vh, 2.3rem)",
            opacity: 0,
          }}
        >
          <MagneticButton
            primary
            aria-label="Start a project with New Stars"
            icon={<ArrowRight size={13} strokeWidth={2.4} />}
            onClick={() => {
              document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            START A PROJECT
          </MagneticButton>
          <MagneticButton
            aria-label="Explore New Stars work"
            onClick={() => {
              document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            EXPLORE OUR WORK
          </MagneticButton>
        </div>
      </div>

      {/* Cinematic bottom fade into What We Build */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "140px",
          background: "linear-gradient(to bottom, transparent, #05060A)",
          zIndex: 8,
          pointerEvents: "none",
        }}
      />
    </section>
  );
}
