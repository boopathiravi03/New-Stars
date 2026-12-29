import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getMonitorTexture } from "./screenTextures";

interface Workstation3DProps {
  position: [number, number, number];
  agentKey: string;
  accentColor: string;
  active: boolean;
  occupied?: boolean;
}

/**
 * Ergonomically accurate, fully assembled 3D office workstation (metric scale, y = 0 floor):
 * - 1.62m x 0.78m desk at 0.74m height with beveled walnut/slate top, C-frame steel legs,
 *   crossbar modesty beam, under-desk cable tray, grommet & draped cables
 * - Dual articulated 27" monitors on a VESA clamp arm (center y = 1.14m), slim aluminum
 *   bezels, power LEDs, monitor light bar, and crisp procedural CanvasTexture dashboards
 * - Extended stitched desk mat, tilted 75% mechanical keyboard with keycap rows + RGB strip,
 *   contoured wireless mouse & notepad/pen
 * - Tempered-glass mid-tower PC on floor caddy with motherboard PCB, CPU cooler, RAM glow,
 *   GPU shroud, PSU shroud & 3 spinning front RGB intake fans
 * - Ceramic coffee mug + headphone stand with over-ear headset
 * - 5-star caster ergonomic mesh swivel chair offset gently so standing bots don't clip
 */
export default function Workstation3D({
  position,
  agentKey,
  accentColor,
  active,
  occupied = true,
}: Workstation3DProps) {
  const fanGroupRef = useRef<THREE.Group>(null);
  const fanRefs = useRef<Array<THREE.Mesh | null>>([]);
  const chairRef = useRef<THREE.Group>(null);

  const primaryTex = useMemo(
    () => getMonitorTexture(agentKey, accentColor, "primary", active),
    [agentKey, accentColor, active]
  );
  const secondaryTex = useMemo(
    () => getMonitorTexture(agentKey, accentColor, "secondary", active),
    [agentKey, accentColor, active]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const spin = active ? 9.5 : 3.2;
    for (let i = 0; i < 3; i++) {
      const f = fanRefs.current[i];
      if (f) f.rotation.z -= dt * spin;
    }
    if (fanGroupRef.current) {
      fanGroupRef.current.rotation.z += dt * (active ? 6.0 : 2.0);
    }
    // Gently tuck chair closer to desk when bot stands up, pull back smoothly when seated
    if (chairRef.current) {
      const targetZ = occupied ? 0.85 : 0.68;
      chairRef.current.position.z = THREE.MathUtils.lerp(
        chairRef.current.position.z,
        targetZ,
        1 - Math.exp(-6 * dt)
      );
    }
  });

  // Keycap row offsets for a crisp 75% mechanical board
  const keyRows = [-0.044, -0.022, 0.0, 0.022, 0.044];

  return (
    <group position={position}>
      {/* ── 1. DESK TOP (1.62m x 0.78m, surface at y = 0.74m) ── */}
      <mesh position={[0, 0.722, 0]}>
        <boxGeometry args={[1.62, 0.036, 0.78]} />
        <meshStandardMaterial color="#5C4033" roughness={0.58} metalness={0.08} />
      </mesh>
      {/* Brushed dark edge chamfer strip */}
      <mesh position={[0, 0.722, 0.391]}>
        <boxGeometry args={[1.624, 0.026, 0.008]} />
        <meshStandardMaterial color="#27272A" roughness={0.38} metalness={0.65} />
      </mesh>
      {/* Rear cable grommet */}
      <mesh position={[0, 0.741, -0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.022, 0.036, 20]} />
        <meshStandardMaterial color="#18181B" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* ── 2. STEEL C-FRAME LEGS, CROSSBAR & CABLE TRAY ── */}
      {[-0.72, 0.72].map((lx) => (
        <group key={lx} position={[lx, 0, 0]}>
          {/* Floor foot rail */}
          <mesh position={[0, 0.025, 0]}>
            <boxGeometry args={[0.06, 0.04, 0.64]} />
            <meshStandardMaterial color="#1F2937" roughness={0.42} metalness={0.78} />
          </mesh>
          {/* Rubber leveling glides touching y = 0 */}
          <mesh position={[0, 0.006, -0.27]}>
            <cylinderGeometry args={[0.024, 0.026, 0.012, 10]} />
            <meshStandardMaterial color="#09090B" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.006, 0.27]}>
            <cylinderGeometry args={[0.024, 0.026, 0.012, 10]} />
            <meshStandardMaterial color="#09090B" roughness={0.95} />
          </mesh>
          {/* Vertical steel column */}
          <mesh position={[0, 0.365, -0.1]}>
            <boxGeometry args={[0.056, 0.66, 0.078]} />
            <meshStandardMaterial color="#1F2937" roughness={0.4} metalness={0.78} />
          </mesh>
          {/* Under-top support bracket */}
          <mesh position={[0, 0.692, 0]}>
            <boxGeometry args={[0.058, 0.032, 0.6]} />
            <meshStandardMaterial color="#111827" roughness={0.45} metalness={0.75} />
          </mesh>
        </group>
      ))}
      {/* Rear structural crossbar */}
      <mesh position={[0, 0.56, -0.12]}>
        <boxGeometry args={[1.44, 0.045, 0.03]} />
        <meshStandardMaterial color="#1F2937" roughness={0.45} metalness={0.78} />
      </mesh>
      {/* Under-desk cable management tray */}
      <mesh position={[0, 0.62, -0.22]}>
        <boxGeometry args={[0.76, 0.05, 0.14]} />
        <meshStandardMaterial color="#111827" roughness={0.55} metalness={0.65} />
      </mesh>
      {/* Draped power/DisplayPort cable from center grommet toward PC tower */}
      <mesh position={[0.28, 0.52, -0.24]} rotation={[0, 0, -0.48]}>
        <cylinderGeometry args={[0.009, 0.009, 0.52, 8]} />
        <meshStandardMaterial color="#09090B" roughness={0.85} />
      </mesh>

      {/* ── 3. ARTICULATED DUAL-MONITOR VESA STAND & 2x 27" DISPLAYS ── */}
      {/* Heavy C-clamp on rear desk edge */}
      <mesh position={[0, 0.76, -0.34]}>
        <boxGeometry args={[0.11, 0.06, 0.1]} />
        <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.82} />
      </mesh>
      {/* Vertical steel pole */}
      <mesh position={[0, 0.99, -0.34]}>
        <cylinderGeometry args={[0.022, 0.022, 0.48, 14]} />
        <meshStandardMaterial color="#27272A" roughness={0.32} metalness={0.88} />
      </mesh>
      {/* Left & Right Articulated Monitor Arms */}
      <mesh position={[-0.16, 1.12, -0.26]} rotation={[0, -0.45, Math.PI / 2]}>
        <boxGeometry args={[0.032, 0.34, 0.032]} />
        <meshStandardMaterial color="#27272A" roughness={0.35} metalness={0.82} />
      </mesh>
      <mesh position={[0.16, 1.12, -0.26]} rotation={[0, 0.45, Math.PI / 2]}>
        <boxGeometry args={[0.032, 0.34, 0.032]} />
        <meshStandardMaterial color="#27272A" roughness={0.35} metalness={0.82} />
      </mesh>

      {/* PRIMARY 27" MONITOR (left-center, tilted slightly upward & angled inward +10°, facing +Z) */}
      <group position={[-0.31, 1.13, -0.17]} rotation={[-0.06, 0.16, 0]}>
        {/* Outer matte aluminum chassis */}
        <mesh>
          <boxGeometry args={[0.62, 0.36, 0.026]} />
          <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.82} />
        </mesh>
        {/* Rear VESA mount hub */}
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[0.14, 0.14, 0.024]} />
          <meshStandardMaterial color="#09090B" roughness={0.45} metalness={0.75} />
        </mesh>
        {/* Recessed glowing high-res display panel */}
        <mesh position={[0, 0.008, 0.0145]}>
          <planeGeometry args={[0.585, 0.32]} />
          <meshStandardMaterial
            map={primaryTex}
            emissive="#FFFFFF"
            emissiveMap={primaryTex}
            emissiveIntensity={active ? 1.15 : 0.72}
            roughness={0.14}
            metalness={0.08}
          />
        </mesh>
        {/* Tiny power LED on bottom chin */}
        <mesh position={[0.25, -0.162, 0.015]}>
          <boxGeometry args={[0.018, 0.008, 0.004]} />
          <meshBasicMaterial color={active ? "#10B981" : "#38BDF8"} />
        </mesh>
        {/* Monitor overhead light bar */}
        <mesh position={[0, 0.19, 0.028]}>
          <boxGeometry args={[0.42, 0.018, 0.028]} />
          <meshStandardMaterial color="#27272A" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.18, 0.032]}>
          <boxGeometry args={[0.38, 0.006, 0.014]} />
          <meshBasicMaterial color="#FEF3C7" />
        </mesh>
      </group>

      {/* SECONDARY 27" MONITOR (right-center, curved cockpit angle -16°, facing +Z) */}
      <group position={[0.31, 1.13, -0.15]} rotation={[-0.06, -0.26, 0]}>
        <mesh>
          <boxGeometry args={[0.58, 0.34, 0.026]} />
          <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.82} />
        </mesh>
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[0.13, 0.13, 0.024]} />
          <meshStandardMaterial color="#09090B" roughness={0.45} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0.006, 0.0145]}>
          <planeGeometry args={[0.545, 0.302]} />
          <meshStandardMaterial
            map={secondaryTex}
            emissive="#FFFFFF"
            emissiveMap={secondaryTex}
            emissiveIntensity={active ? 1.05 : 0.65}
            roughness={0.14}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0.23, -0.152, 0.015]}>
          <boxGeometry args={[0.018, 0.008, 0.004]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
      </group>

      {/* ── 4. EXTENDED STITCHED DESK MAT, MECHANICAL KEYBOARD & MOUSE ── */}
      <mesh position={[-0.02, 0.742, 0.14]}>
        <boxGeometry args={[0.84, 0.004, 0.36]} />
        <meshStandardMaterial color="#1E2430" roughness={0.92} metalness={0.04} />
      </mesh>
      {/* Accent stitched perimeter */}
      <mesh position={[-0.02, 0.743, 0.32]}>
        <boxGeometry args={[0.84, 0.004, 0.008]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>

      {/* 75% Mechanical Keyboard tilted 6° */}
      <group position={[-0.08, 0.754, 0.16]} rotation={[0.09, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.34, 0.02, 0.132]} />
          <meshStandardMaterial color="#27272A" roughness={0.38} metalness={0.65} />
        </mesh>
        {/* Subtle RGB underglow rim */}
        <mesh position={[0, -0.007, 0.067]}>
          <boxGeometry args={[0.32, 0.004, 0.004]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
        {/* Layered keycap rows */}
        {keyRows.map((rz, i) => (
          <mesh key={i} position={[0, 0.013, rz]}>
            <boxGeometry args={[0.312, 0.012, 0.016]} />
            <meshStandardMaterial color={i === 0 ? "#475569" : "#334155"} roughness={0.62} metalness={0.12} />
          </mesh>
        ))}
        {/* Accent ESC & Enter keycaps */}
        <mesh position={[-0.145, 0.014, -0.044]}>
          <boxGeometry args={[0.02, 0.013, 0.017]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
        <mesh position={[0.136, 0.014, 0.022]}>
          <boxGeometry args={[0.036, 0.013, 0.017]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
      </group>

      {/* Wireless Ergonomic Mouse + Scroll Wheel */}
      <group position={[0.24, 0.756, 0.17]}>
        <mesh scale={[0.85, 0.55, 1.35]}>
          <sphereGeometry args={[0.042, 14, 12]} />
          <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.018, -0.018]}>
          <boxGeometry args={[0.01, 0.01, 0.024]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>
      </group>

      {/* ── 5. MID-TOWER TEMPERED-GLASS PC ON UNDER-DESK CADDY ── */}
      <group position={[0.56, 0, -0.04]}>
        {/* Steel rolling caddy tray */}
        <mesh position={[0, 0.042, 0]}>
          <boxGeometry args={[0.27, 0.024, 0.5]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.78} />
        </mesh>
        {/* 4 small rubber caster wheels */}
        {[
          [-0.11, 0.018, -0.2],
          [0.11, 0.018, -0.2],
          [-0.11, 0.018, 0.2],
          [0.11, 0.018, 0.2],
        ].map(([wx, wy, wz], idx) => (
          <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 0.02, 10]} />
            <meshStandardMaterial color="#09090B" roughness={0.9} />
          </mesh>
        ))}

        {/* PC Chassis body (0.22m W x 0.46m H x 0.46m D) */}
        <group position={[0, 0.286, 0]}>
          <mesh>
            <boxGeometry args={[0.22, 0.46, 0.45]} />
            <meshStandardMaterial color="#111827" roughness={0.42} metalness={0.76} />
          </mesh>
          {/* PSU bottom shroud */}
          <mesh position={[-0.01, -0.175, 0]}>
            <boxGeometry args={[0.2, 0.09, 0.41]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} metalness={0.6} />
          </mesh>
          {/* Internal motherboard PCB */}
          <mesh position={[0.055, 0.03, -0.02]}>
            <boxGeometry args={[0.02, 0.3, 0.28]} />
            <meshStandardMaterial color="#0F172A" roughness={0.55} metalness={0.4} />
          </mesh>
          {/* Glowing CPU cooler fan */}
          <mesh ref={fanGroupRef} position={[0.018, 0.08, -0.04]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.045, 0.009, 8, 20]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
          {/* Dual illuminated RAM sticks */}
          <mesh position={[0.02, 0.08, 0.05]}>
            <boxGeometry args={[0.014, 0.095, 0.01]} />
            <meshBasicMaterial color="#38BDF8" />
          </mesh>
          <mesh position={[0.02, 0.08, 0.072]}>
            <boxGeometry args={[0.014, 0.095, 0.01]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
          {/* Dual-fan GPU card */}
          <mesh position={[-0.005, -0.045, -0.03]}>
            <boxGeometry args={[0.095, 0.036, 0.24]} />
            <meshStandardMaterial color="#27272A" roughness={0.35} metalness={0.82} />
          </mesh>
          <mesh position={[-0.055, -0.045, -0.03]}>
            <boxGeometry args={[0.006, 0.012, 0.16]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
          {/* Tempered glass left panel */}
          <mesh position={[-0.112, 0.01, 0]}>
            <boxGeometry args={[0.008, 0.42, 0.41]} />
            <meshStandardMaterial
              color="#94A3B8"
              transparent
              opacity={0.22}
              roughness={0.08}
              metalness={0.85}
            />
          </mesh>
          {/* Front mesh panel + 3 spinning illuminated intake fans */}
          {[0.125, 0.0, -0.125].map((fy, i) => (
            <group key={i} position={[0, fy, 0.229]}>
              <mesh ref={(el) => { fanRefs.current[i] = el; }}>
                <torusGeometry args={[0.048, 0.008, 8, 18]} />
                <meshBasicMaterial color={i === 1 ? "#22D3EE" : accentColor} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.014, 0.014, 0.012, 10]} />
                <meshStandardMaterial color="#18181B" roughness={0.4} metalness={0.7} />
              </mesh>
            </group>
          ))}
          {/* Top I/O power button LED */}
          <mesh position={[-0.06, 0.233, 0.16]}>
            <cylinderGeometry args={[0.01, 0.01, 0.008, 12]} />
            <meshBasicMaterial color={active ? "#10B981" : "#38BDF8"} />
          </mesh>
        </group>
      </group>

      {/* ── 6. STUDIO DESK ACCESSORIES (Mug, Headphones, Notepad) ── */}
      {/* Ceramic Coffee Mug */}
      <group position={[-0.62, 0.785, 0.16]}>
        <mesh>
          <cylinderGeometry args={[0.042, 0.038, 0.09, 14]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.3} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.038, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.034, 12]} />
          <meshStandardMaterial color="#3B2314" roughness={0.4} />
        </mesh>
        <mesh position={[0.044, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.022, 0.006, 8, 12, Math.PI]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.3} />
        </mesh>
      </group>

      {/* Headphone stand + over-ear headset */}
      <group position={[-0.64, 0.74, -0.16]}>
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.056, 0.06, 0.02, 16]} />
          <meshStandardMaterial color="#27272A" roughness={0.35} metalness={0.82} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.009, 0.009, 0.24, 10]} />
          <meshStandardMaterial color="#3F3F46" roughness={0.3} metalness={0.88} />
        </mesh>
        <mesh position={[0, 0.23, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.068, 0.012, 8, 18, Math.PI]} />
          <meshStandardMaterial color="#18181B" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.16, -0.068]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.032, 0.032, 0.022, 12]} />
          <meshStandardMaterial color={accentColor} roughness={0.38} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.16, 0.068]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.032, 0.032, 0.022, 12]} />
          <meshStandardMaterial color={accentColor} roughness={0.38} metalness={0.45} />
        </mesh>
      </group>

      {/* Notepad & pen */}
      <mesh position={[0.56, 0.745, 0.18]} rotation={[0, -0.18, 0]}>
        <boxGeometry args={[0.16, 0.01, 0.22]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.82} />
      </mesh>
      <mesh position={[0.59, 0.754, 0.16]} rotation={[Math.PI / 2, 0, 0.35]}>
        <cylinderGeometry args={[0.005, 0.005, 0.14, 8]} />
        <meshStandardMaterial color={accentColor} roughness={0.35} metalness={0.6} />
      </mesh>

      {/* ── 7. ERGONOMIC MESH SWIVEL CHAIR (aligned with sitting working bots at z = +0.85) ── */}
      <group ref={chairRef} position={[0, 0, 0.85]} rotation={[0, 0, 0]}>
        {/* 5-star caster base */}
        {[0, 1, 2, 3, 4].map((i) => {
          const ang = (i * Math.PI * 2) / 5;
          return (
            <group key={i} rotation={[0, ang, 0]}>
              <mesh position={[0.14, 0.06, 0]} rotation={[0, 0, -0.08]}>
                <boxGeometry args={[0.28, 0.028, 0.036]} />
                <meshStandardMaterial color="#64748B" roughness={0.32} metalness={0.86} />
              </mesh>
              <mesh position={[0.26, 0.026, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.026, 0.026, 0.024, 12]} />
                <meshStandardMaterial color="#09090B" roughness={0.85} />
              </mesh>
            </group>
          );
        })}
        {/* Pneumatic gas lift cylinder */}
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.026, 0.034, 0.34, 12]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.22} metalness={0.92} />
        </mesh>
        {/* Contoured cushioned seat pan */}
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.48, 0.072, 0.46]} />
          <meshStandardMaterial color="#1E293B" roughness={0.78} metalness={0.08} />
        </mesh>
        {/* Armrests */}
        {[-0.26, 0.26].map((ax) => (
          <group key={ax} position={[ax, 0.56, 0]}>
            <mesh position={[0, -0.02, 0]}>
              <boxGeometry args={[0.028, 0.2, 0.032]} />
              <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0.085, 0.02]}>
              <boxGeometry args={[0.068, 0.024, 0.24]} />
              <meshStandardMaterial color="#0F172A" roughness={0.62} />
            </mesh>
          </group>
        ))}
        {/* Reclined mesh backrest + accent lumbar bar + headrest */}
        <mesh position={[0, 0.78, 0.22]} rotation={[-0.1, 0, 0]}>
          <boxGeometry args={[0.44, 0.62, 0.055]} />
          <meshStandardMaterial color="#1E293B" roughness={0.82} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0.68, 0.195]}>
          <boxGeometry args={[0.36, 0.05, 0.024]} />
          <meshStandardMaterial color={accentColor} roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0, 1.15, 0.25]} rotation={[-0.16, 0, 0]}>
          <boxGeometry args={[0.26, 0.13, 0.05]} />
          <meshStandardMaterial color="#1E293B" roughness={0.76} />
        </mesh>
      </group>
    </group>
  );
}
