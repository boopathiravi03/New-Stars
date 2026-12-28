import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";

interface RevealBlockProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  style?: CSSProperties;
  mode?: "clip" | "fade";
}

/**
 * Lightweight GPU-composited reveal inspired by modern editorial sites.
 * Uses clip-path curtain reveals (mode="clip") or crisp vertical fade (mode="fade")
 * with zero WebGL overhead.
 */
export default function RevealBlock({
  children,
  delay = 0,
  duration = 0.65,
  className,
  style,
  mode = "clip",
}: RevealBlockProps) {
  if (mode === "fade") {
    return (
      <motion.div
        className={className}
        style={style}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      style={{ willChange: "clip-path, transform, opacity", ...style }}
      initial={{ clipPath: "inset(0 0 100% 0)", opacity: 0.25, y: 14 }}
      whileInView={{ clipPath: "inset(0 0 0% 0)", opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
