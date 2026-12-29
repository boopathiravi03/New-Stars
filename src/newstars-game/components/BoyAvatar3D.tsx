import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface BoyAvatar3DProps {
  movingRef: React.MutableRefObject<{ moving: boolean }>;
  seated?: boolean;
  handRaised?: boolean;
}

function makeLightningShirtTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Rich grass-green jersey cotton gradient
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#66BE46");
    g.addColorStop(0.55, "#59B03C");
    g.addColorStop(1, "#4A9631");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle fabric knit lines
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Crisp silver-gray lightning bolt emblem centered on front (+Z maps near u = 0.5)
    // Three.js CylinderGeometry wraps seam at -Z, so front +Z is right at x = 0.5 * w
    ctx.save();
    ctx.translate(w * 0.5, h * 0.49);
    ctx.fillStyle = "#D4D7DC";
    ctx.shadowColor = "rgba(0,0,0,0.2)";
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.moveTo(6, -54);
    ctx.lineTo(-16, -2);
    ctx.lineTo(0, -4);
    ctx.lineTo(-10, 54);
    ctx.lineTo(18, -6);
    ctx.lineTo(1, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeEyeTexture(): THREE.CanvasTexture {
  const s = 256;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, s, s);

    // Deep emerald outer iris ring
    const ig = ctx.createRadialGradient(s / 2, s / 2, 18, s / 2, s / 2, 74);
    ig.addColorStop(0, "#3FB653");
    ig.addColorStop(0.58, "#1E7834");
    ig.addColorStop(0.92, "#0E3F1A");
    ig.addColorStop(1, "#092610");
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, 74, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pupil
    ctx.fillStyle = "#090B0E";
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, 34, 0, Math.PI * 2);
    ctx.fill();

    // Big glossy Pixar-style catchlights
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(s / 2 - 24, s / 2 - 24, 17, 13, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s / 2 + 22, s / 2 + 20, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Stylized 3D boy founder avatar inspired by the user's reference:
 * - Swept voluminous auburn/ginger spiky hair, big expressive glossy green eyes with blinking,
 *   curved brown brows, rosy cheeks, cute rounded nose & gentle smile
 * - Grass-green crew-neck tee with gray trim & procedural silver lightning-bolt chest emblem
 * - Left-wrist dark-green/lime smartwatch
 * - Khaki cargo shorts with side flap pockets, bare legs, white crew socks, maroon/white sneakers
 * - Animated walk cycle, idle breathing, gentle arm swing & blinking eyelids (feet flush at y = 0)
 */
export default function BoyAvatar3D({ movingRef, seated = false, handRaised = false }: BoyAvatar3DProps) {
  const pelvisRef = useRef<THREE.Group>(null);
  const upperRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const leftAnkleRef = useRef<THREE.Group>(null);
  const rightAnkleRef = useRef<THREE.Group>(null);
  const leftLidRef = useRef<THREE.Mesh>(null);
  const rightLidRef = useRef<THREE.Mesh>(null);
  const gaitPhaseRef = useRef(0);
  const lastPosRef = useRef<{ x: number; z: number } | null>(null);

  const shirtTex = useMemo(() => makeLightningShirtTexture(), []);
  const eyeTex = useMemo(() => makeEyeTexture(), []);

  useEffect(() => {
    return () => {
      shirtTex.dispose();
      eyeTex.dispose();
    };
  }, [shirtTex, eyeTex]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const blend = 1 - Math.exp(-11 * dt);
    const t = clock.getElapsedTime();
    const m = movingRef.current as { x?: number; z?: number; moving: boolean };
    const moving = !seated && m.moving;

    // Velocity-matched gait phase integration (eliminates foot sliding & walk-to-stop snaps!)
    let speed = moving ? 6.5 : 0;
    if (typeof m.x === "number" && typeof m.z === "number") {
      if (lastPosRef.current && dt > 0.001) {
        speed = Math.min(9, Math.hypot(m.x - lastPosRef.current.x, m.z - lastPosRef.current.z) / dt);
      }
      lastPosRef.current = { x: m.x, z: m.z };
    }
    if (moving) {
      gaitPhaseRef.current += dt * Math.max(2.5, speed) * 1.65;
    }
    const phase = gaitPhaseRef.current;

    // Pelvis: vertical Contact->Down->Passing->Up bounce + sway + twist + obliquity
    let pelvisY = 0.62 + Math.sin(t * 2.1) * 0.009;
    let pelvisX = 0;
    let pelvisYaw = 0;
    let pelvisRoll = 0;
    let torsoYaw = 0;
    let torsoRoll = Math.sin(t * 1.2) * 0.01;
    let torsoPitch = 0;
    if (moving) {
      const sr = THREE.MathUtils.clamp(speed / 7.5, 0.45, 1.1);
      pelvisY = 0.62 + Math.sin(phase * 2) * 0.044 * sr;
      pelvisX = Math.cos(phase) * 0.028;
      pelvisYaw = Math.sin(phase) * 0.095;
      pelvisRoll = Math.cos(phase) * 0.052;
      torsoYaw = -pelvisYaw * 1.5;
      torsoRoll = -pelvisRoll * 0.68;
      torsoPitch = 0.09 * sr;
    } else if (seated) {
      pelvisY = 0.62;
      torsoPitch = 0.03;
    }
    if (pelvisRef.current) {
      pelvisRef.current.position.y = THREE.MathUtils.lerp(pelvisRef.current.position.y, pelvisY, blend);
      pelvisRef.current.position.x = THREE.MathUtils.lerp(pelvisRef.current.position.x, pelvisX, blend);
      pelvisRef.current.rotation.y = THREE.MathUtils.lerp(pelvisRef.current.rotation.y, pelvisYaw, blend);
      pelvisRef.current.rotation.z = THREE.MathUtils.lerp(pelvisRef.current.rotation.z, pelvisRoll, blend);
    }
    if (upperRef.current) {
      upperRef.current.rotation.x = THREE.MathUtils.lerp(upperRef.current.rotation.x, torsoPitch, blend);
      upperRef.current.rotation.y = THREE.MathUtils.lerp(upperRef.current.rotation.y, torsoYaw, blend);
      upperRef.current.rotation.z = THREE.MathUtils.lerp(upperRef.current.rotation.z, torsoRoll, blend);
    }

    // Articulated Legs: Hip -> Knee -> Ankle (heel strike -> flat -> toe push-off!)
    if (
      leftLegRef.current &&
      rightLegRef.current &&
      leftKneeRef.current &&
      rightKneeRef.current &&
      leftAnkleRef.current &&
      rightAnkleRef.current
    ) {
      let lHip = 0;
      let rHip = 0;
      let lKnee = 0;
      let rKnee = 0;
      let lAnkle = 0;
      let rAnkle = 0;
      if (seated) {
        lHip = -1.4;
        rHip = -1.4;
        lKnee = 1.4;
        rKnee = 1.4;
      } else if (moving) {
        const lp = phase;
        const rp = phase + Math.PI;
        lHip = -Math.sin(lp) * 0.56;
        rHip = -Math.sin(rp) * 0.56;
        lKnee = Math.max(0.05, Math.sin(lp - 0.68) * 0.85) + Math.max(0, Math.sin(lp * 2) * 0.12);
        rKnee = Math.max(0.05, Math.sin(rp - 0.68) * 0.85) + Math.max(0, Math.sin(rp * 2) * 0.12);
        lAnkle = -Math.cos(lp) * 0.24;
        rAnkle = -Math.cos(rp) * 0.24;
      }
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, lHip, blend);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, rHip, blend);
      leftKneeRef.current.rotation.x = THREE.MathUtils.lerp(leftKneeRef.current.rotation.x, lKnee, blend);
      rightKneeRef.current.rotation.x = THREE.MathUtils.lerp(rightKneeRef.current.rotation.x, rKnee, blend);
      leftAnkleRef.current.rotation.x = THREE.MathUtils.lerp(leftAnkleRef.current.rotation.x, lAnkle, blend);
      rightAnkleRef.current.rotation.x = THREE.MathUtils.lerp(rightAnkleRef.current.rotation.x, rAnkle, blend);
    }

    // Articulated Arms: Shoulder -> Elbow (natural overlapping swing, seated rest, raised wave!)
    if (leftArmRef.current && rightArmRef.current && leftElbowRef.current && rightElbowRef.current) {
      let lX = Math.sin(t * 1.6) * 0.03;
      let rX = -Math.sin(t * 1.6) * 0.03;
      let lZ = 0.16;
      let rZ = -0.16;
      let lElb = -0.16;
      let rElb = -0.16;
      if (moving) {
        lX = Math.sin(phase) * 0.5;
        rX = Math.sin(phase + Math.PI) * 0.5;
        lElb = -0.4 - Math.max(0, -Math.sin(phase - 0.5)) * 0.36;
        rElb = -0.4 - Math.max(0, -Math.sin(phase + Math.PI - 0.5)) * 0.36;
        lZ = 0.18;
        rZ = -0.18;
      } else if (seated) {
        lX = -0.22;
        rX = -0.22;
        lElb = -0.9;
        rElb = -0.9;
        lZ = 0.14;
        rZ = -0.14;
      }
      if (handRaised) {
        const wave = Math.sin(t * 5.2) * 0.12;
        rX = -2.45;
        rZ = -0.22 + wave;
        rElb = -0.36 + Math.cos(t * 5.2) * 0.14;
      }
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lX, blend);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rX, blend);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lZ, blend);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rZ, blend);
      leftElbowRef.current.rotation.x = THREE.MathUtils.lerp(leftElbowRef.current.rotation.x, lElb, blend);
      rightElbowRef.current.rotation.x = THREE.MathUtils.lerp(rightElbowRef.current.rotation.x, rElb, blend);
    }

    // Head stabilizes cleanly counter to torso twist & pelvis roll
    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, moving ? -torsoYaw * 0.55 : 0, blend);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, moving ? -pelvisRoll * 0.36 : Math.sin(t * 1.4) * 0.025, blend);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, moving ? -0.04 : Math.sin(t * 1.1) * 0.018, blend);
    }

    // Smooth hinge-pivoted hemisphere eyelid blink (zero floating seam!)
    const bPhase = t % 3.8;
    const blink = bPhase > 3.62 ? Math.sin(((bPhase - 3.62) / 0.18) * Math.PI) : 0;
    const lidRot = -Math.PI * 0.52 + blink * 2.05;
    if (leftLidRef.current && rightLidRef.current) {
      leftLidRef.current.rotation.x = lidRot;
      rightLidRef.current.rotation.x = lidRot;
    }
  });

  const skin = "#F3C3A3";
  const blush = "#EB8F82";
  const hairMain = "#8D3E1F";
  const hairLight = "#AD5228";
  const hairDark = "#5E2613";
  const teeTrim = "#9CA3AF";
  const khaki = "#9E8B5B";
  const khakiPocket = "#8F7C4F";
  const sockWhite = "#E5E7EB";
  const maroon = "#6E1E2C";

  // Helper to keep legs articulated (hip -> knee -> ankle) & symmetrical
  const renderLeg = (
    side: -1 | 1,
    hipRef: React.RefObject<THREE.Group | null>,
    kneeRef: React.RefObject<THREE.Group | null>,
    ankleRef: React.RefObject<THREE.Group | null>
  ) => (
    <group ref={hipRef} position={[side * 0.112, 0, 0]}>
      {/* Cargo short leg */}
      <mesh position={[0, -0.115, 0]}>
        <cylinderGeometry args={[0.106, 0.098, 0.24, 16]} />
        <meshStandardMaterial color={khaki} roughness={0.82} />
      </mesh>
      {/* Short hem cuff */}
      <mesh position={[0, -0.232, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.024, 16]} />
        <meshStandardMaterial color="#8A784B" roughness={0.85} />
      </mesh>
      {/* Outer side flap cargo pocket */}
      <mesh position={[side * 0.101, -0.11, 0]}>
        <boxGeometry args={[0.026, 0.12, 0.096]} />
        <meshStandardMaterial color={khakiPocket} roughness={0.85} />
      </mesh>
      <mesh position={[side * 0.106, -0.06, 0]}>
        <boxGeometry args={[0.028, 0.036, 0.102]} />
        <meshStandardMaterial color={khaki} roughness={0.82} />
      </mesh>

      {/* Articulated knee pivot */}
      <group ref={kneeRef} position={[0, -0.255, 0]}>
        {/* Rounded knee joint sphere */}
        <mesh>
          <sphereGeometry args={[0.056, 12, 10]} />
          <meshStandardMaterial color={skin} roughness={0.62} />
        </mesh>
        {/* Bare lower leg skin */}
        <mesh position={[0, -0.08, 0]}>
          <capsuleGeometry args={[0.052, 0.11, 6, 12]} />
          <meshStandardMaterial color={skin} roughness={0.62} />
        </mesh>
        {/* White ribbed crew sock */}
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.058, 0.054, 0.135, 14]} />
          <meshStandardMaterial color={sockWhite} roughness={0.88} />
        </mesh>
        <mesh position={[0, -0.135, 0]}>
          <torusGeometry args={[0.057, 0.008, 8, 16]} />
          <meshStandardMaterial color="#D1D5DB" roughness={0.85} />
        </mesh>

        {/* Articulated ankle pivot for heel-to-toe roll (sole bottom flush at world y = 0) */}
        <group ref={ankleRef} position={[0, -0.307, 0]}>
          <group position={[0, 0, 0.045]}>
            {/* Chunky white rubber outsole */}
            <mesh position={[0, -0.038, 0.01]}>
              <boxGeometry args={[0.138, 0.04, 0.235]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
            </mesh>
            {/* Maroon mid-upper body */}
            <mesh position={[0, 0.006, -0.018]}>
              <boxGeometry args={[0.13, 0.072, 0.165]} />
              <meshStandardMaterial color={maroon} roughness={0.62} />
            </mesh>
            {/* White rounded front toe box */}
            <mesh position={[0, -0.004, 0.078]} scale={[1.0, 0.65, 1.15]}>
              <sphereGeometry args={[0.066, 14, 12]} />
              <meshStandardMaterial color="#F1F5F9" roughness={0.48} />
            </mesh>
            {/* White ankle collar & dark tongue */}
            <mesh position={[0, 0.042, -0.045]}>
              <cylinderGeometry args={[0.058, 0.062, 0.028, 12]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.044, 0.015]} rotation={[0.45, 0, 0]}>
              <boxGeometry args={[0.072, 0.048, 0.022]} />
              <meshStandardMaterial color="#475569" roughness={0.75} />
            </mesh>
            {/* White lace bars */}
            <mesh position={[0, 0.034, 0.038]} rotation={[0.3, 0, 0]}>
              <boxGeometry args={[0.068, 0.01, 0.014]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.022, 0.064]} rotation={[0.3, 0, 0]}>
              <boxGeometry args={[0.066, 0.01, 0.014]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );

  const renderArm = (
    side: -1 | 1,
    shoulderRef: React.RefObject<THREE.Group | null>,
    elbowRef: React.RefObject<THREE.Group | null>,
    hasWatch = false
  ) => (
    <group ref={shoulderRef} position={[side * 0.215, 0.38, 0]}>
      {/* Rounded deltoid shoulder cap */}
      <mesh>
        <sphereGeometry args={[0.064, 14, 12]} />
        <meshStandardMaterial color="#5CB43E" roughness={0.72} />
      </mesh>
      {/* Short green t-shirt sleeve */}
      <mesh position={[0, -0.055, 0]}>
        <cylinderGeometry args={[0.064, 0.074, 0.14, 14]} />
        <meshStandardMaterial color="#5CB43E" roughness={0.72} />
      </mesh>
      {/* Gray sleeve cuff trim */}
      <mesh position={[0, -0.125, 0]}>
        <cylinderGeometry args={[0.074, 0.074, 0.018, 14]} />
        <meshStandardMaterial color={teeTrim} roughness={0.68} />
      </mesh>
      {/* Upper skin arm */}
      <mesh position={[0, -0.165, 0]}>
        <capsuleGeometry args={[0.045, 0.06, 6, 12]} />
        <meshStandardMaterial color={skin} roughness={0.58} />
      </mesh>
      {/* Articulated elbow pivot */}
      <group ref={elbowRef} position={[0, -0.215, 0]}>
        <mesh>
          <sphereGeometry args={[0.044, 12, 10]} />
          <meshStandardMaterial color={skin} roughness={0.58} />
        </mesh>
        <mesh position={[0, -0.085, 0]}>
          <capsuleGeometry args={[0.042, 0.11, 6, 12]} />
          <meshStandardMaterial color={skin} roughness={0.58} />
        </mesh>
        {/* Left-wrist smartwatch (green strap + bright lime case matching reference) */}
        {hasWatch && (
          <group position={[0, -0.115, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.046, 0.012, 8, 18]} />
              <meshStandardMaterial color="#2D5F2A" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.046]}>
              <boxGeometry args={[0.046, 0.052, 0.022]} />
              <meshStandardMaterial color="#65D13D" roughness={0.32} metalness={0.25} />
            </mesh>
            <mesh position={[0, 0, 0.058]}>
              <boxGeometry args={[0.032, 0.038, 0.004]} />
              <meshBasicMaterial color="#0F172A" />
            </mesh>
          </group>
        )}
        {/* Cute hand + tiny thumb */}
        <mesh position={[0, -0.185, 0.005]} scale={[0.92, 1.15, 0.65]}>
          <sphereGeometry args={[0.052, 12, 12]} />
          <meshStandardMaterial color={skin} roughness={0.58} />
        </mesh>
        <mesh position={[-side * 0.038, -0.172, 0.025]} rotation={[0, 0, side * 0.65]}>
          <capsuleGeometry args={[0.014, 0.03, 5, 8]} />
          <meshStandardMaterial color={skin} roughness={0.58} />
        </mesh>
      </group>
    </group>
  );

  return (
    <group position={[0, seated ? -0.18 : 0, 0]}>
      {/* Articulated pelvis root (sway, twist, obliquity & bounce) */}
      <group ref={pelvisRef} position={[0, 0.62, 0]}>
        {/* Articulated legs (hip -> knee -> ankle) */}
        {renderLeg(1, leftLegRef, leftKneeRef, leftAnkleRef)}
        {renderLeg(-1, rightLegRef, rightKneeRef, rightAnkleRef)}

        {/* Cargo shorts pelvis */}
        <mesh position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.188, 0.212, 0.165, 20]} />
          <meshStandardMaterial color={khaki} roughness={0.82} />
        </mesh>

        {/* Upper torso counter-rotation container */}
        <group ref={upperRef} position={[0, 0.03, 0]}>
          {/* Grass-green t-shirt with crisp lightning-bolt CanvasTexture (rotated PI so u=0.5 faces +Z front chest) */}
          <mesh position={[0, 0.245, 0]} rotation={[0, Math.PI, 0]}>
            <cylinderGeometry args={[0.165, 0.194, 0.4, 24]} />
            <meshStandardMaterial map={shirtTex} roughness={0.74} />
          </mesh>
          {/* Bottom shirt hem rim */}
          <mesh position={[0, 0.055, 0]}>
            <cylinderGeometry args={[0.195, 0.198, 0.022, 24]} />
            <meshStandardMaterial color="#4A9631" roughness={0.78} />
          </mesh>
          {/* Gray crew-neck collar */}
          <mesh position={[0, 0.445, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.098, 0.018, 10, 22]} />
            <meshStandardMaterial color={teeTrim} roughness={0.68} />
          </mesh>

          {/* Arms (watch on boy's left wrist -> +X side!) */}
          {renderArm(1, leftArmRef, leftElbowRef, true)}
          {renderArm(-1, rightArmRef, rightElbowRef, false)}

          {/* Warm skin neck */}
          <mesh position={[0, 0.485, 0]}>
            <cylinderGeometry args={[0.068, 0.078, 0.11, 14]} />
            <meshStandardMaterial color={skin} roughness={0.58} />
          </mesh>

          {/* ── OVERSIZED PIXAR-STYLE HEAD & LAYERED SPIKY AUBURN HAIR ── */}
          <group ref={headRef} position={[0, 0.735, 0]}>
          {/* Main head oval */}
          <mesh scale={[1.05, 1.01, 0.96]}>
            <sphereGeometry args={[0.252, 28, 24]} />
            <meshStandardMaterial color={skin} roughness={0.55} />
          </mesh>

          {/* Rounded ears + inner pink tint */}
          {([-1, 1] as const).map((side) => (
            <group key={side} position={[side * 0.256, -0.018, -0.018]}>
              <mesh scale={[0.56, 0.92, 0.85]}>
                <sphereGeometry args={[0.072, 14, 12]} />
                <meshStandardMaterial color={skin} roughness={0.58} />
              </mesh>
              <mesh position={[0, 0, 0.025]} scale={[0.42, 0.64, 0.4]}>
                <sphereGeometry args={[0.048, 10, 10]} />
                <meshStandardMaterial color="#DE9D89" roughness={0.7} />
              </mesh>
            </group>
          ))}

          {/* Cute rounded peach-pink nose */}
          <mesh position={[0, -0.036, 0.24]} scale={[1.08, 0.82, 0.95]}>
            <sphereGeometry args={[0.04, 14, 12]} />
            <meshStandardMaterial color="#E69E86" roughness={0.48} />
          </mesh>

          {/* Soft rosy cheek blushes */}
          {([-1, 1] as const).map((side) => (
            <mesh key={`blush-${side}`} position={[side * 0.14, -0.056, 0.194]} rotation={[0.1, side * 0.52, 0]}>
              <circleGeometry args={[0.048, 14]} />
              <meshBasicMaterial color={blush} transparent opacity={0.32} />
            </mesh>
          ))}

          {/* Gentle warm smile */}
          <mesh position={[0, -0.112, 0.214]} rotation={[0.18, 0, Math.PI]}>
            <torusGeometry args={[0.054, 0.0085, 8, 18, Math.PI * 0.86]} />
            <meshStandardMaterial color="#8A4435" roughness={0.6} />
          </mesh>

          {/* Large expressive glossy green eyes + animated blinking eyelids */}
          {([-1, 1] as const).map((side) => (
            <group key={`eye-${side}`} position={[side * 0.095, 0.014, 0.2]}>
              <mesh rotation={[0, -Math.PI / 2, 0]}>
                <sphereGeometry args={[0.068, 20, 18]} />
                <meshStandardMaterial map={eyeTex} roughness={0.08} metalness={0.05} />
              </mesh>
              {/* Smooth hinge-pivoted hemisphere upper eyelid (zero floating seam!) */}
              <mesh
                ref={side === 1 ? leftLidRef : rightLidRef}
                position={[0, 0, 0]}
                rotation={[-Math.PI * 0.52, 0, 0]}
              >
                <sphereGeometry args={[0.0705, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                <meshStandardMaterial color={skin} roughness={0.56} />
              </mesh>
            </group>
          ))}

          {/* Expressive brown arched eyebrows */}
          {([-1, 1] as const).map((side) => (
            <mesh
              key={`brow-${side}`}
              position={[side * 0.098, 0.112, 0.21]}
              rotation={[0.08, side * 0.22, side * -0.18]}
            >
              <boxGeometry args={[0.086, 0.02, 0.022]} />
              <meshStandardMaterial color={hairDark} roughness={0.78} />
            </mesh>
          ))}

          {/* ── VOLUMINOUS SWEPT AUBURN-BROWN HAIR (full 360° coverage!) ── */}
          {/* Base crown shell */}
          <mesh position={[0, 0.052, -0.028]} scale={[1.11, 1.05, 1.08]}>
            <sphereGeometry args={[0.242, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color={hairMain} roughness={0.68} />
          </mesh>
          {/* Full back hair fill (looks great from behind in Close-Up!) */}
          <mesh position={[0, 0.01, -0.105]} scale={[1.04, 0.96, 0.85]}>
            <sphereGeometry args={[0.228, 18, 16]} />
            <meshStandardMaterial color={hairDark} roughness={0.72} />
          </mesh>
          {/* Swept sideburns framing ears */}
          <mesh position={[-0.228, 0.03, -0.02]} rotation={[0.1, 0, 0.18]}>
            <coneGeometry args={[0.072, 0.19, 10]} />
            <meshStandardMaterial color={hairDark} roughness={0.72} />
          </mesh>
          <mesh position={[0.228, 0.03, -0.02]} rotation={[0.1, 0, -0.18]}>
            <coneGeometry args={[0.072, 0.19, 10]} />
            <meshStandardMaterial color={hairDark} roughness={0.72} />
          </mesh>

          {/* Energetic swept-up front & crown hair spikes matching the reference silhouette */}
          {[
            // [x, y, z, rx, ry, rz, r, h, color]
            [-0.14, 0.23, 0.07, 0.25, 0.1, -0.58, 0.088, 0.28, hairMain],
            [-0.04, 0.29, 0.08, 0.34, 0.0, -0.68, 0.098, 0.32, hairLight],
            [0.09, 0.31, 0.05, 0.28, -0.15, -0.82, 0.102, 0.34, hairLight],
            [0.19, 0.27, 0.04, 0.18, -0.2, -1.04, 0.09, 0.31, hairMain],
            [0.24, 0.19, 0.01, 0.08, -0.15, -1.24, 0.075, 0.26, hairLight],
            // Forehead bangs sweeping right
            [-0.09, 0.18, 0.18, 1.05, 0.15, -0.45, 0.068, 0.19, hairDark],
            [0.03, 0.2, 0.18, 0.96, -0.12, -0.58, 0.074, 0.21, hairMain],
            // Mid/back crown tufts
            [-0.12, 0.26, -0.08, -0.35, 0.2, -0.42, 0.092, 0.28, hairDark],
            [0.02, 0.32, -0.07, -0.28, 0.0, -0.56, 0.1, 0.31, hairMain],
            [0.14, 0.28, -0.09, -0.3, -0.2, -0.78, 0.09, 0.28, hairDark],
            [-0.02, 0.15, -0.21, -0.95, 0.0, 0.0, 0.085, 0.22, hairDark],
          ].map(([x, y, z, rx, ry, rz, r, h, col], i) => (
            <mesh
              key={i}
              position={[x as number, y as number, z as number]}
              rotation={[rx as number, ry as number, rz as number]}
            >
              <coneGeometry args={[r as number, h as number, 9]} />
              <meshStandardMaterial color={col as string} roughness={0.64} />
            </mesh>
          ))}
        </group>
        </group>
      </group>
    </group>
  );
}
