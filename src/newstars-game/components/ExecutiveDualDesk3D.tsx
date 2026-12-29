import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ExecutiveDualDesk3DProps {
  position: [number, number, number];
  active?: boolean;
  occupiedLeft?: boolean;
  occupiedRight?: boolean;
}

function makeSideScreenTexture(side: "left" | "right", active: boolean): THREE.CanvasTexture {
  const w = 640;
  const h = 272;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const isLeft = side === "left";
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, isLeft ? "#0E0A1D" : "#180B1C");
    bg.addColorStop(1, "#0B1626");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle top window chrome bar
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = isLeft ? "#A855F7" : "#EC4899";
    ctx.fillRect(0, 32, w, 2);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "800 13px Inter, system-ui, sans-serif";
    ctx.fillText(
      isLeft
        ? "DISPLAY 1 · SIVA (CEO ORCHESTRATION)"
        : "DISPLAY 2 · SARIKA (CO-FOUNDER STRATEGY)",
      18,
      21
    );
    ctx.fillStyle = active ? "#34D399" : "#38BDF8";
    ctx.beginPath();
    ctx.arc(w - 22, 17, 6, 0, Math.PI * 2);
    ctx.fill();

    if (isLeft) {
      [
        ["13", "AI AGENTS", "#A855F7"],
        ["10/10", "WORKFLOW", "#34D399"],
        ["LIVE", "STATUS", "#22D3EE"],
      ].forEach(([val, lbl, col], i) => {
        const bx = 22 + i * 204;
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(bx, 50, 188, 68);
        ctx.fillStyle = col;
        ctx.fillRect(bx, 50, 188, 3);
        ctx.font = "900 24px Inter, system-ui, sans-serif";
        ctx.fillText(val, bx + 14, 88);
        ctx.fillStyle = "#94A3B8";
        ctx.font = "700 11px Inter, system-ui, sans-serif";
        ctx.fillText(lbl, bx + 14, 108);
      });

      ctx.fillStyle = "rgba(255,255,255,0.04)";
      ctx.fillRect(22, 134, 596, 118);
      ctx.strokeStyle = "#A855F7";
      ctx.lineWidth = 4;
      ctx.beginPath();
      [230, 214, 198, 206, 182, 168, 152].forEach((py, i) => {
        const px = 46 + i * 90;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    } else {
      [
        ["MVP Vision & Product Focus", 0.96, "#EC4899"],
        ["Idea Discovery & User Research", 0.88, "#38BDF8"],
        ["Architecture, Build & QA Checks", 0.82, "#34D399"],
        ["Launch Readiness & Demo Deck", 0.74, "#F59E0B"],
      ].forEach(([label, pct, col], i) => {
        const ry = 60 + i * 50;
        ctx.fillStyle = "#E2E8F0";
        ctx.font = "700 14px Inter, system-ui, sans-serif";
        ctx.fillText(label as string, 24, ry);
        ctx.fillStyle = "rgba(255,255,255,0.09)";
        ctx.fillRect(24, ry + 10, 592, 16);
        ctx.fillStyle = col as string;
        ctx.fillRect(24, ry + 10, 592 * (pct as number), 16);
      });
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNameplateTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 80;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#18141F";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = "#FEF3C7";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 22px Inter, system-ui, sans-serif";
    ctx.fillText("SIVA  ·  CEO   &   SARIKA  ·  CO-FOUNDER", w / 2, h / 2 + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMarbleInlayTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#F1EFEA";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(180, 148, 86, 0.34)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 46, 0);
      ctx.bezierCurveTo(i * 46 - 40, h * 0.4, i * 46 + 60, h * 0.7, i * 46 - 20, h);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function ExecutiveLeatherChair({
  chairRef,
  x,
  accent,
}: {
  chairRef: React.RefObject<THREE.Group | null>;
  x: number;
  accent: string;
}) {
  return (
    <group ref={chairRef} position={[x, 0, 0.85]}>
      {/* Brushed champagne-brass 5-star caster base */}
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.045, 0.055, 0.14, 14]} />
        <meshStandardMaterial color="#D4AF37" roughness={0.22} metalness={0.92} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const ang = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, ang, 0]}>
            <mesh position={[0, 0.06, 0.16]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.036, 0.028, 0.3]} />
              <meshStandardMaterial color="#D4AF37" roughness={0.24} metalness={0.9} />
            </mesh>
            <mesh position={[0, 0.028, 0.29]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.026, 0.026, 0.032, 10]} />
              <meshStandardMaterial color="#09090B" roughness={0.7} />
            </mesh>
          </group>
        );
      })}
      {/* Hydraulic cylinder column */}
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.032, 0.036, 0.32, 12]} />
        <meshStandardMaterial color="#18181B" roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Tufted cognac-leather seat cushion */}
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[0.56, 0.09, 0.54]} />
        <meshStandardMaterial color="#5C3220" roughness={0.58} metalness={0.08} />
      </mesh>
      {/* High-back contoured executive cognac-leather backrest (shifted back cleanly so avatars never clip!) */}
      <mesh position={[0, 0.84, 0.31]} rotation={[0.08, 0, 0]}>
        <boxGeometry args={[0.56, 0.72, 0.09]} />
        <meshStandardMaterial color="#6B3A24" roughness={0.56} metalness={0.08} />
      </mesh>
      {/* Plush executive headrest bolster + accent piping */}
      <mesh position={[0, 1.24, 0.34]} rotation={[0.08, 0, 0]}>
        <boxGeometry args={[0.42, 0.13, 0.1]} />
        <meshStandardMaterial color="#4A2718" roughness={0.58} />
      </mesh>
      <mesh position={[0, 1.24, 0.392]}>
        <boxGeometry args={[0.3, 0.018, 0.01]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      {/* Brushed-brass looped executive armrests */}
      {[-0.3, 0.3].map((ax, i) => (
        <group key={i} position={[ax, 0.64, 0.02]}>
          <mesh position={[0, -0.09, 0]}>
            <boxGeometry args={[0.032, 0.18, 0.05]} />
            <meshStandardMaterial color="#D4AF37" roughness={0.22} metalness={0.92} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.068, 0.034, 0.36]} />
            <meshStandardMaterial color="#4A2718" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Monolithic 4.8m luxury Executive Command Desk where Siva (CEO) and Sarika (Co-Founder)
 * sit side-by-side working collaboratively on ONE flagship 57" super-ultrawide computer:
 * - Smoked American walnut waterfall slab + honed marble center inlay + brass chamfer edge
 * - Fluted walnut vertical modesty panel with warm amber under-glow LED wash
 * - ONE centered curved 57" panoramic command display + ONE liquid-cooled brass/obsidian PC tower
 * - Dual wireless mechanical keyboards, dual mice, twin Qi charging pads, executive nameplate
 * - Dual high-back cognac-leather executive swivel chairs that auto-tuck cleanly when bots stand
 */
export default function ExecutiveDualDesk3D({
  position,
  active = true,
  occupiedLeft = true,
  occupiedRight = true,
}: ExecutiveDualDesk3DProps) {
  const leftChairRef = useRef<THREE.Group>(null);
  const rightChairRef = useRef<THREE.Group>(null);
  const fanRefs = useRef<Array<THREE.Mesh | null>>([]);

  const leftScreenTex = useMemo(() => makeSideScreenTexture("left", active), [active]);
  const rightScreenTex = useMemo(() => makeSideScreenTexture("right", active), [active]);
  const plateTex = useMemo(() => makeNameplateTexture(), []);
  const marbleTex = useMemo(() => makeMarbleInlayTexture(), []);

  useEffect(() => {
    return () => {
      leftScreenTex.dispose();
      rightScreenTex.dispose();
      plateTex.dispose();
      marbleTex.dispose();
    };
  }, [leftScreenTex, rightScreenTex, plateTex, marbleTex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const blend = 1 - Math.exp(-6 * dt);
    if (leftChairRef.current) {
      leftChairRef.current.position.z = THREE.MathUtils.lerp(
        leftChairRef.current.position.z,
        occupiedLeft ? 0.85 : 0.66,
        blend
      );
    }
    if (rightChairRef.current) {
      rightChairRef.current.position.z = THREE.MathUtils.lerp(
        rightChairRef.current.position.z,
        occupiedRight ? 0.85 : 0.66,
        blend
      );
    }
    const spin = active ? 8.5 : 3.0;
    for (let i = 0; i < 3; i++) {
      const f = fanRefs.current[i];
      if (f) f.rotation.z -= dt * spin;
    }
  });

  const brass = "#D4AF37";
  const walnut = "#472D1F";
  const obsidian = "#12131A";

  return (
    <group position={position}>
      {/* ── 1) MONOLITHIC 4.8m WALNUT & MARBLE EXECUTIVE DESK SLAB (surface y = 0.76m) ── */}
      <mesh position={[0, 0.735, 0]}>
        <boxGeometry args={[4.8, 0.055, 1.04]} />
        <meshStandardMaterial color={walnut} roughness={0.42} metalness={0.12} />
      </mesh>
      {/* Honed cream-marble executive inlay centerpiece */}
      <mesh position={[0, 0.764, -0.02]}>
        <boxGeometry args={[3.15, 0.008, 0.84]} />
        <meshStandardMaterial map={marbleTex} roughness={0.22} metalness={0.14} />
      </mesh>
      {/* Champagne brushed-brass front & back chamfer edge trim */}
      <mesh position={[0, 0.735, 0.525]}>
        <boxGeometry args={[4.82, 0.03, 0.014]} />
        <meshStandardMaterial color={brass} roughness={0.22} metalness={0.94} />
      </mesh>
      <mesh position={[0, 0.735, -0.525]}>
        <boxGeometry args={[4.82, 0.03, 0.014]} />
        <meshStandardMaterial color={brass} roughness={0.22} metalness={0.94} />
      </mesh>

      {/* Dual chamfered obsidian waterfall pedestal legs with brass kick collars */}
      {[-2.16, 2.16].map((lx, i) => (
        <group key={i} position={[lx, 0, 0]}>
          <mesh position={[0, 0.365, 0]}>
            <boxGeometry args={[0.42, 0.71, 0.96]} />
            <meshStandardMaterial color={obsidian} roughness={0.34} metalness={0.62} />
          </mesh>
          <mesh position={[0, 0.035, 0]}>
            <boxGeometry args={[0.44, 0.07, 0.98]} />
            <meshStandardMaterial color={brass} roughness={0.22} metalness={0.92} />
          </mesh>
          {/* Side vertical walnut accent inset */}
          <mesh position={[i === 0 ? -0.214 : 0.214, 0.37, 0]}>
            <boxGeometry args={[0.012, 0.56, 0.72]} />
            <meshStandardMaterial color={walnut} roughness={0.46} />
          </mesh>
        </group>
      ))}

      {/* Recessed fluted walnut modesty panel + warm amber LED under-glow */}
      <mesh position={[0, 0.42, -0.32]}>
        <boxGeometry args={[3.9, 0.58, 0.04]} />
        <meshStandardMaterial color="#1C1410" roughness={0.6} />
      </mesh>
      {Array.from({ length: 18 }).map((_, i) => (
        <mesh key={i} position={[-1.78 + i * 0.21, 0.42, -0.29]}>
          <boxGeometry args={[0.08, 0.54, 0.03]} />
          <meshStandardMaterial color={walnut} roughness={0.48} />
        </mesh>
      ))}
      <mesh position={[0, 0.695, -0.24]}>
        <boxGeometry args={[3.86, 0.018, 0.018]} />
        <meshBasicMaterial color="#FBBF24" />
      </mesh>
      <pointLight position={[0, 0.5, 0.25]} intensity={1.8} color="#FDE68A" distance={3.5} />

      {/* ── 2) TRUE DUAL ANGLED SPLIT-SCREEN COCKPIT PC (two bezel-less wings sharing ONE tower & arm!) ── */}
      <group position={[0, 1.09, -0.22]}>
        {/* Sculpted central brushed-brass dual-arm VESA mounting hub */}
        <mesh position={[0, -0.21, -0.06]}>
          <cylinderGeometry args={[0.048, 0.068, 0.28, 16]} />
          <meshStandardMaterial color={brass} roughness={0.22} metalness={0.94} />
        </mesh>
        <mesh position={[0, -0.32, -0.06]}>
          <boxGeometry args={[0.52, 0.024, 0.22]} />
          <meshStandardMaterial color={obsidian} roughness={0.3} metalness={0.82} />
        </mesh>
        {/* Center vertical brass display splitter bridge connecting both monitors */}
        <mesh position={[0, 0, -0.01]}>
          <boxGeometry args={[0.055, 0.68, 0.06]} />
          <meshStandardMaterial color={brass} roughness={0.22} metalness={0.92} />
        </mesh>
        {/* Shared DisplayPort / power spine dropping cleanly straight down into the center PC tower */}
        <mesh position={[0, -0.52, -0.08]}>
          <cylinderGeometry args={[0.024, 0.024, 0.44, 10]} />
          <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.7} />
        </mesh>

        {/* LEFT WING — Siva (CEO) split-screen display, wrapped slightly inward */}
        <group position={[-0.92, 0, 0.08]} rotation={[0, 0.14, 0]}>
          <mesh position={[0, 0, -0.038]}>
            <planeGeometry args={[1.82, 0.72]} />
            <meshBasicMaterial color="#A855F7" transparent opacity={0.22} />
          </mesh>
          <mesh>
            <boxGeometry args={[1.76, 0.66, 0.044]} />
            <meshStandardMaterial color="#0F172A" roughness={0.26} metalness={0.86} />
          </mesh>
          <mesh position={[0, 0.008, 0.026]}>
            <planeGeometry args={[1.7, 0.6]} />
            <meshStandardMaterial
              map={leftScreenTex}
              emissive="#FFFFFF"
              emissiveMap={leftScreenTex}
              emissiveIntensity={0.96}
              roughness={0.14}
            />
          </mesh>
          {/* Rear glossy aluminum shell so it looks premium from the front doorway too */}
          <mesh position={[0, 0, -0.024]}>
            <boxGeometry args={[0.68, 0.02, 0.012]} />
            <meshBasicMaterial color="#A855F7" />
          </mesh>
        </group>

        {/* RIGHT WING — Sarika (Co-Founder) split-screen display, wrapped slightly inward */}
        <group position={[0.92, 0, 0.08]} rotation={[0, -0.14, 0]}>
          <mesh position={[0, 0, -0.038]}>
            <planeGeometry args={[1.82, 0.72]} />
            <meshBasicMaterial color="#EC4899" transparent opacity={0.22} />
          </mesh>
          <mesh>
            <boxGeometry args={[1.76, 0.66, 0.044]} />
            <meshStandardMaterial color="#0F172A" roughness={0.26} metalness={0.86} />
          </mesh>
          <mesh position={[0, 0.008, 0.026]}>
            <planeGeometry args={[1.7, 0.6]} />
            <meshStandardMaterial
              map={rightScreenTex}
              emissive="#FFFFFF"
              emissiveMap={rightScreenTex}
              emissiveIntensity={0.96}
              roughness={0.14}
            />
          </mesh>
          <mesh position={[0, 0, -0.024]}>
            <boxGeometry args={[0.68, 0.02, 0.012]} />
            <meshBasicMaterial color="#EC4899" />
          </mesh>
        </group>
      </group>

      {/* ── 3) ONE FLAGSHIP SHARED LIQUID-COOLED GLASS PC TOWER (centered under desk!) ── */}
      <group position={[0, 0.06, -0.02]}>
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[0.26, 0.44, 0.48]} />
          <meshStandardMaterial color="#0B0D14" roughness={0.26} metalness={0.78} />
        </mesh>
        {/* Brushed-brass chassis accents */}
        <mesh position={[0, 0.442, 0]}>
          <boxGeometry args={[0.264, 0.012, 0.484]} />
          <meshStandardMaterial color={brass} roughness={0.22} metalness={0.94} />
        </mesh>
        {/* 3 Spinning front RGB intake fans powering both seats */}
        {[0.1, 0.22, 0.34].map((fy, i) => (
          <mesh
            key={i}
            ref={(el) => {
              fanRefs.current[i] = el;
            }}
            position={[0, fy, 0.244]}
          >
            <ringGeometry args={[0.028, 0.048, 16]} />
            <meshBasicMaterial color={i === 0 ? "#A855F7" : i === 1 ? "#22D3EE" : "#EC4899"} />
          </mesh>
        ))}
      </group>

      {/* ── 4) DUAL WIRELESS PERIPHERALS SHARING THE ONE COMPUTER (Siva left, Sarika right) ── */}
      {[-1.05, 1.05].map((px, i) => (
        <group key={i} position={[px, 0.768, 0.22]}>
          {/* Stitched charcoal leather desk blotter */}
          <mesh position={[0, 0.002, -0.02]}>
            <boxGeometry args={[0.88, 0.004, 0.36]} />
            <meshStandardMaterial color="#18181F" roughness={0.82} />
          </mesh>
          {/* Low-profile wireless mechanical keyboard */}
          <mesh position={[-0.06, 0.012, 0]} rotation={[0.08, 0, 0]}>
            <boxGeometry args={[0.4, 0.016, 0.14]} />
            <meshStandardMaterial color="#27272A" roughness={0.42} metalness={0.5} />
          </mesh>
          {/* RGB edge trim */}
          <mesh position={[-0.06, 0.006, 0.072]}>
            <boxGeometry args={[0.38, 0.006, 0.006]} />
            <meshBasicMaterial color={i === 0 ? "#A855F7" : "#EC4899"} />
          </mesh>
          {/* Contoured wireless mouse */}
          <mesh position={[0.24, 0.014, 0.02]} scale={[1.0, 0.65, 1.4]}>
            <sphereGeometry args={[0.032, 12, 10]} />
            <meshStandardMaterial color="#1E293B" roughness={0.35} metalness={0.4} />
          </mesh>
          {/* Flush brushed-brass Qi wireless phone charger pad */}
          <mesh position={[-0.36, 0.006, -0.08]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.036, 0.048, 18]} />
            <meshBasicMaterial color={brass} />
          </mesh>
          {/* Ceramic executive coffee mug */}
          <mesh position={[0.36, 0.045, -0.1]}>
            <cylinderGeometry args={[0.036, 0.03, 0.082, 12]} />
            <meshStandardMaterial color={i === 0 ? "#FFFFFF" : "#FCE7F3"} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Brushed-gold executive dual nameplate centered at front edge */}
      <group position={[0, 0.815, 0.42]} rotation={[-0.28, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.78, 0.1, 0.024]} />
          <meshStandardMaterial color={brass} roughness={0.22} metalness={0.94} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <planeGeometry args={[0.74, 0.082]} />
          <meshBasicMaterial map={plateTex} />
        </mesh>
      </group>

      {/* ── 5) DUAL HIGH-BACK COGNAC-LEATHER EXECUTIVE SWIVEL CHAIRS ── */}
      <ExecutiveLeatherChair chairRef={leftChairRef} x={-1.05} accent="#A855F7" />
      <ExecutiveLeatherChair chairRef={rightChairRef} x={1.05} accent="#EC4899" />
    </group>
  );
}
