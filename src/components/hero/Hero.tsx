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
          "radial-gradient(ellipse 55% 65% at 75% 45%, rgba(59, 102, 255, 0.05) 0%, transparent 65%)",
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
        background: "linear-gradient(180deg, #F7F8FA 0%, #FFFFFF 100%)",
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

      {/* Atmospheric lighting gradient for light theme */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          pointerEvents: "none",
          background: isMobile
            ? "radial-gradient(ellipse 90% 60% at 50% 25%, rgba(247,248,250,0.92) 10%, rgba(247,248,250,0.6) 70%, transparent 100%)"
            : `radial-gradient(ellipse 50% 85% at 0% 50%, rgba(247,248,250,0.95) 25%, rgba(247,248,250,0.5) 65%, transparent 85%),
               radial-gradient(ellipse 70% 60% at 85% 40%, rgba(59,102,255,0.035) 0%, transparent 65%)`,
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
              color: "#5F6470",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                display: "inline-block",
                width: "18px",
                height: "1px",
                background: "#3B66FF",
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
            color: "#111216",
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
              color: "#5F6470",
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
              color: "#8A909B",
              margin: "0.6rem 0 0",
              fontWeight: 400,
            }}
          >
            From early-stage ideas to production-ready platforms, New Stars helps startups and
            businesses design, build and scale meaningful technology.
          </p>
        </div>

        {/* CTAs */}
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

      {/* Subtle bottom fade into What We Build */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "120px",
          background: "linear-gradient(to bottom, transparent, #FFFFFF)",
          zIndex: 8,
          pointerEvents: "none",
        }}
      />
    </section>
  );
}
