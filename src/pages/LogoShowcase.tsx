import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Download, RotateCcw } from "lucide-react";
import StarLogoScene, { type LogoBgMode } from "../components/logo/StarLogoScene";
import { Link } from "../router";

const BG_OPTIONS: { id: LogoBgMode; label: string }[] = [
  { id: "obsidian", label: "Obsidian (#09090B)" },
  { id: "transparent", label: "Transparent" },
  { id: "cream", label: "Brand Cream" },
];

export default function LogoShowcase() {
  const [mode, setMode] = useState<LogoBgMode>("obsidian");
  const [replayKey, setReplayKey] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    document.title = "New Stars — 3D Brand Logo";
    window.scrollTo(0, 0);
  }, []);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const link = document.createElement("a");
      link.download = `new-stars-logo-${mode}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      // Canvas export blocked or unavailable
    }
  };

  const bgStyle: React.CSSProperties =
    mode === "obsidian"
      ? {
          background:
            "radial-gradient(ellipse 65% 55% at 50% 42%, #15161B 0%, #09090B 68%, #050507 100%)",
          color: "#F0F2F7",
        }
      : mode === "transparent"
        ? {
            backgroundColor: "#141418",
            backgroundImage:
              "linear-gradient(45deg, #1E1E24 25%, transparent 25%), linear-gradient(-45deg, #1E1E24 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1E1E24 75%), linear-gradient(-45deg, transparent 75%, #1E1E24 75%)",
            backgroundSize: "28px 28px",
            backgroundPosition: "0 0, 0 14px, 14px -14px, -14px 0",
            color: "#F0F2F7",
          }
        : {
            background: "radial-gradient(ellipse 70% 60% at 50% 42%, #FBF7EF 0%, #F0DFC1 100%)",
            color: "#1F3123",
          };

  const isLight = mode === "cream";

  return (
    <main
      style={{
        position: "relative",
        minHeight: "100vh",
        width: "100%",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transition: "background 0.4s ease",
        ...bgStyle,
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
          padding: "1.25rem clamp(1.25rem, 4vw, 3rem)",
        }}
      >
        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.45rem",
            padding: "0.5rem 0.9rem",
            borderRadius: "2px",
            border: `1px solid ${isLight ? "rgba(31,49,35,0.22)" : "rgba(255,255,255,0.16)"}`,
            background: isLight ? "rgba(251,247,239,0.75)" : "rgba(9,9,11,0.55)",
            backdropFilter: "blur(10px)",
            color: isLight ? "#1F3123" : "#F0F2F7",
            fontSize: "0.62rem",
            fontWeight: 700,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
          }}
        >
          <ArrowLeft size={13} />
          <span>Back to Site</span>
        </Link>

        {/* Background Mode Switcher */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.25rem",
            borderRadius: "2px",
            border: `1px solid ${isLight ? "rgba(31,49,35,0.18)" : "rgba(255,255,255,0.14)"}`,
            background: isLight ? "rgba(251,247,239,0.75)" : "rgba(9,9,11,0.55)",
            backdropFilter: "blur(10px)",
          }}
        >
          {BG_OPTIONS.map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                style={{
                  padding: "0.42rem 0.8rem",
                  borderRadius: "2px",
                  fontSize: "0.6rem",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  background: active ? (isLight ? "#1F3123" : "#E6C992") : "transparent",
                  color: active ? (isLight ? "#FBF7EF" : "#09090B") : isLight ? "#445648" : "rgba(240,242,247,0.7)",
                  transition: "all 0.2s ease",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Star Stage */}
      <div style={{ position: "absolute", inset: 0 }}>
        <StarLogoScene
          mode={mode}
          replayKey={replayKey}
          onCanvasReady={(c) => {
            canvasRef.current = c;
          }}
        />
      </div>

      {/* Wordmark Lockup */}
      <div
        key={replayKey}
        style={{
          position: "relative",
          zIndex: 5,
          marginTop: mode === "obsidian" ? "clamp(13rem, 32vh, 18rem)" : "clamp(16rem, 38vh, 21rem)",
          textAlign: "center",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        <div style={{ position: "relative", overflow: "hidden", display: "inline-block" }}>
          <motion.h1
            initial={{ opacity: 0, y: 20, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
            transition={{ delay: 4.1, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={{
              margin: 0,
              fontSize: "clamp(2.2rem, 5.6vw, 4.2rem)",
              fontWeight: 800,
              letterSpacing: "0.26em",
              textIndent: "0.26em",
              lineHeight: 1.05,
              textTransform: "uppercase",
              ...(isLight
                ? { color: "#1F3123" }
                : {
                    background: "linear-gradient(180deg, #FFFFFF 0%, #D8DCE6 58%, #A6AAB5 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }),
            }}
          >
            NEW STARS
          </motion.h1>

          {/* Diagonal Light Sweep */}
          <motion.div
            aria-hidden="true"
            initial={{ x: "-130%" }}
            animate={{ x: "180%" }}
            transition={{ delay: 5.2, duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(108deg, transparent 30%, rgba(255, 244, 214, 0.48) 50%, transparent 70%)",
              mixBlendMode: "screen",
            }}
          />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 4.55, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          style={{
            margin: "0.85rem 0 0",
            fontSize: "clamp(0.68rem, 1.35vw, 0.9rem)",
            fontWeight: 600,
            letterSpacing: "0.48em",
            textIndent: "0.48em",
            textTransform: "uppercase",
            color: isLight ? "#BE6C11" : "#E6C992",
          }}
        >
          TECHNOLOGY GROUP
        </motion.p>
      </div>

      {/* Bottom Controls */}
      <div
        style={{
          position: "fixed",
          bottom: "clamp(1.25rem, 3vw, 2.25rem)",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 20,
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.45rem",
            padding: "0.65rem 1.25rem",
            borderRadius: "2px",
            border: `1px solid ${isLight ? "#1F3123" : "#E6C992"}`,
            background: isLight ? "#1F3123" : "#E6C992",
            color: isLight ? "#FBF7EF" : "#09090B",
            fontSize: "0.64rem",
            fontWeight: 800,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
          }}
        >
          <RotateCcw size={13} />
          <span>Replay 7s Intro</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPng}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.45rem",
            padding: "0.65rem 1.25rem",
            borderRadius: "2px",
            border: `1px solid ${isLight ? "rgba(31,49,35,0.28)" : "rgba(255,255,255,0.22)"}`,
            background: isLight ? "rgba(251,247,239,0.8)" : "rgba(9,9,11,0.6)",
            backdropFilter: "blur(10px)",
            color: isLight ? "#1F3123" : "#F0F2F7",
            fontSize: "0.64rem",
            fontWeight: 700,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
          }}
        >
          <Download size={13} />
          <span>Download {mode === "transparent" ? "Transparent " : ""}PNG</span>
        </button>
      </div>
    </main>
  );
}
