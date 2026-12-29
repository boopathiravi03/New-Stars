import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

export function getLuxuryFloorTexture(
  roomKey: string,
  accent: string
): THREE.CanvasTexture {
  const key = `lux-floor-${roomKey}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const w = 1024;
  const h = 768;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Department-matched base materiality
    if (roomKey === "design" || roomKey === "delivery") {
      // Warm honed travertine / alabaster terrazzo
      ctx.fillStyle = roomKey === "design" ? "#2E2233" : "#142D2B";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) {
        const px = Math.abs(Math.sin(i * 19.7)) * w;
        const py = Math.abs(Math.cos(i * 31.3)) * h;
        ctx.fillStyle =
          i % 4 === 0
            ? "rgba(255,255,255,0.08)"
            : i % 4 === 1
              ? `${accent}26`
              : "rgba(212,175,55,0.12)";
        ctx.beginPath();
        ctx.arc(px, py, 2 + (i % 4), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (roomKey === "strategy" || roomKey === "presentation") {
      // Rich herringbone dark walnut parquet
      ctx.fillStyle = roomKey === "strategy" ? "#1E223B" : "#261B12";
      ctx.fillRect(0, 0, w, h);
      const pw = 52;
      const ph = 28;
      for (let r = -2; r < h / ph + 3; r++) {
        for (let c = -2; c < w / pw + 3; c++) {
          const s = ((r * 5 + c * 11) & 3) * 5;
          ctx.fillStyle =
            roomKey === "strategy"
              ? `rgb(${32 + s},${36 + s},${64 + s})`
              : `rgb(${44 + s},${30 + Math.floor(s * 0.7)},${18 + Math.floor(s * 0.5)})`;
          const x = c * pw;
          const y = r * ph;
          const skew = c % 2 === 0 ? 16 : -16;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + pw, y + skew);
          ctx.lineTo(x + pw, y + skew + ph);
          ctx.lineTo(x, y + ph);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else {
      // Architectural brushed slate / obsidian marble tile grid
      const baseMap: Record<string, string> = {
        discovery: "#132638",
        research: "#112933",
        conference: "#1C1330",
        development: "#11222E",
        testing: "#112822",
      };
      ctx.fillStyle = baseMap[roomKey] || "#161B26";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }

    // Subtle luxury perimeter border + inner brass/accent pinstripe
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.68;
    ctx.lineWidth = 10;
    ctx.strokeRect(32, 32, w - 64, h - 64);
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 3;
    ctx.strokeRect(52, 52, w - 104, h - 104);
    ctx.globalAlpha = 1;

    // Signature radial / geometric room centerpiece inlay
    ctx.save();
    ctx.translate(w / 2, h / 2);
    if (roomKey === "conference" || roomKey === "delivery") {
      ctx.strokeStyle = "rgba(212, 175, 55, 0.55)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 210, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `${accent}99`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 172, 0, Math.PI * 2);
      ctx.stroke();
    } else if (roomKey === "development") {
      ctx.strokeStyle = `${accent}66`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-360, 180);
      ctx.lineTo(360, 180);
      ctx.moveTo(-360, 196);
      ctx.lineTo(360, 196);
      ctx.stroke();
    } else if (roomKey === "testing") {
      // Subtle hexagonal cyber security medallion
      ctx.strokeStyle = `${accent}66`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
        const r = 135;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

export function getDepartmentArtTexture(
  variant:
    | "idea_board"
    | "neural_lab"
    | "blueprint"
    | "moodboard"
    | "dev_banner"
    | "soc_matrix"
    | "launch_crest"
): THREE.CanvasTexture {
  const key = `dept-art-${variant}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const w = 512;
  const h = 320;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (variant === "idea_board") {
      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#0F172A";
      ctx.font = "900 20px Inter, system-ui, sans-serif";
      ctx.fillText("PRODUCT DISCOVERY SPRINT", 24, 34);
      const notes = [
        [30, 62, "#FEF08A", "User Pain"],
        [156, 66, "#BAE6FD", "MVP Hook"],
        [284, 58, "#BBF7D0", "Growth"],
        [402, 72, "#FBCFE8", "Metrics"],
        [64, 178, "#FED7AA", "Persona"],
        [202, 184, "#DDD6FE", "Core Flow"],
        [340, 176, "#A5F3FC", "v1 Scope"],
      ];
      notes.forEach(([x, y, col, label]) => {
        ctx.fillStyle = col as string;
        ctx.fillRect(x as number, y as number, 92, 82);
        ctx.fillStyle = "#1E293B";
        ctx.font = "800 13px Inter, system-ui, sans-serif";
        ctx.fillText(label as string, (x as number) + 10, (y as number) + 34);
      });
      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(124, 102);
      ctx.lineTo(154, 106);
      ctx.moveTo(250, 106);
      ctx.lineTo(282, 98);
      ctx.stroke();
    } else if (variant === "neural_lab") {
      ctx.fillStyle = "#071622";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#22D3EE";
      ctx.lineWidth = 2;
      const layers = [80, 196, 316, 432];
      const ys = [72, 134, 196, 258];
      layers.forEach((lx, li) => {
        if (li < layers.length - 1) {
          ys.forEach((y1) => {
            ys.forEach((y2) => {
              ctx.globalAlpha = 0.25;
              ctx.beginPath();
              ctx.moveTo(lx, y1);
              ctx.lineTo(layers[li + 1], y2);
              ctx.stroke();
            });
          });
        }
        ctx.globalAlpha = 1;
        ys.forEach((y) => {
          ctx.fillStyle = li % 2 === 0 ? "#22D3EE" : "#A855F7";
          ctx.beginPath();
          ctx.arc(lx, y, 10, 0, Math.PI * 2);
          ctx.fill();
        });
      });
      ctx.fillStyle = "#E0F2FE";
      ctx.font = "800 16px Inter, system-ui, sans-serif";
      ctx.fillText("NEURAL RESEARCH PIPELINE", 24, 30);
    } else if (variant === "blueprint") {
      ctx.fillStyle = "#172554";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(191,219,254,0.22)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.strokeStyle = "#93C5FD";
      ctx.lineWidth = 3;
      ctx.strokeRect(44, 68, 120, 74);
      ctx.strokeRect(204, 68, 120, 74);
      ctx.strokeRect(364, 68, 104, 74);
      ctx.strokeRect(128, 190, 256, 74);
      ctx.beginPath();
      ctx.moveTo(164, 105);
      ctx.lineTo(204, 105);
      ctx.moveTo(324, 105);
      ctx.lineTo(364, 105);
      ctx.moveTo(264, 142);
      ctx.lineTo(264, 190);
      ctx.stroke();
      ctx.fillStyle = "#DBEAFE";
      ctx.font = "800 17px Inter, system-ui, sans-serif";
      ctx.fillText("SYSTEM ARCHITECTURE BLUEPRINT", 26, 36);
    } else if (variant === "moodboard") {
      ctx.fillStyle = "#1C1426";
      ctx.fillRect(0, 0, w, h);
      const swatches = ["#E879F9", "#F472B6", "#38BDF8", "#34D399", "#F59E0B", "#D4AF37", "#F8FAFC", "#4C1D95"];
      swatches.forEach((col, i) => {
        const sx = 28 + (i % 4) * 116;
        const sy = 56 + Math.floor(i / 4) * 118;
        ctx.fillStyle = col;
        ctx.fillRect(sx, sy, 98, 96);
      });
      ctx.fillStyle = "#FCE7F3";
      ctx.font = "900 18px Inter, system-ui, sans-serif";
      ctx.fillText("DESIGN SYSTEM · PALETTE & TYPE", 28, 34);
    } else if (variant === "dev_banner") {
      ctx.fillStyle = "#081822";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#06B6D4";
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.fillStyle = "#67E8F9";
      ctx.font = "900 42px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("BUILD · SHIP", w / 2, 134);
      ctx.fillStyle = "#F8FAFC";
      ctx.fillText("SCALE", w / 2, 192);
      ctx.fillStyle = "#94A3B8";
      ctx.font = "700 14px Inter, system-ui, sans-serif";
      ctx.fillText("ZERO DOWNTIME · FULL-STACK ENGINEERING", w / 2, 244);
    } else if (variant === "soc_matrix") {
      ctx.fillStyle = "#061E17";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#34D399";
      ctx.lineWidth = 3;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = "#6EE7B7";
      ctx.font = "900 20px Inter, system-ui, sans-serif";
      ctx.fillText("ZERO-TRUST SECURITY · ALL CLEAR", 34, 52);
      [0.98, 0.94, 1.0, 0.91].forEach((p, i) => {
        ctx.fillStyle = "rgba(52,211,153,0.18)";
        ctx.fillRect(36, 84 + i * 52, 438, 28);
        ctx.fillStyle = "#10B981";
        ctx.fillRect(36, 84 + i * 52, 438 * p, 28);
      });
    } else {
      ctx.fillStyle = "#092120";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 5;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.fillStyle = "#2DD4BF";
      ctx.font = "900 34px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("VERIFIED RELEASE", w / 2, 134);
      ctx.fillStyle = "#F3D37A";
      ctx.font = "800 18px Inter, system-ui, sans-serif";
      ctx.fillText("CI/CD · QA PASSED · LAUNCH READY", w / 2, 188);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}
