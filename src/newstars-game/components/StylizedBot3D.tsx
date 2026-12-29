import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { AgentAppearanceConfig, AgentState } from "../types";

export interface StylizedBot3DProps {
  config: AgentAppearanceConfig;
  state: AgentState;
  walking: boolean;
  running?: boolean;
  talking?: boolean;
  attentive?: boolean;
  sittingAtDesk?: boolean;
  audienceSeated?: boolean;
  lookYawRef?: React.MutableRefObject<number>;
  speedRef?: React.MutableRefObject<number>;
  holdingProp?: "none" | "coffee";
  servingAction?: "none" | "brew" | "offer" | "cheer";
  enableLod?: boolean;
  seed?: number;
}

const eyeTexCache = new Map<string, THREE.CanvasTexture>();

function getStylizedEyeTexture(irisColor: string): THREE.CanvasTexture {
  const cached = eyeTexCache.get(irisColor);
  if (cached) return cached;
  const s = 256;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, s, s);
    const col = new THREE.Color(irisColor);
    const dark = col.clone().multiplyScalar(0.45).getStyle();
    const bright = col.clone().lerp(new THREE.Color("#FFFFFF"), 0.25).getStyle();
    const g = ctx.createRadialGradient(s / 2, s / 2, 16, s / 2, s / 2, 74);
    g.addColorStop(0, bright);
    g.addColorStop(0.58, irisColor);
    g.addColorStop(0.95, dark);
    g.addColorStop(1, "#0B0D12");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#090B0E";
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, 33, 0, Math.PI * 2);
    ctx.fill();
    // Dual glossy catchlights
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(s / 2 - 22, s / 2 - 24, 16, 12, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s / 2 + 22, s / 2 + 19, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  eyeTexCache.set(irisColor, tex);
  return tex;
}

function makeTechBeltTexture(accent: string): THREE.CanvasTexture {
  const w = 256;
  const h = 48;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#181C24";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#2D3340";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 4, w - 4, h - 8);
    // Glowing cyan tech telemetry symbols matching reference belt
    ctx.strokeStyle = "#22D3EE";
    ctx.fillStyle = "#22D3EE";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(92, 24, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(92, 24, 3, 0, Math.PI * 2);
    ctx.fill();
    // Wave glyph
    ctx.beginPath();
    ctx.moveTo(116, 26);
    ctx.lineTo(124, 14);
    ctx.lineTo(132, 33);
    ctx.lineTo(142, 16);
    ctx.lineTo(150, 26);
    ctx.stroke();
    // Micro accent pip
    ctx.fillStyle = accent;
    ctx.fillRect(166, 19, 10, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Reusable Pixar-inspired stylized 3D character renderer for all 13 AI employees.
 * Supports 7 distinct hairstyles, 5 tailored outfits (including the reference
 * tech-explorer utility jacket + cobalt hoodie + glowing crossbody belt + satchel
 * + copper cuffs + steel-blue boots), 6 accessories, facial expressions, blinking,
 * mouth talk pulse, smooth blended animations (idle, walk, run, sit/type, talk,
 * celebrate, alert), and distance-based LOD for fast rendering of 13+ bots.
 */
export default function StylizedBot3D({
  config,
  state,
  walking,
  running = false,
  talking = false,
  attentive = false,
  sittingAtDesk = false,
  audienceSeated = false,
  lookYawRef,
  speedRef,
  holdingProp = "none",
  servingAction = "none",
  enableLod = true,
  seed = 0,
}: StylizedBot3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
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
  const mouthRef = useRef<THREE.Mesh>(null);
  const worldPosVec = useRef(new THREE.Vector3());
  const gaitPhaseRef = useRef(seed * 0.73);

  const eyeTex = useMemo(() => getStylizedEyeTexture(config.eye_color), [config.eye_color]);
  const beltTex = useMemo(() => makeTechBeltTexture(config.accent_color), [config.accent_color]);
  useEffect(() => {
    return () => {
      beltTex.dispose();
    };
  }, [beltTex]);

  useFrame(({ clock, camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    const blend = 1 - Math.exp(-10 * dt);
    const t = clock.getElapsedTime() + seed * 1.37;

    // Distance-based LOD: simplify micro facial/head animation far from camera
    let highDetail = true;
    if (enableLod && rootRef.current) {
      rootRef.current.getWorldPosition(worldPosVec.current);
      highDetail = camera.position.distanceTo(worldPosVec.current) < 24;
    }

    // Integrated velocity-matched gait phase (prevents foot sliding & walk-to-stop snapping!)
    const asym = 1 + ((seed % 7) - 3) * 0.008;
    const rawSpeed = speedRef ? speedRef.current : walking ? (running ? 4.6 : 3.0) : 0;
    const clampedSpeed = walking ? Math.max(0.8, rawSpeed) : 0;
    if (walking) {
      // Stride frequency mathematically tracks ground speed: 3 m/s ≈ 6.9 rad/s, 4.8 m/s ≈ 11 rad/s
      gaitPhaseRef.current += dt * clampedSpeed * 2.35 * asym;
    }
    const phase = gaitPhaseRef.current;

    const isWorking = !walking && !audienceSeated && (state === "WORKING" || state === "TESTING" || state === "PLANNING" || state === "THINKING" || state === "IDLE");
    const isSitting = (sittingAtDesk || audienceSeated) && !walking;
    const isTyping = isSitting && !audienceSeated && state !== "IDLE";
    const isCelebrating = (state === "COMPLETED" && !walking && !isSitting) || servingAction === "cheer";
    const isAlert = state === "WAITING_FOR_APPROVAL" && !walking && !isSitting;
    const isTalking = talking || (!walking && !isSitting && (state === "COLLABORATING" || state === "IN_MEETING"));

    // ── Pelvis: Contact -> Down -> Passing -> Up vertical bounce, sway, twist & drop ──
    let targetBodyY = Math.sin(t * 2.0) * 0.01;
    let targetPelvisX = 0;
    let targetPelvisYaw = 0;
    let targetPelvisRoll = 0;
    let targetTorsoYaw = 0;
    let targetTorsoRoll = Math.sin(t * 1.1) * 0.012;
    let targetTorsoPitch = 0;

    if (walking) {
      const speedRatio = THREE.MathUtils.clamp(clampedSpeed / 4.5, 0.45, 1.2);
      const bob = running ? 0.056 : 0.036;
      // Double-frequency vertical wave: peaks on Passing, drops on Down/Contact
      targetBodyY = Math.sin(phase * 2) * bob * speedRatio;
      targetPelvisX = Math.cos(phase) * (running ? 0.022 : 0.03);
      targetPelvisYaw = Math.sin(phase) * (running ? 0.12 : 0.085);
      targetPelvisRoll = Math.cos(phase) * (running ? 0.06 : 0.048);
      // Natural shoulder counter-rotation opposite to pelvis
      targetTorsoYaw = -targetPelvisYaw * 1.48;
      targetTorsoRoll = -targetPelvisRoll * 0.68;
      targetTorsoPitch = running ? 0.16 : 0.065;
    } else if (isSitting) {
      targetBodyY = -0.165;
      targetTorsoPitch = isTyping ? 0.11 : 0.035;
      targetTorsoRoll = Math.sin(t * 1.3) * 0.015;
    } else if (isCelebrating) {
      targetBodyY = Math.abs(Math.sin(t * 5.6)) * 0.085;
      targetTorsoYaw = Math.sin(t * 3.0) * 0.08;
    } else if (isTalking) {
      targetTorsoYaw = Math.sin(t * 1.9) * 0.06;
      targetTorsoPitch = 0.025 + Math.sin(t * 2.6) * 0.018;
    }

    if (bodyRef.current) {
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetBodyY, blend);
    }
    if (pelvisRef.current) {
      pelvisRef.current.position.x = THREE.MathUtils.lerp(pelvisRef.current.position.x, targetPelvisX, blend);
      pelvisRef.current.rotation.y = THREE.MathUtils.lerp(pelvisRef.current.rotation.y, targetPelvisYaw, blend);
      pelvisRef.current.rotation.z = THREE.MathUtils.lerp(pelvisRef.current.rotation.z, targetPelvisRoll, blend);
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, targetTorsoPitch, blend);
      torsoRef.current.rotation.y = THREE.MathUtils.lerp(torsoRef.current.rotation.y, targetTorsoYaw, blend);
      torsoRef.current.rotation.z = THREE.MathUtils.lerp(torsoRef.current.rotation.z, targetTorsoRoll, blend);
    }

    // ── Legs: Hip -> Knee -> Ankle (Heel-Strike -> Flat Stance -> Toe Push-Off) ──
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
      if (walking) {
        const stride = running ? 0.68 : 0.48;
        const kneeAmp = running ? 0.98 : 0.72;
        const lp = phase;
        const rp = phase + Math.PI;
        lHip = -Math.sin(lp) * stride;
        rHip = -Math.sin(rp) * stride;
        lKnee = Math.max(0.04, Math.sin(lp - 0.68) * kneeAmp) + Math.max(0, Math.sin(lp * 2) * 0.12);
        rKnee = Math.max(0.04, Math.sin(rp - 0.68) * kneeAmp) + Math.max(0, Math.sin(rp * 2) * 0.12);
        // Dorsiflex (toes up) on heel strike forward, plantarflex (toes down) on push-off
        lAnkle = -Math.cos(lp) * (running ? 0.28 : 0.2);
        rAnkle = -Math.cos(rp) * (running ? 0.28 : 0.2);
      } else if (isSitting) {
        lHip = -1.42;
        rHip = -1.42;
        lKnee = 1.42;
        rKnee = 1.42;
      }
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, lHip, blend);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, rHip, blend);
      leftKneeRef.current.rotation.x = THREE.MathUtils.lerp(leftKneeRef.current.rotation.x, lKnee, blend);
      rightKneeRef.current.rotation.x = THREE.MathUtils.lerp(rightKneeRef.current.rotation.x, rKnee, blend);
      leftAnkleRef.current.rotation.x = THREE.MathUtils.lerp(leftAnkleRef.current.rotation.x, lAnkle, blend);
      rightAnkleRef.current.rotation.x = THREE.MathUtils.lerp(rightAnkleRef.current.rotation.x, rAnkle, blend);
    }

    // ── Arms: Shoulder -> Elbow (Overlapping Action Pendulum, Natural Typing & Talking!) ──
    if (leftArmRef.current && rightArmRef.current && leftElbowRef.current && rightElbowRef.current) {
      let lX = 0;
      let rX = 0;
      let lZ = 0.14;
      let rZ = -0.14;
      let lElb = -0.16;
      let rElb = -0.16;
      if (walking) {
        const armAmp = running ? 0.64 : 0.44;
        const elbowBase = running ? 0.88 : 0.34;
        const elbowLag = running ? 0.42 : 0.32;
        lX = Math.sin(phase) * armAmp;
        rX = Math.sin(phase + Math.PI) * armAmp;
        lElb = -elbowBase - Math.max(0, -Math.sin(phase - 0.5)) * elbowLag;
        rElb = -elbowBase - Math.max(0, -Math.sin(phase + Math.PI - 0.5)) * elbowLag;
        lZ = 0.16;
        rZ = -0.16;
      } else if (isTyping) {
        // Real seated typing posture: slight upper-arm forward + deep bent elbows over keyboard!
        lX = -0.34 + Math.sin(t * 11) * 0.04;
        rX = -0.34 + Math.cos(t * 11.6) * 0.04;
        lElb = -1.06 + Math.sin(t * 16) * 0.09;
        rElb = -1.06 + Math.cos(t * 15.5) * 0.09;
        lZ = 0.1;
        rZ = -0.1;
      } else if (isSitting) {
        // Relaxed audience/desk rest with naturally bent elbows near lap
        lX = -0.22 + Math.sin(t * 1.4) * 0.02;
        rX = -0.22 + Math.cos(t * 1.5) * 0.02;
        lElb = -0.92;
        rElb = -0.92;
        lZ = 0.14;
        rZ = -0.14;
      } else if (isTalking) {
        // Expressive human speech gestures driven mainly from elbows with phase lag
        lX = -0.26 + Math.sin(t * 3.1) * 0.14;
        rX = -0.38 + Math.cos(t * 3.6) * 0.18;
        lElb = -0.68 - Math.abs(Math.sin(t * 3.4 - 0.4)) * 0.4;
        rElb = -0.78 - Math.abs(Math.cos(t * 3.8 - 0.4)) * 0.42;
        lZ = 0.22 + Math.sin(t * 2.2) * 0.06;
        rZ = -0.22 - Math.cos(t * 2.5) * 0.06;
      } else if (attentive) {
        // Friendly attentive greeting stance (gentle welcoming hand lift, no frantic talking before chat opens)
        lX = Math.sin(t * 1.4) * 0.03;
        rX = -0.24 + Math.sin(t * 2.2) * 0.05;
        lElb = -0.22;
        rElb = -0.48 + Math.cos(t * 2.2) * 0.06;
        lZ = 0.15;
        rZ = -0.18;
      } else if (isCelebrating) {
        lX = -2.2 + Math.sin(t * 6.5) * 0.18;
        rX = -2.2 + Math.cos(t * 6.5) * 0.18;
        lElb = -0.32;
        rElb = -0.32;
        lZ = 0.34;
        rZ = -0.34;
      } else if (isAlert) {
        rX = -1.45 + Math.sin(t * 4) * 0.1;
        rElb = -0.58 + Math.sin(t * 5) * 0.14;
        rZ = -0.26;
      } else if (isWorking) {
        lX = Math.sin(t * 1.6) * 0.03;
        rX = -Math.sin(t * 1.6) * 0.03;
        lElb = -0.18;
        rElb = -0.18;
      }
      if (servingAction === "brew") {
        // Reaching cleanly into the espresso machine controls while pulling a fresh shot
        rX = -0.95 + Math.sin(t * 6) * 0.08;
        rElb = -0.58 + Math.cos(t * 6) * 0.08;
        rZ = -0.14;
        lX = -0.35;
        lElb = -0.78;
      } else if (servingAction === "offer") {
        // Extend steaming espresso mug straight forward toward the founder!
        rX = -1.12;
        rElb = -0.34;
        rZ = -0.06;
        lX = -0.22;
        lElb = -0.5;
      } else if (holdingProp === "coffee") {
        // Steady carry while walking the hot espresso over
        rX = -0.52;
        rElb = -1.04;
        rZ = -0.12;
      }
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lX, blend);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rX, blend);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lZ, blend);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rZ, blend);
      leftElbowRef.current.rotation.x = THREE.MathUtils.lerp(leftElbowRef.current.rotation.x, lElb, blend);
      rightElbowRef.current.rotation.x = THREE.MathUtils.lerp(rightElbowRef.current.rotation.x, rElb, blend);
    }

    // ── Head Counter-Stabilization, Eye-Contact Tracking, Hinge Blink & Talk Mouth ──
    if (highDetail) {
      if (headRef.current) {
        const nod = isTalking
          ? Math.sin(t * 4.2) * 0.06
          : attentive
            ? Math.sin(t * 1.9) * 0.04
            : isTyping
              ? 0.1
              : walking
                ? -0.025 + Math.cos(phase * 2) * 0.02
                : Math.sin(t * 1.1) * 0.02;
        const stabYaw = walking ? -targetTorsoYaw * 0.56 : 0;
        const stabRoll = walking ? -targetPelvisRoll * 0.38 : Math.sin(t * 0.9) * 0.02;
        const lookY = lookYawRef && !walking && !isTyping ? THREE.MathUtils.clamp(lookYawRef.current, -0.52, 0.52) : stabYaw;
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, nod, blend);
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, lookY, blend);
        headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, isTalking ? Math.cos(t * 2.4) * 0.045 : stabRoll, blend);
      }
      const blinkPhase = t % 4.1;
      const blink = blinkPhase > 3.92 ? Math.sin(((blinkPhase - 3.92) / 0.18) * Math.PI) : 0;
      const lidRot = -Math.PI * 0.52 + blink * 2.05;
      if (leftLidRef.current && rightLidRef.current) {
        leftLidRef.current.rotation.x = lidRot;
        rightLidRef.current.rotation.x = lidRot;
      }
      if (mouthRef.current) {
        const talkOpen = isTalking ? 1 + Math.abs(Math.sin(t * 11)) * 0.95 : 1;
        mouthRef.current.scale.y = THREE.MathUtils.lerp(mouthRef.current.scale.y, talkOpen, 0.3);
      }
    }
  });

  const isUtility = config.outfit_style === "utility_hoodie";
  const isBlazer = config.outfit_style === "executive_blazer";
  const isCardigan = config.outfit_style === "cardigan_blouse";
  const isTechwear = config.outfit_style === "techwear_cropped";
  const pantsColor = isUtility ? "#181C24" : isBlazer ? "#1E293B" : isCardigan ? "#334155" : "#27272A";
  const shoeColor = isUtility ? "#2D5F82" : isBlazer ? "#111827" : isTechwear ? "#F1F5F9" : "#374151";
  const browTilt =
    config.expression === "focused"
      ? 0.16
      : config.expression === "cheerful"
        ? -0.14
        : config.expression === "curious"
          ? -0.06
          : 0.05;

  const renderHair = () => {
    const c = config.hair_color;
    const cHi = new THREE.Color(c).lerp(new THREE.Color("#FFFFFF"), 0.16).getStyle();
    const cDk = new THREE.Color(c).multiplyScalar(0.7).getStyle();

    if (config.hair_style === "locs_swept") {
      // Reference boy's signature voluminous swept twisted locs!
      return (
        <group>
          <mesh position={[0, 0.065, -0.03]} scale={[1.08, 0.96, 1.05]}>
            <sphereGeometry args={[0.218, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color={cDk} roughness={0.78} />
          </mesh>
          {/* Tapered fade sides & back */}
          <mesh position={[0, 0.0, -0.085]} scale={[0.98, 0.88, 0.8]}>
            <sphereGeometry args={[0.2, 16, 14]} />
            <meshStandardMaterial color={cDk} roughness={0.85} />
          </mesh>
          {[
            [-0.12, 0.25, 0.09, 0.45, 0.1, 0.48, 0.044, 0.2],
            [-0.04, 0.29, 0.11, 0.52, 0.0, 0.25, 0.048, 0.23],
            [0.05, 0.3, 0.1, 0.5, -0.15, 0.08, 0.05, 0.24],
            [0.14, 0.27, 0.07, 0.42, -0.25, -0.25, 0.046, 0.22],
            [-0.16, 0.22, -0.02, 0.05, 0.2, 0.72, 0.046, 0.21],
            [-0.06, 0.32, -0.01, -0.08, 0.0, 0.36, 0.052, 0.25],
            [0.06, 0.32, -0.03, -0.15, -0.1, -0.12, 0.05, 0.24],
            [0.16, 0.25, -0.04, -0.1, -0.2, -0.58, 0.046, 0.21],
            [-0.08, 0.24, -0.13, -0.68, 0.1, 0.28, 0.046, 0.2],
            [0.06, 0.25, -0.13, -0.72, -0.1, -0.2, 0.046, 0.2],
          ].map(([x, y, z, rx, ry, rz, r, l], i) => (
            <mesh key={i} position={[x, y, z]} rotation={[rx, ry, rz]}>
              <capsuleGeometry args={[r, l, 6, 10]} />
              <meshStandardMaterial color={i % 2 === 0 ? c : cHi} roughness={0.76} />
            </mesh>
          ))}
        </group>
      );
    }

    if (config.hair_style === "wavy_bob") {
      return (
        <group>
          <mesh position={[0, 0.05, -0.03]} scale={[1.14, 1.04, 1.1]}>
            <sphereGeometry args={[0.225, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={c} roughness={0.62} />
          </mesh>
          <mesh position={[-0.185, -0.08, -0.02]} rotation={[0.05, 0, 0.12]}>
            <capsuleGeometry args={[0.075, 0.2, 8, 12]} />
            <meshStandardMaterial color={c} roughness={0.6} />
          </mesh>
          <mesh position={[0.185, -0.08, -0.02]} rotation={[0.05, 0, -0.12]}>
            <capsuleGeometry args={[0.075, 0.2, 8, 12]} />
            <meshStandardMaterial color={cHi} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.08, -0.13]} scale={[1.25, 1.05, 0.65]}>
            <sphereGeometry args={[0.16, 18, 14]} />
            <meshStandardMaterial color={cDk} roughness={0.66} />
          </mesh>
        </group>
      );
    }

    if (config.hair_style === "ponytail_high") {
      return (
        <group>
          <mesh position={[0, 0.06, -0.02]} scale={[1.09, 0.98, 1.05]}>
            <sphereGeometry args={[0.22, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color={c} roughness={0.62} />
          </mesh>
          {/* Scrunchie + sweeping high ponytail */}
          <mesh position={[0, 0.17, -0.19]} rotation={[0.6, 0, 0]}>
            <torusGeometry args={[0.055, 0.018, 8, 16]} />
            <meshStandardMaterial color={config.accent_color} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.05, -0.27]} rotation={[0.45, 0, 0]}>
            <capsuleGeometry args={[0.064, 0.28, 8, 12]} />
            <meshStandardMaterial color={cHi} roughness={0.62} />
          </mesh>
        </group>
      );
    }

    if (config.hair_style === "space_buns") {
      return (
        <group>
          <mesh position={[0, 0.06, -0.02]} scale={[1.08, 0.98, 1.04]}>
            <sphereGeometry args={[0.22, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={c} roughness={0.65} />
          </mesh>
          <mesh position={[-0.19, 0.24, -0.03]}>
            <sphereGeometry args={[0.095, 16, 14]} />
            <meshStandardMaterial color={cHi} roughness={0.65} />
          </mesh>
          <mesh position={[0.19, 0.24, -0.03]}>
            <sphereGeometry args={[0.095, 16, 14]} />
            <meshStandardMaterial color={cHi} roughness={0.65} />
          </mesh>
        </group>
      );
    }

    if (config.hair_style === "spiky_swept") {
      return (
        <group>
          <mesh position={[0, 0.055, -0.03]} scale={[1.08, 0.98, 1.04]}>
            <sphereGeometry args={[0.218, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={cDk} roughness={0.68} />
          </mesh>
          {[
            [-0.08, 0.25, 0.06, 0.3, 0, -0.5, 0.072, 0.22],
            [0.04, 0.28, 0.05, 0.25, 0, -0.68, 0.082, 0.25],
            [0.14, 0.23, 0.02, 0.15, 0, -0.95, 0.07, 0.22],
            [0, 0.25, -0.08, -0.32, 0, -0.45, 0.078, 0.22],
          ].map(([x, y, z, rx, ry, rz, r, h], i) => (
            <mesh key={i} position={[x, y, z]} rotation={[rx, ry, rz]}>
              <coneGeometry args={[r, h, 8]} />
              <meshStandardMaterial color={i % 2 === 0 ? c : cHi} roughness={0.64} />
            </mesh>
          ))}
        </group>
      );
    }

    if (config.hair_style === "curly_crop") {
      return (
        <group>
          {[
            [0, 0.2, 0],
            [-0.11, 0.19, 0.06],
            [0.11, 0.19, 0.06],
            [-0.14, 0.14, -0.06],
            [0.14, 0.14, -0.06],
            [0, 0.22, -0.09],
            [-0.08, 0.18, 0.14],
            [0.08, 0.18, 0.14],
          ].map(([x, y, z], i) => (
            <mesh key={i} position={[x, y, z]}>
              <sphereGeometry args={[0.095, 12, 10]} />
              <meshStandardMaterial color={i % 2 === 0 ? c : cHi} roughness={0.85} />
            </mesh>
          ))}
        </group>
      );
    }

    // fade_short (clean neat architectural fade)
    return (
      <group>
        <mesh position={[0, 0.065, -0.025]} scale={[1.06, 0.96, 1.03]}>
          <sphereGeometry args={[0.214, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          <meshStandardMaterial color={c} roughness={0.78} />
        </mesh>
        <mesh position={[0.02, 0.21, 0.08]} rotation={[0.2, 0, -0.22]}>
          <boxGeometry args={[0.24, 0.06, 0.18]} />
          <meshStandardMaterial color={cHi} roughness={0.72} />
        </mesh>
      </group>
    );
  };

  const renderAccessory = () => {
    if (config.accessory === "smart_glasses") {
      // Reference iridescent cyan translucent smart glasses (cleared in front of eyeballs!)
      return (
        <group position={[0, 0.014, 0.242]}>
          {[-0.085, 0.085].map((gx) => (
            <group key={gx} position={[gx, 0, 0]}>
              <mesh>
                <boxGeometry args={[0.125, 0.088, 0.016]} />
                <meshStandardMaterial
                  color="#67E8F9"
                  emissive="#38BDF8"
                  emissiveIntensity={0.28}
                  transparent
                  opacity={0.3}
                  roughness={0.08}
                  metalness={0.65}
                />
              </mesh>
              <mesh position={[0, 0.044, 0]}>
                <boxGeometry args={[0.132, 0.016, 0.022]} />
                <meshStandardMaterial color="#38BDF8" emissive="#22D3EE" emissiveIntensity={0.45} roughness={0.25} metalness={0.7} />
              </mesh>
              <mesh position={[0, -0.044, 0]}>
                <boxGeometry args={[0.128, 0.012, 0.02]} />
                <meshStandardMaterial color="#C084FC" emissive="#A855F7" emissiveIntensity={0.35} roughness={0.28} metalness={0.6} />
              </mesh>
            </group>
          ))}
          {/* Bridge & side arms */}
          <mesh position={[0, 0.016, 0.004]}>
            <boxGeometry args={[0.048, 0.014, 0.016]} />
            <meshStandardMaterial color="#67E8F9" roughness={0.25} metalness={0.7} />
          </mesh>
          <mesh position={[-0.155, 0.012, -0.105]}>
            <boxGeometry args={[0.014, 0.016, 0.21]} />
            <meshStandardMaterial color="#38BDF8" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh position={[0.155, 0.012, -0.105]}>
            <boxGeometry args={[0.014, 0.016, 0.21]} />
            <meshStandardMaterial color="#38BDF8" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
      );
    }

    if (config.accessory === "round_glasses") {
      // Positioned clear in front of eyeballs (z=0.242) with clean temple arms
      return (
        <group position={[0, 0.014, 0.242]}>
          {[-0.084, 0.084].map((gx) => (
            <mesh key={gx} position={[gx, 0, 0]}>
              <torusGeometry args={[0.06, 0.008, 10, 24]} />
              <meshStandardMaterial color="#451A03" roughness={0.32} metalness={0.55} />
            </mesh>
          ))}
          <mesh position={[0, 0.012, 0]}>
            <boxGeometry args={[0.052, 0.01, 0.01]} />
            <meshStandardMaterial color="#451A03" roughness={0.32} metalness={0.55} />
          </mesh>
          <mesh position={[-0.146, 0.008, -0.1]}>
            <boxGeometry args={[0.01, 0.012, 0.2]} />
            <meshStandardMaterial color="#451A03" roughness={0.32} metalness={0.55} />
          </mesh>
          <mesh position={[0.146, 0.008, -0.1]}>
            <boxGeometry args={[0.01, 0.012, 0.2]} />
            <meshStandardMaterial color="#451A03" roughness={0.32} metalness={0.55} />
          </mesh>
        </group>
      );
    }

    if (config.accessory === "wire_glasses") {
      return (
        <group position={[0, 0.014, 0.242]}>
          {[-0.084, 0.084].map((gx) => (
            <group key={gx} position={[gx, 0, 0]}>
              <mesh>
                <boxGeometry args={[0.114, 0.068, 0.008]} />
                <meshStandardMaterial color="#CBD5E1" transparent opacity={0.22} roughness={0.1} metalness={0.85} />
              </mesh>
              <mesh position={[0, 0.034, 0]}>
                <boxGeometry args={[0.118, 0.008, 0.012]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.014, 0.005]}>
            <boxGeometry args={[0.054, 0.008, 0.008]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      );
    }

    if (config.accessory === "ar_headset") {
      return (
        <group>
          <mesh position={[0, 0.14, -0.02]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.23, 0.016, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.82} />
          </mesh>
          <mesh position={[-0.228, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.036, 14]} />
            <meshStandardMaterial color={config.accent_color} roughness={0.35} metalness={0.55} />
          </mesh>
          <mesh position={[0.228, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.036, 14]} />
            <meshStandardMaterial color={config.accent_color} roughness={0.35} metalness={0.55} />
          </mesh>
          {/* Sleek mic boom */}
          <mesh position={[0.15, -0.08, 0.18]} rotation={[0.1, -0.5, 1.35]}>
            <cylinderGeometry args={[0.007, 0.007, 0.18, 8]} />
            <meshStandardMaterial color="#27272A" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      );
    }

    if (config.accessory === "beret_cap") {
      return (
        <group position={[0.04, 0.24, -0.02]} rotation={[0.1, 0, -0.22]}>
          <mesh scale={[1.18, 0.36, 1.1]}>
            <sphereGeometry args={[0.21, 18, 12]} />
            <meshStandardMaterial color={config.accent_color} roughness={0.82} />
          </mesh>
        </group>
      );
    }

    return null;
  };

  return (
    <group ref={rootRef} scale={[config.width_scale, config.height_scale, config.width_scale]}>
      <group ref={bodyRef}>
        {/* ── PELVIS ROOT (sway, axial twist & obliquity cascade naturally to legs and spine!) ── */}
        <group ref={pelvisRef} position={[0, 0.64, 0]}>
          {/* ── LEGS (Hip -> Knee -> Ankle -> Rugged Boots/Sneakers flush at world y = 0) ── */}
          {([-1, 1] as const).map((side) => (
            <group
              key={side}
              ref={side === 1 ? leftLegRef : rightLegRef}
              position={[side * 0.115, 0, 0]}
            >
              {/* Upper thigh / cargo jogger */}
              <mesh position={[0, -0.145, 0]}>
                <cylinderGeometry args={[0.098, 0.086, 0.29, 14]} />
                <meshStandardMaterial color={pantsColor} roughness={0.84} />
              </mesh>
              {/* Side cargo thigh pocket */}
              <mesh position={[side * 0.092, -0.15, 0]}>
                <boxGeometry args={[0.028, 0.13, 0.096]} />
                <meshStandardMaterial color={isUtility ? "#11151C" : pantsColor} roughness={0.86} />
              </mesh>
              {/* Rounded knee cap joint + Knee pivot */}
              <group ref={side === 1 ? leftKneeRef : rightKneeRef} position={[0, -0.28, 0]}>
                <mesh>
                  <sphereGeometry args={[0.082, 12, 10]} />
                  <meshStandardMaterial color={pantsColor} roughness={0.84} />
                </mesh>
                <mesh position={[0, -0.145, 0]}>
                  <cylinderGeometry args={[0.082, 0.068, 0.28, 14]} />
                  <meshStandardMaterial color={pantsColor} roughness={0.84} />
                </mesh>
                {/* Ankle pivot for realistic heel-strike -> flat -> toe push-off roll */}
                <group ref={side === 1 ? leftAnkleRef : rightAnkleRef} position={[0, -0.295, 0]}>
                  <group position={[0, 0, 0.042]}>
                    <mesh position={[0, -0.042, 0.01]}>
                      <boxGeometry args={[0.14, 0.044, 0.24]} />
                      <meshStandardMaterial color={isUtility ? "#1B3F59" : "#F1F5F9"} roughness={0.62} />
                    </mesh>
                    <mesh position={[0, 0.012, -0.012]}>
                      <boxGeometry args={[0.132, 0.095, 0.175]} />
                      <meshStandardMaterial color={shoeColor} roughness={0.6} />
                    </mesh>
                    <mesh position={[0, -0.008, 0.075]} scale={[1.0, 0.68, 1.1]}>
                      <sphereGeometry args={[0.068, 12, 10]} />
                      <meshStandardMaterial color={shoeColor} roughness={0.56} />
                    </mesh>
                    <mesh position={[0, 0.036, 0.04]} rotation={[0.35, 0, 0]}>
                      <boxGeometry args={[0.072, 0.012, 0.016]} />
                      <meshStandardMaterial color={isUtility ? "#0F172A" : "#FFFFFF"} />
                    </mesh>
                    <mesh position={[0, 0.018, 0.068]} rotation={[0.35, 0, 0]}>
                      <boxGeometry args={[0.072, 0.012, 0.016]} />
                      <meshStandardMaterial color={isUtility ? "#0F172A" : "#FFFFFF"} />
                    </mesh>
                  </group>
                </group>
              </group>
            </group>
          ))}

          {/* ── PELVIS / WAIST ── */}
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.185, 0.198, 0.15, 18]} />
            <meshStandardMaterial color={pantsColor} roughness={0.84} />
          </mesh>

          {/* ── UPPER TORSO / SPINE (counter-rotates opposite pelvis!) ── */}
          <group ref={torsoRef} position={[0, 0.06, 0]}>
            {/* ── TORSO & TAILORED OUTFIT LAYERS ── */}
            <group position={[0, 0.2, 0]}>
          {/* Inner shirt / cobalt hoodie / blouse */}
          <mesh>
            <cylinderGeometry args={[0.168, 0.188, 0.42, 20]} />
            <meshStandardMaterial
              color={isUtility || isBlazer || isCardigan ? config.secondary_color : config.outfit_color}
              roughness={0.76}
            />
          </mesh>

          {/* Outer Utility Jacket / Blazer / Cardigan side panels (rounded edges wrapping cleanly outside inner shirt) */}
          {(isUtility || isBlazer || isCardigan) && (
            <>
              <mesh position={[-0.098, 0.005, 0.032]} scale={[0.98, 1, 1.32]}>
                <capsuleGeometry args={[0.122, 0.21, 8, 14]} />
                <meshStandardMaterial color={config.outfit_color} roughness={0.72} />
              </mesh>
              <mesh position={[0.098, 0.005, 0.032]} scale={[0.98, 1, 1.32]}>
                <capsuleGeometry args={[0.122, 0.21, 8, 14]} />
                <meshStandardMaterial color={config.outfit_color} roughness={0.72} />
              </mesh>
              <mesh position={[0, 0.008, -0.042]} scale={[1.18, 1, 0.88]}>
                <cylinderGeometry args={[0.168, 0.182, 0.39, 18]} />
                <meshStandardMaterial color={config.outfit_color} roughness={0.74} />
              </mesh>
            </>
          )}

          {/* Reference signature orange/accent zipper piping + chest/waist utility pockets */}
          {isUtility && (
            <>
              <mesh position={[-0.032, 0.01, 0.204]}>
                <boxGeometry args={[0.016, 0.38, 0.012]} />
                <meshStandardMaterial color={config.accent_color} emissive={config.accent_color} emissiveIntensity={0.22} />
              </mesh>
              <mesh position={[0.032, 0.01, 0.204]}>
                <boxGeometry args={[0.016, 0.38, 0.012]} />
                <meshStandardMaterial color={config.accent_color} emissive={config.accent_color} emissiveIntensity={0.22} />
              </mesh>
              {/* Shoulder piping */}
              <mesh position={[0, 0.214, 0.06]}>
                <boxGeometry args={[0.38, 0.018, 0.14]} />
                <meshStandardMaterial color={config.accent_color} />
              </mesh>
              {/* 4 utility jacket pockets */}
              {[-0.125, 0.125].map((px) => (
                <group key={px}>
                  <mesh position={[px, 0.08, 0.202]}>
                    <boxGeometry args={[0.09, 0.088, 0.022]} />
                    <meshStandardMaterial color="#252A33" roughness={0.8} />
                  </mesh>
                  <mesh position={[px, -0.065, 0.202]}>
                    <boxGeometry args={[0.092, 0.096, 0.024]} />
                    <meshStandardMaterial color="#252A33" roughness={0.8} />
                  </mesh>
                </group>
              ))}
              {/* Cobalt Hoodie Cowl around neck */}
              <mesh position={[0, 0.225, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.145, 0.044, 10, 22]} />
                <meshStandardMaterial color={config.secondary_color} roughness={0.82} />
              </mesh>
              {/* Diagonal glowing crossbody tech belt + brown leather satchel pouch! */}
              <mesh position={[0.01, -0.14, 0.03]} rotation={[0.08, 0, -0.34]}>
                <boxGeometry args={[0.42, 0.068, 0.38]} />
                <meshStandardMaterial map={beltTex} emissive="#22D3EE" emissiveMap={beltTex} emissiveIntensity={0.38} roughness={0.55} />
              </mesh>
              <group position={[0.215, -0.2, 0.06]} rotation={[0, 0.25, -0.08]}>
                <mesh>
                  <boxGeometry args={[0.095, 0.15, 0.14]} />
                  <meshStandardMaterial color="#7C4A26" roughness={0.72} />
                </mesh>
                <mesh position={[0.012, 0.036, 0]}>
                  <boxGeometry args={[0.102, 0.056, 0.148]} />
                  <meshStandardMaterial color="#8B552E" roughness={0.68} />
                </mesh>
              </group>
            </>
          )}

          {/* Cropped techwear neon trim */}
          {isTechwear && (
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.194, 0.198, 0.034, 20]} />
              <meshBasicMaterial color={config.accent_color} />
            </mesh>
          )}

          {/* ID Lanyard badge */}
          {config.accessory === "lanyard_id" && (
            <group position={[0, -0.02, 0.195]}>
              <mesh position={[0, 0.1, 0]}>
                <boxGeometry args={[0.016, 0.2, 0.008]} />
                <meshStandardMaterial color={config.accent_color} />
              </mesh>
              <mesh position={[0, -0.02, 0.006]}>
                <boxGeometry args={[0.072, 0.095, 0.01]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
              </mesh>
            </group>
          )}
        </group>

        {/* ── ARMS (Shoulder -> Elbow -> Forearm -> Hand for real bent-elbow gait, typing & speech!) ── */}
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            ref={side === 1 ? leftArmRef : rightArmRef}
            position={[side * 0.242, 0.345, 0]}
          >
            {/* Rounded shoulder deltoid cap */}
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[0.072, 14, 12]} />
              <meshStandardMaterial color={config.outfit_color} roughness={0.76} />
            </mesh>
            {/* Rolled jacket upper sleeve */}
            <mesh position={[0, -0.095, 0]}>
              <cylinderGeometry args={[0.064, 0.072, 0.2, 14]} />
              <meshStandardMaterial color={config.outfit_color} roughness={0.76} />
            </mesh>
            {/* Cuff accent */}
            <mesh position={[0, -0.196, 0]}>
              <cylinderGeometry args={[0.074, 0.074, 0.024, 14]} />
              <meshStandardMaterial color={config.accent_color} roughness={0.5} />
            </mesh>
            {/* Articulated elbow pivot */}
            <group ref={side === 1 ? leftElbowRef : rightElbowRef} position={[0, -0.206, 0]}>
              <mesh>
                <sphereGeometry args={[0.048, 12, 10]} />
                <meshStandardMaterial color={config.skin_tone} roughness={0.58} />
              </mesh>
              {/* Forearm skin */}
              <mesh position={[0, -0.09, 0]}>
                <capsuleGeometry args={[0.042, 0.14, 6, 12]} />
                <meshStandardMaterial color={config.skin_tone} roughness={0.58} />
              </mesh>
              {/* Reference chunky copper/bronze wrist cuffs */}
              {isUtility && (
                <mesh position={[0, -0.135, 0]}>
                  <cylinderGeometry args={[0.056, 0.056, 0.054, 14]} />
                  <meshStandardMaterial color="#B86B35" roughness={0.35} metalness={0.72} />
                </mesh>
              )}
              {/* Hand + thumb */}
              <mesh position={[0, -0.21, 0.004]} scale={[0.92, 1.12, 0.68]}>
                <sphereGeometry args={[0.052, 12, 10]} />
                <meshStandardMaterial color={config.skin_tone} roughness={0.58} />
              </mesh>
              {/* Steaming espresso cup carried/handed off by the bot (right hand) */}
              {side === -1 && holdingProp === "coffee" && (
                <group position={[0, -0.21, 0.085]} rotation={[1.18, 0, 0]}>
                  <mesh>
                    <cylinderGeometry args={[0.044, 0.038, 0.1, 14]} />
                    <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
                  </mesh>
                  <mesh position={[0, -0.004, 0]}>
                    <cylinderGeometry args={[0.0445, 0.0425, 0.042, 14]} />
                    <meshStandardMaterial color="#D97706" roughness={0.78} />
                  </mesh>
                  <mesh position={[0, 0.046, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.038, 12]} />
                    <meshStandardMaterial color="#3B2314" roughness={0.3} />
                  </mesh>
                  <mesh position={[0, 0.095, 0]}>
                    <sphereGeometry args={[0.022, 8, 8]} />
                    <meshBasicMaterial color="#FFFFFF" transparent opacity={0.52} />
                  </mesh>
                </group>
              )}
              <mesh position={[-side * 0.036, -0.195, 0.026]} rotation={[0, 0, side * 0.65]}>
                <capsuleGeometry args={[0.013, 0.028, 5, 8]} />
                <meshStandardMaterial color={config.skin_tone} roughness={0.58} />
              </mesh>
            </group>
          </group>
        ))}

        {/* Neck */}
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.064, 0.074, 0.12, 14]} />
          <meshStandardMaterial color={config.skin_tone} roughness={0.58} />
        </mesh>

        {/* ── EXPRESSIVE HEAD, FACE, HAIR & ACCESSORIES ── */}
        <group ref={headRef} position={[0, 0.675, 0]}>
          <mesh scale={[1.03, 1.0, 0.96]}>
            <sphereGeometry args={[0.228, 26, 22]} />
            <meshStandardMaterial color={config.skin_tone} roughness={0.55} />
          </mesh>

          {/* Ears */}
          {([-1, 1] as const).map((side) => (
            <mesh key={side} position={[side * 0.228, -0.015, -0.015]} scale={[0.56, 0.9, 0.8]}>
              <sphereGeometry args={[0.062, 12, 10]} />
              <meshStandardMaterial color={config.skin_tone} roughness={0.58} />
            </mesh>
          ))}

          {/* Cute rounded nose */}
          <mesh position={[0, -0.03, 0.218]} scale={[1.05, 0.85, 0.9]}>
            <sphereGeometry args={[0.034, 12, 10]} />
            <meshStandardMaterial color={new THREE.Color(config.skin_tone).lerp(new THREE.Color("#C96F5D"), 0.22).getStyle()} roughness={0.52} />
          </mesh>

          {/* Rosy cheek blushes */}
          {([-1, 1] as const).map((side) => (
            <mesh key={side} position={[side * 0.126, -0.052, 0.176]} rotation={[0.08, side * 0.5, 0]}>
              <circleGeometry args={[0.036, 12]} />
              <meshBasicMaterial color="#E58B80" transparent opacity={0.24} />
            </mesh>
          ))}

          {/* Expressive mouth (pulses naturally when talking!) */}
          <mesh
            ref={mouthRef}
            position={[0, -0.1, 0.194]}
            rotation={[0.2, 0, config.expression === "focused" ? Math.PI * 0.95 : Math.PI]}
          >
            <torusGeometry args={[config.expression === "cheerful" ? 0.048 : 0.038, 0.0075, 8, 16, Math.PI * (config.expression === "focused" ? 0.45 : 0.82)]} />
            <meshStandardMaterial color="#6D332B" roughness={0.62} />
          </mesh>

          {/* Large glossy eyes + smooth hinge-pivoted blinking eyelids (zero floating seam!) */}
          {([-1, 1] as const).map((side) => (
            <group key={side} position={[side * 0.084, 0.014, 0.176]}>
              <mesh rotation={[0, -Math.PI / 2, 0]}>
                <sphereGeometry args={[0.056, 20, 18]} />
                <meshStandardMaterial map={eyeTex} roughness={0.1} metalness={0.05} />
              </mesh>
              <mesh
                ref={side === 1 ? leftLidRef : rightLidRef}
                position={[0, 0, 0]}
                rotation={[-Math.PI * 0.52, 0, 0]}
              >
                <sphereGeometry args={[0.0585, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                <meshStandardMaterial color={config.skin_tone} roughness={0.56} />
              </mesh>
            </group>
          ))}

          {/* Eyebrows matching expression */}
          {([-1, 1] as const).map((side) => (
            <mesh
              key={side}
              position={[side * 0.084, 0.098, 0.188]}
              rotation={[0.06, side * 0.2, side * browTilt]}
            >
              <boxGeometry args={[0.078, 0.018, 0.018]} />
              <meshStandardMaterial color={config.hair_color} roughness={0.8} />
            </mesh>
          ))}

          {renderHair()}
          {renderAccessory()}
        </group>
          </group>
        </group>
      </group>
    </group>
  );
}
