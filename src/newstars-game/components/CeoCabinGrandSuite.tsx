import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function makeChevronAndMedallionTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 768;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // 1) Rich warm smoked-walnut architectural chevron parquet border
    ctx.fillStyle = "#2E1E16";
    ctx.fillRect(0, 0, w, h);
    const plankW = 48;
    const plankH = 26;
    for (let row = -2; row < h / plankH + 4; row++) {
      for (let col = -2; col < w / plankW + 4; col++) {
        const flip = col % 2 === 0;
        const shade = ((row * 7 + col * 13) & 3) * 6;
        ctx.fillStyle = `rgb(${54 + shade}, ${35 + Math.floor(shade * 0.7)}, ${26 + Math.floor(shade * 0.5)})`;
        ctx.beginPath();
        const x = col * plankW;
        const y = row * plankH;
        const skew = flip ? 18 : -18;
        ctx.moveTo(x, y);
        ctx.lineTo(x + plankW, y + skew);
        ctx.lineTo(x + plankW, y + skew + plankH);
        ctx.lineTo(x, y + plankH);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(15, 10, 7, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // 2) Inset book-matched Nero Marquina obsidian marble & violet-velvet centerpiece carpet
    const padX = 76;
    const padY = 64;
    const cw = w - padX * 2;
    const ch = h - padY * 2;
    const bg = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 520);
    bg.addColorStop(0, "#2B1947");
    bg.addColorStop(0.65, "#19112B");
    bg.addColorStop(1, "#0E0A1A");
    ctx.fillStyle = bg;
    ctx.fillRect(padX, padY, cw, ch);

    // Book-matched champagne gold & cool quartz veins mirrored across center axis
    ctx.save();
    ctx.beginPath();
    ctx.rect(padX, padY, cw, ch);
    ctx.clip();
    ctx.strokeStyle = "rgba(234, 179, 8, 0.16)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const sy = padY + i * 74 - 30;
      ctx.beginPath();
      ctx.moveTo(w / 2, sy);
      ctx.bezierCurveTo(w / 2 - 140, sy + 55, w / 2 - 280, sy - 40, padX, sy + 80);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w / 2, sy);
      ctx.bezierCurveTo(w / 2 + 140, sy + 55, w / 2 + 280, sy - 40, w - padX, sy + 80);
      ctx.stroke();
    }
    ctx.restore();

    // Brushed champagne-brass double inlay trim
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 9;
    ctx.strokeRect(padX, padY, cw, ch);
    ctx.strokeStyle = "rgba(243, 211, 122, 0.5)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(padX + 18, padY + 18, cw - 36, ch - 36);

    // Center geometric 8-point NEWSTARS compass medallion
    ctx.save();
    ctx.translate(w / 2, h * 0.56);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.62)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 122, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(192, 132, 252, 0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "rgba(212, 175, 55, 0.34)";
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 84 : 32;
      if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#F3D37A";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "rgba(254, 243, 199, 0.72)";
    ctx.font = "900 22px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("NEWSTARS", 0, 0);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWaterfallTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Translucent dark-slate rippled water sheet
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#0F1E2E");
    g.addColorStop(0.5, "#16354A");
    g.addColorStop(1, "#0F1E2E");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 42; i++) {
      const x = (i * 19 + 7) % w;
      const len = 60 + ((i * 37) % 140);
      const y = (i * 53) % h;
      const alpha = 0.14 + (i % 4) * 0.08;
      const sg = ctx.createLinearGradient(x, y, x, y + len);
      sg.addColorStop(0, "rgba(186,230,253,0)");
      sg.addColorStop(0.5, `rgba(186,230,253,${alpha})`);
      sg.addColorStop(1, "rgba(186,230,253,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(x, y, 4 + (i % 3) * 2, len);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeMossLivingWallTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0F291A";
    ctx.fillRect(0, 0, w, h);

    // Organic layered preserved-moss cushions in 5 natural botanical greens
    const palette = ["#14532D", "#166534", "#15803D", "#22A04A", "#3F7D20", "#0E3B22"];
    for (let i = 0; i < 260; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const px = Math.abs(x) * w;
      const py = Math.abs(y) * h;
      const r = 16 + (i % 5) * 9;
      ctx.fillStyle = palette[i % palette.length];
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate warm highlight speckles
    for (let i = 0; i < 120; i++) {
      const px = Math.abs(Math.sin(i * 41.7) * w);
      const py = Math.abs(Math.cos(i * 23.3) * h);
      ctx.fillStyle = "rgba(134, 239, 172, 0.22)";
      ctx.beginPath();
      ctx.arc(px, py, 5 + (i % 4) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeExecutiveArtTexture(variant: "crest" | "constellation"): THREE.CanvasTexture {
  const w = 384;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#120B24");
    g.addColorStop(0.55, "#231442");
    g.addColorStop(1, "#0B192E");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (variant === "crest") {
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 - 18, 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#F3D37A";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? 34 : 11;
        if (i === 0) ctx.moveTo(w / 2 + Math.cos(a) * r, h / 2 - 18 + Math.sin(a) * r);
        else ctx.lineTo(w / 2 + Math.cos(a) * r, h / 2 - 18 + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FEF3C7";
      ctx.textAlign = "center";
      ctx.font = "900 22px Inter, system-ui, sans-serif";
      ctx.fillText("NEWSTARS HQ", w / 2, h - 54);
      ctx.fillStyle = "#A78BFA";
      ctx.font = "700 11px Inter, system-ui, sans-serif";
      ctx.fillText("FOUNDER & CEO SUITE · EST. 2026", w / 2, h - 32);
    } else {
      const pts: [number, number][] = [
        [62, 185], [118, 128], [186, 150], [238, 72], [312, 96], [278, 188],
      ];
      ctx.strokeStyle = "rgba(34, 211, 238, 0.55)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      pts.forEach(([x, y], i) => {
        ctx.fillStyle = i % 2 === 0 ? "#F3D37A" : "#67E8F9";
        ctx.beginPath();
        ctx.arc(x, y, i === 3 ? 8 : 5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = "rgba(212, 175, 55, 0.4)";
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, w - 36, h - 36);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWelcomeMatTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 160;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#140E21";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = "rgba(243, 211, 122, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = "#FEF3C7";
    ctx.font = "900 28px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("WELCOME · NEWSTARS HQ", w / 2, h / 2 - 12);
    ctx.fillStyle = "#A78BFA";
    ctx.font = "700 14px Inter, system-ui, sans-serif";
    ctx.fillText("FOUNDER & EXECUTIVE SUITE", w / 2, h / 2 + 22);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSuiteTickerTexture(): THREE.CanvasTexture {
  const w = 768;
  const h = 72;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#090B14";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 3;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = "#34D399";
    ctx.beginPath();
    ctx.arc(34, h / 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 20px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LIVE HQ  ·  13 AI SPECIALISTS ONLINE  ·  SHIPPING V1  ·  CEO SUITE", w / 2 + 12, h / 2 + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Ultra-luxury 2026 tech-founder Reception & CEO Suite:
 * - Smoked-walnut chevron parquet perimeter floor + inlaid Nero Marquina marble & gold medallion
 * - Centerpiece fluted marble holographic AI-core pedestal between Siva & Sarika's desks
 * - Left back wall: Biophilic preserved-moss & sculpted-fern living wall with brass cove frame
 * - Right back wall: Animated cascading indoor glass waterfall feature with glowing pebble basin
 * - East wall: Asymmetric blackened-steel & walnut sculptural library bookshelf (books, trophy, globe, LEDs)
 * - West north wall: Illuminated hospitality & wellness credenza (crystal carafe, glasses, tea tins, bonsai, milestone plaque)
 * - West south wall: Backlit travertine & brass espresso bar backdrop + floating coffee canister shelf
 * - Live HQ digital ticker bar, welcome entrance mat, golden drifting ambient dust motes
 * - Acoustic champagne-brass mullions on side glass + VIP brass/crystal entrance portal pillars
 * - Designer marble-base floor lamps, warm sconces & executive framed wall art
 */
export default function CeoCabinGrandSuite({ hw, hd }: { hw: number; hd: number }) {
  const globeRef = useRef<THREE.Mesh>(null);
  const holoCoreRef = useRef<THREE.Group>(null);
  const motesRef = useRef<THREE.Group>(null);
  const waterMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rippleRef = useRef<THREE.Mesh>(null);

  const floorTex = useMemo(() => makeChevronAndMedallionTexture(), []);
  const waterTex = useMemo(() => makeWaterfallTexture(), []);
  const mossTex = useMemo(() => makeMossLivingWallTexture(), []);
  const crestArt = useMemo(() => makeExecutiveArtTexture("crest"), []);
  const constArt = useMemo(() => makeExecutiveArtTexture("constellation"), []);
  const welcomeMatTex = useMemo(() => makeWelcomeMatTexture(), []);
  const tickerTex = useMemo(() => makeSuiteTickerTexture(), []);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      waterTex.dispose();
      mossTex.dispose();
      crestArt.dispose();
      constArt.dispose();
      welcomeMatTex.dispose();
      tickerTex.dispose();
    };
  }, [floorTex, waterTex, mossTex, crestArt, constArt, welcomeMatTex, tickerTex]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    if (globeRef.current) {
      globeRef.current.rotation.y = t * 0.45;
    }
    if (holoCoreRef.current) {
      holoCoreRef.current.rotation.y = t * 0.85;
      holoCoreRef.current.position.y = 1.0 + Math.sin(t * 2.2) * 0.04;
    }
    if (motesRef.current) {
      motesRef.current.children.forEach((child, i) => {
        const drift = (t * 0.14 + i * 0.23) % 1;
        child.position.y = 0.65 + drift * 2.1;
        child.position.x = Math.sin(i * 2.3 + t * 0.45) * 4.2;
        child.position.z = Math.cos(i * 1.7 + t * 0.38) * 3.1;
      });
    }
    if (waterTex) {
      // Smooth continuous downward cascade along the slate waterfall glass
      waterTex.offset.y -= dt * 0.42;
      waterTex.offset.x = Math.sin(t * 0.8) * 0.03;
    }
    if (rippleRef.current) {
      const s = 1 + Math.sin(t * 3.2) * 0.08;
      rippleRef.current.scale.set(s, s, 1);
    }
    if (waterMatRef.current) {
      waterMatRef.current.emissiveIntensity = 0.28 + Math.sin(t * 2.5) * 0.08;
    }
  });

  const brass = "#D4AF37";
  const brassHi = "#F3D37A";
  const walnut = "#3A2519";
  const obsidian = "#111827";

  return (
    <group>
      {/* 1) Smoked-Walnut Chevron Parquet + Inlaid Book-Matched Marble & Gold Medallion Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]}>
        <planeGeometry args={[hw * 2 - 0.3, hd * 2 - 0.3]} />
        <meshStandardMaterial map={floorTex} roughness={0.56} metalness={0.2} />
      </mesh>

      {/* Twin subtle gold LED walkway runner strips leading from VIP entrance */}
      {[-1.55, 1.55].map((rx, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[rx, 0.022, 1.95]}>
          <planeGeometry args={[0.045, 3.6]} />
          <meshBasicMaterial color={brassHi} transparent opacity={0.58} />
        </mesh>
      ))}

      {/* Plush lounge zone rug anchoring sofa & coffee table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-hw + 1.95, 0.022, 2.35]}>
        <planeGeometry args={[2.55, 2.45]} />
        <meshStandardMaterial color="#3B2A52" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-hw + 1.95, 0.024, 2.35]}>
        <ringGeometry args={[1.0, 1.04, 32]} />
        <meshBasicMaterial color={brass} transparent opacity={0.48} />
      </mesh>

      {/* 2) LEFT BACK WALL: Biophilic Preserved-Moss & 3D Fern Living Wall */}
      <group position={[-3.38, 0, -hd + 0.16]}>
        {/* Brushed-brass architectural shadow frame */}
        <mesh position={[0, 1.38, 0.0]}>
          <boxGeometry args={[2.46, 2.12, 0.06]} />
          <meshStandardMaterial color={brass} roughness={0.26} metalness={0.88} />
        </mesh>
        {/* Warm recessed cove glow rails */}
        <mesh position={[0, 2.45, 0.025]}>
          <boxGeometry args={[2.42, 0.032, 0.025]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>
        {/* Organic preserved-moss bed CanvasTexture */}
        <mesh position={[0, 1.38, 0.034]}>
          <planeGeometry args={[2.32, 1.98]} />
          <meshStandardMaterial map={mossTex} roughness={0.92} />
        </mesh>
        {/* Sculpted 3D moss cushions & fern tufts protruding from wall */}
        {[
          [-0.82, 1.88, 0.18, "#166534"],
          [-0.36, 1.48, 0.22, "#15803D"],
          [0.24, 1.96, 0.16, "#22C55E"],
          [0.72, 1.32, 0.2, "#16A34A"],
          [-0.65, 0.92, 0.19, "#14532D"],
          [0.08, 0.88, 0.17, "#166534"],
          [0.82, 1.82, 0.15, "#15803D"],
          [-0.08, 1.72, 0.14, "#4ADE80"],
        ].map(([mx, my, mr, col], i) => (
          <mesh key={i} position={[mx as number, my as number, 0.05]} scale={[1.25, 1.0, 0.45]}>
            <dodecahedronGeometry args={[mr as number, 0]} />
            <meshStandardMaterial color={col as string} roughness={0.86} />
          </mesh>
        ))}
        {/* Sleek walnut base planter curb */}
        <mesh position={[0, 0.26, 0.08]}>
          <boxGeometry args={[2.48, 0.16, 0.18]} />
          <meshStandardMaterial color={walnut} roughness={0.48} />
        </mesh>
      </group>

      {/* 3) RIGHT BACK WALL: Animated Indoor Slate & Glass Waterfall Feature */}
      <group position={[3.38, 0, -hd + 0.16]}>
        {/* Brass & blackened-steel vertical frame */}
        <mesh position={[0, 1.38, 0]}>
          <boxGeometry args={[2.46, 2.12, 0.06]} />
          <meshStandardMaterial color={obsidian} roughness={0.34} metalness={0.78} />
        </mesh>
        <mesh position={[-1.22, 1.38, 0.02]}>
          <boxGeometry args={[0.045, 2.12, 0.07]} />
          <meshStandardMaterial color={brass} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[1.22, 1.38, 0.02]}>
          <boxGeometry args={[0.045, 2.12, 0.07]} />
          <meshStandardMaterial color={brass} roughness={0.24} metalness={0.9} />
        </mesh>
        {/* Top brass waterfall spillway lip + cyan down-wash glow */}
        <mesh position={[0, 2.4, 0.06]}>
          <boxGeometry args={[2.4, 0.07, 0.12]} />
          <meshStandardMaterial color={brass} roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh position={[0, 2.34, 0.09]}>
          <boxGeometry args={[2.24, 0.025, 0.02]} />
          <meshBasicMaterial color="#67E8F9" />
        </mesh>
        {/* Live animated cascading water glass sheet */}
        <mesh position={[0, 1.36, 0.055]}>
          <planeGeometry args={[2.28, 1.98]} />
          <meshStandardMaterial
            ref={waterMatRef}
            map={waterTex}
            emissive="#22D3EE"
            emissiveIntensity={0.28}
            roughness={0.1}
            metalness={0.45}
          />
        </mesh>
        {/* Honed stone illuminated pebble catch-basin at floor */}
        <mesh position={[0, 0.18, 0.18]}>
          <boxGeometry args={[2.42, 0.34, 0.32]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} metalness={0.3} />
        </mesh>
        {/* Shallow glowing cyan basin water surface with pulsing ripple */}
        <mesh ref={rippleRef} position={[0, 0.355, 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.22, 0.22]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.55} />
        </mesh>
        {/* River pebbles along the catch basin */}
        {[-0.85, -0.5, -0.15, 0.2, 0.55, 0.88].map((px, i) => (
          <mesh key={i} position={[px, 0.36, 0.18 + (i % 2) * 0.04]} scale={[1.3, 0.65, 1.0]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#475569" : "#94A3B8"} roughness={0.35} />
          </mesh>
        ))}
        <pointLight position={[0, 1.1, 0.45]} intensity={2.6} color="#67E8F9" distance={4.2} />
      </group>

      {/* 4) Twin Executive Brass & Smoked-Glass Wall Sconces flanking OLED display */}
      {[-2.04, 2.04].map((sx, i) => (
        <group key={i} position={[sx, 1.62, -hd + 0.22]}>
          <mesh>
            <boxGeometry args={[0.09, 0.34, 0.08]} />
            <meshStandardMaterial color={brass} roughness={0.24} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.22, 0.03]}>
            <cylinderGeometry args={[0.042, 0.032, 0.14, 14]} />
            <meshStandardMaterial color="#FEF3C7" emissive="#FBBF24" emissiveIntensity={1.2} />
          </mesh>
          <mesh position={[0, -0.22, 0.03]}>
            <cylinderGeometry args={[0.032, 0.042, 0.14, 14]} />
            <meshStandardMaterial color="#FEF3C7" emissive="#FBBF24" emissiveIntensity={1.2} />
          </mesh>
        </group>
      ))}

      {/* Crown accent strip across back wall */}
      <mesh position={[0, 2.74, -hd + 0.18]}>
        <boxGeometry args={[10.6, 0.035, 0.035]} />
        <meshBasicMaterial color={brassHi} />
      </mesh>

      {/* 5) Champagne-Brass Acoustic Mullions framing the side glass walls */}
      {[-1, 1].map((side) =>
        [-2.8, 2.8].map((mz, i) => (
          <mesh key={`${side}-${i}`} position={[side * (hw - 0.06), 1.98, mz]}>
            <boxGeometry args={[0.05, 1.0, 0.05]} />
            <meshStandardMaterial color={brass} roughness={0.28} metalness={0.88} />
          </mesh>
        ))
      )}

      {/* 6) VIP Brass & Glowing Crystal Entrance Portal Pillars */}
      {[-2.02, 2.02].map((px, i) => (
        <group key={i} position={[px, 0, hd]}>
          <mesh position={[0, 0.56, 0]}>
            <boxGeometry args={[0.26, 1.12, 0.26]} />
            <meshStandardMaterial color="#1E1B2E" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0, 1.14, 0]}>
            <boxGeometry args={[0.32, 0.06, 0.32]} />
            <meshStandardMaterial color={brass} roughness={0.24} metalness={0.9} />
          </mesh>
          <mesh position={[0, 1.3, 0]}>
            <sphereGeometry args={[0.11, 16, 14]} />
            <meshStandardMaterial
              color="#FEF3C7"
              emissive="#FBBF24"
              emissiveIntensity={1.1}
              roughness={0.12}
            />
          </mesh>
        </group>
      ))}

      {/* 7) WEST WALL: Honed Travertine Espresso Bar Backdrop + Floating Walnut Shelf */}
      <group position={[-hw + 0.14, 0, 0.65]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 1.38, 0]}>
          <boxGeometry args={[1.18, 1.16, 0.04]} />
          <meshStandardMaterial color="#D6CFC2" roughness={0.62} />
        </mesh>
        {/* Warm recessed LED shelf strip */}
        <mesh position={[0, 1.56, 0.12]}>
          <boxGeometry args={[1.08, 0.045, 0.2]} />
          <meshStandardMaterial color={walnut} roughness={0.46} />
        </mesh>
        <mesh position={[0, 1.52, 0.18]}>
          <boxGeometry args={[1.0, 0.016, 0.018]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>
        {/* Espresso bean glass canisters & brass pour-over kettle */}
        {[-0.32, -0.14].map((cx, i) => (
          <mesh key={i} position={[cx, 1.66, 0.12]}>
            <cylinderGeometry args={[0.048, 0.048, 0.14, 12]} />
            <meshStandardMaterial color={i === 0 ? "#451A03" : "#78350F"} roughness={0.35} metalness={0.2} />
          </mesh>
        ))}
        <mesh position={[0.18, 1.65, 0.12]}>
          <cylinderGeometry args={[0.055, 0.072, 0.14, 14]} />
          <meshStandardMaterial color={brass} roughness={0.22} metalness={0.92} />
        </mesh>
      </group>

      {/* 8) EAST WALL: Asymmetric Blackened-Steel & Walnut Sculptural Library Bookshelf + Credenza */}
      <group position={[hw - 0.34, 0, -2.35]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Lower walnut cabinet base */}
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[1.38, 0.72, 0.42]} />
          <meshStandardMaterial color={walnut} roughness={0.44} metalness={0.1} />
        </mesh>
        {/* Honed marble top slab */}
        <mesh position={[0, 0.74, 0]}>
          <boxGeometry args={[1.44, 0.045, 0.46]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.2} metalness={0.16} />
        </mesh>
        {/* Brass door seam handles + kick strip */}
        {[-0.1, 0.1].map((hx, i) => (
          <mesh key={i} position={[hx, 0.42, 0.222]}>
            <boxGeometry args={[0.024, 0.16, 0.02]} />
            <meshStandardMaterial color={brass} roughness={0.22} metalness={0.92} />
          </mesh>
        ))}
        <mesh position={[0, 0.03, 0.212]}>
          <boxGeometry args={[1.34, 0.04, 0.016]} />
          <meshStandardMaterial color={brass} roughness={0.25} metalness={0.88} />
        </mesh>

        {/* Asymmetric blackened-steel vertical sculptural library frame */}
        {[-0.68, -0.18, 0.32, 0.68].map((sx, i) => (
          <mesh key={i} position={[sx, 1.56, -0.02]}>
            <boxGeometry args={[0.035, 1.62, 0.28]} />
            <meshStandardMaterial color="#18181B" roughness={0.38} metalness={0.8} />
          </mesh>
        ))}
        {/* Staggered floating walnut shelves + recessed linear LED warmth */}
        {[
          [0, 1.24, 1.38],
          [-0.25, 1.72, 0.88],
          [0.25, 2.08, 0.88],
          [0, 2.38, 1.4],
        ].map(([px, py, pw], i) => (
          <group key={i} position={[px, py, -0.02]}>
            <mesh>
              <boxGeometry args={[pw, 0.038, 0.29]} />
              <meshStandardMaterial color={walnut} roughness={0.44} />
            </mesh>
            <mesh position={[0, -0.022, 0.08]}>
              <boxGeometry args={[pw - 0.08, 0.012, 0.016]} />
              <meshBasicMaterial color="#FBBF24" />
            </mesh>
          </group>
        ))}

        {/* Golden Startup Trophy Cup on credenza marble deck */}
        <group position={[-0.42, 0.76, 0.04]}>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.14, 0.08, 0.14]} />
            <meshStandardMaterial color="#18181B" roughness={0.3} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.02, 0.035, 0.16, 12]} />
            <meshStandardMaterial color={brass} roughness={0.2} metalness={0.95} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.085, 0.045, 0.15, 16]} />
            <meshStandardMaterial color={brassHi} roughness={0.18} metalness={0.96} />
          </mesh>
        </group>

        {/* Curated hardcover tech strategy books across lower & upper shelves */}
        {[
          [-0.02, 0.91, "#4C1D95"],
          [0.04, 0.92, "#0E7490"],
          [0.1, 0.89, "#B45309"],
          [0.16, 0.93, "#F1F5F9"],
          [-0.45, 1.4, "#0F766E"],
          [-0.39, 1.38, "#BE185D"],
          [-0.33, 1.41, "#1D4ED8"],
          [0.12, 1.88, "#D97706"],
          [0.18, 1.86, "#3730A3"],
        ].map(([bx, by, col], i) => (
          <mesh key={i} position={[bx as number, by as number, -0.02]}>
            <boxGeometry args={[0.048, 0.28, 0.2]} />
            <meshStandardMaterial color={col as string} roughness={0.58} />
          </mesh>
        ))}

        {/* Rotating cyan wireframe executive globe */}
        <group position={[0.45, 0.76, 0.04]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 0.06, 14]} />
            <meshStandardMaterial color={brass} roughness={0.24} metalness={0.9} />
          </mesh>
          <mesh ref={globeRef} position={[0, 0.2, 0]}>
            <icosahedronGeometry args={[0.11, 1]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#0891B2"
              emissiveIntensity={0.5}
              wireframe
            />
          </mesh>
        </group>
      </group>

      {/* 9) Framed Executive Art Pieces (east south wing + west north accent) */}
      <group position={[hw - 0.14, 1.88, 2.25]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.18, 0.8, 0.04]} />
          <meshStandardMaterial color={brass} roughness={0.26} metalness={0.88} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[1.08, 0.7]} />
          <meshStandardMaterial map={crestArt} roughness={0.35} metalness={0.1} />
        </mesh>
      </group>
      <group position={[-hw + 0.14, 1.88, -2.35]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.18, 0.8, 0.04]} />
          <meshStandardMaterial color={brass} roughness={0.26} metalness={0.88} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[1.08, 0.7]} />
          <meshStandardMaterial map={constArt} roughness={0.35} metalness={0.1} />
        </mesh>
      </group>

      {/* 10) Designer Brushed-Brass Floor Lamps (warm circadian evening glow) */}
      {[
        [hw - 0.34, 2.05],
        [-hw + 0.55, 3.35],
      ].map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.17, 0.19, 0.06, 20]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.92, 0]}>
            <cylinderGeometry args={[0.018, 0.024, 1.72, 12]} />
            <meshStandardMaterial color={brass} roughness={0.22} metalness={0.92} />
          </mesh>
          <mesh position={[0, 1.78, 0]}>
            <cylinderGeometry args={[0.18, 0.24, 0.28, 20, 1, true]} />
            <meshStandardMaterial
              color="#FEF3C7"
              emissive="#FBBF24"
              emissiveIntensity={0.62}
              roughness={0.78}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 1.75, 0]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshBasicMaterial color="#FFFBEB" />
          </mesh>
          <pointLight position={[0, 1.65, 0]} intensity={3.2} color="#FDE68A" distance={4.5} />
        </group>
      ))}

      {/* 11) Fluted Marble Pedestal & Hovering Holographic AI Star Core (south-east showcase nook) */}
      <group position={[3.6, 0, 1.55]}>
        {/* Brass base trim ring */}
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.37, 0.39, 0.06, 28]} />
          <meshStandardMaterial color={brass} roughness={0.22} metalness={0.92} />
        </mesh>
        {/* Fluted honed obsidian-marble plinth */}
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.29, 0.33, 0.64, 24]} />
          <meshStandardMaterial color="#1C192A" roughness={0.32} metalness={0.3} />
        </mesh>
        {/* Brass crown emitter deck */}
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.34, 0.3, 0.05, 28]} />
          <meshStandardMaterial color={brassHi} roughness={0.2} metalness={0.94} />
        </mesh>
        <mesh position={[0, 0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.25, 24]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.85} />
        </mesh>
        {/* Hovering multi-ring holographic NEWSTARS AI core */}
        <group ref={holoCoreRef} position={[0, 1.0, 0]}>
          <mesh>
            <octahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial
              color="#67E8F9"
              emissive="#22D3EE"
              emissiveIntensity={1.2}
              wireframe
            />
          </mesh>
          <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
            <torusGeometry args={[0.28, 0.01, 8, 32]} />
            <meshBasicMaterial color={brassHi} />
          </mesh>
          <mesh rotation={[-Math.PI / 3.2, 0.9, 0]}>
            <torusGeometry args={[0.22, 0.008, 8, 28]} />
            <meshBasicMaterial color="#C084FC" />
          </mesh>
        </group>
        <pointLight position={[0, 1.08, 0]} intensity={2.2} color="#67E8F9" distance={3.2} />
      </group>

      {/* 12) WEST-NORTH WALL: Symmetrical Hospitality & Wellness Credenza (carafe, glasses, bonsai, award plaque) */}
      <group position={[-hw + 0.34, 0, -2.35]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[1.38, 0.72, 0.42]} />
          <meshStandardMaterial color={walnut} roughness={0.44} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.74, 0]}>
          <boxGeometry args={[1.44, 0.045, 0.46]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.2} metalness={0.16} />
        </mesh>
        <mesh position={[0, 0.03, 0.212]}>
          <boxGeometry args={[1.34, 0.04, 0.016]} />
          <meshStandardMaterial color={brass} roughness={0.25} metalness={0.88} />
        </mesh>
        {[-0.1, 0.1].map((hx, i) => (
          <mesh key={i} position={[hx, 0.42, 0.222]}>
            <boxGeometry args={[0.024, 0.16, 0.02]} />
            <meshStandardMaterial color={brass} roughness={0.22} metalness={0.92} />
          </mesh>
        ))}

        {/* Crystal water carafe + twin crystal tumblers */}
        <group position={[-0.36, 0.76, 0]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.036, 0.062, 0.22, 14]} />
            <meshStandardMaterial color="#E0F2FE" transparent opacity={0.75} roughness={0.08} metalness={0.2} />
          </mesh>
          <mesh position={[0.12, 0.048, 0.05]}>
            <cylinderGeometry args={[0.028, 0.024, 0.085, 12]} />
            <meshStandardMaterial color="#BAE6FD" transparent opacity={0.72} roughness={0.08} />
          </mesh>
          <mesh position={[0.18, 0.048, -0.05]}>
            <cylinderGeometry args={[0.028, 0.024, 0.085, 12]} />
            <meshStandardMaterial color="#BAE6FD" transparent opacity={0.72} roughness={0.08} />
          </mesh>
        </group>

        {/* Sculptural Zen Bonsai Tree in ceramic boat planter */}
        <group position={[0.08, 0.76, 0]}>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.24, 0.08, 0.14]} />
            <meshStandardMaterial color="#334155" roughness={0.55} />
          </mesh>
          <mesh position={[-0.02, 0.15, 0]} rotation={[0, 0, -0.25]}>
            <cylinderGeometry args={[0.016, 0.024, 0.18, 8]} />
            <meshStandardMaterial color="#5C4033" roughness={0.85} />
          </mesh>
          <mesh position={[0.04, 0.24, 0]} scale={[1.35, 0.7, 1.0]}>
            <dodecahedronGeometry args={[0.095, 0]} />
            <meshStandardMaterial color="#15803D" roughness={0.78} />
          </mesh>
          <mesh position={[-0.06, 0.21, 0.02]} scale={[1.1, 0.65, 0.9]}>
            <dodecahedronGeometry args={[0.072, 0]} />
            <meshStandardMaterial color="#22C55E" roughness={0.76} />
          </mesh>
        </group>

        {/* Framed brass milestone plaque + satin-black studio speaker monitor */}
        <mesh position={[0.45, 0.89, -0.04]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[0.24, 0.26, 0.025]} />
          <meshStandardMaterial color={brass} roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[0.45, 0.89, -0.024]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[0.18, 0.2, 0.01]} />
          <meshStandardMaterial color="#111827" roughness={0.35} />
        </mesh>
      </group>

      {/* 13) Welcome Founder Brass-Bordered Threshold Mat at front doorway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, hd - 0.56]}>
        <planeGeometry args={[2.5, 0.78]} />
        <meshStandardMaterial map={welcomeMatTex} roughness={0.75} metalness={0.18} />
      </mesh>

      {/* 14) Live HQ Digital Ticker Bar crowning the OLED display wall */}
      <mesh position={[0, 2.58, -hd + 0.19]}>
        <planeGeometry args={[3.5, 0.24]} />
        <meshBasicMaterial map={tickerTex} />
      </mesh>

      {/* 15) Sculpted Brass Hourglass & Magazine Stack on the Lounge Coffee Table */}
      <group position={[-hw + 2.66, 0.35, 2.48]}>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.016, 12]} />
          <meshStandardMaterial color={brass} roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[0, 0.135, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.016, 12]} />
          <meshStandardMaterial color={brass} roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[0, 0.055, 0]}>
          <coneGeometry args={[0.032, 0.065, 10]} />
          <meshStandardMaterial color="#FDE68A" transparent opacity={0.75} roughness={0.12} />
        </mesh>
        <mesh position={[0, 0.095, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.032, 0.065, 10]} />
          <meshStandardMaterial color="#FDE68A" transparent opacity={0.75} roughness={0.12} />
        </mesh>
      </group>

      {/* 16) Subtle Golden Ambient Floating Light Motes drifting across the suite */}
      <group ref={motesRef}>
        {Array.from({ length: 18 }).map((_, i) => (
          <mesh key={i} position={[0, 1.4, 0]}>
            <sphereGeometry args={[0.018, 6, 6]} />
            <meshBasicMaterial color={i % 3 === 0 ? "#67E8F9" : "#FDE68A"} transparent opacity={0.55} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
