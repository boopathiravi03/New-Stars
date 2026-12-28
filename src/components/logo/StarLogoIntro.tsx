import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import StarLogoScene from "./StarLogoScene";

const INTRO_SESSION_KEY = "newstars_intro_played_v1";

/**
 * Full-screen cinematic dark obsidian (#09090B) brand intro.
 * Plays automatically once per browser session (~7 seconds) with a Skip button
 * and seamless fade transition into the main website.
 */
export default function StarLogoIntro() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    if (window.location.pathname === "/logo" || window.location.pathname === "/game") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return !sessionStorage.getItem(INTRO_SESSION_KEY);
  });

  useEffect(() => {
    if (!visible) return;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      setVisible(false);
    }, 7100);

    return () => {
      document.body.style.overflow = "";
      window.clearTimeout(timer);
    };
  }, [visible]);

  const handleSkip = () => {
    sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="New Stars brand intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background:
              "radial-gradient(ellipse 65% 55% at 50% 42%, #15161B 0%, #09090B 68%, #050507 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {/* Full-stage 3D Star Canvas */}
          <div style={{ position: "absolute", inset: 0 }}>
            <StarLogoScene mode="obsidian" />
          </div>

          {/* Centered Typography Lockup below the 3D star */}
          <div
            style={{
              position: "relative",
              zIndex: 5,
              marginTop: "clamp(13rem, 32vh, 18rem)",
              textAlign: "center",
              pointerEvents: "none",
              userSelect: "none",
            }}
          >
            {/* Primary Company Wordmark: THE BG */}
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
                  background: "linear-gradient(180deg, #FFFFFF 0%, #D8DCE6 58%, #A6AAB5 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                NEW STARS
              </motion.h1>

              {/* Diagonal Light Sweep across wordmark */}
              <motion.div
                aria-hidden="true"
                initial={{ x: "-130%" }}
                animate={{ x: "180%" }}
                transition={{ delay: 5.2, duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(108deg, transparent 30%, rgba(255, 244, 214, 0.45) 50%, transparent 70%)",
                  mixBlendMode: "screen",
                }}
              />
            </div>

            {/* Secondary Label: BOOPATHI GROUP */}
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
                color: "#E6C992",
              }}
            >
              TECHNOLOGY GROUP
            </motion.p>
          </div>

          {/* Skip Intro Button */}
          <button
            type="button"
            onClick={handleSkip}
            style={{
              position: "fixed",
              right: "clamp(1.25rem, 3vw, 2.5rem)",
              bottom: "clamp(1.25rem, 3vw, 2.5rem)",
              zIndex: 10,
              padding: "0.55rem 1.15rem",
              fontSize: "0.6rem",
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(240, 242, 247, 0.72)",
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              borderRadius: "2px",
              backdropFilter: "blur(8px)",
              transition: "all 0.2s ease",
            }}
          >
            Skip Intro →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
