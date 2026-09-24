import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import TechnologyNode from "./TechnologyNode";

interface ConstellationProps {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile?: boolean;
  reduced?: boolean;
}

const NODES = [
  { label:"AI",         position:[-0.28, 1.18, 0.22]  as [number,number,number], orbitSpeed:0.20, orbitOffset:0.0 },
  { label:"WEB",        position:[-1.30, 0.18,-0.15]  as [number,number,number], orbitSpeed:0.26, orbitOffset:1.1 },
  { label:"MOBILE",     position:[ 1.22, 0.42, 0.12]  as [number,number,number], orbitSpeed:0.19, orbitOffset:2.0 },
  { label:"SAAS",       position:[ 0.25,-1.00, 0.18]  as [number,number,number], orbitSpeed:0.23, orbitOffset:3.2 },
  { label:"CLOUD",      position:[-0.95,-0.82,-0.10]  as [number,number,number], orbitSpeed:0.17, orbitOffset:4.0 },
  { label:"AUTOMATION", position:[ 1.08,-0.62,-0.28]  as [number,number,number], orbitSpeed:0.29, orbitOffset:5.1 },
];

const LINE_PAIRS: [number,number][] = [[0,1],[0,2],[1,4],[2,3],[3,5],[4,3]];

const RINGS = [
  { r:0.32, tube:0.003,  rx:Math.PI/2,   ry:0,   rz:0.28, op:0.18 },
  { r:0.52, tube:0.002,  rx:Math.PI/2.8, ry:0.3, rz:0.0,  op:0.11 },
  { r:0.72, tube:0.0015, rx:Math.PI/5,   ry:0.0, rz:0.55, op:0.06 },
];

export default function Constellation({ mouseRef, isMobile = false, reduced = false }: ConstellationProps) {
  const groupRef  = useRef<THREE.Group>(null);
  const coreRef   = useRef<THREE.Mesh>(null);
  const glowARef  = useRef<THREE.Mesh>(null);
  const coreMat   = useRef<THREE.MeshStandardMaterial>(null);
  const glowAMat  = useRef<THREE.MeshBasicMaterial>(null);
  const glowBMat  = useRef<THREE.MeshBasicMaterial>(null);
  const ringMats  = useRef<(THREE.MeshBasicMaterial|null)[]>([null,null,null]);
  const lineMats  = useRef<THREE.LineBasicMaterial[]>([]);
  const nodeProgress = useRef(0);

  const anim = useRef({ core:0, rings:0, lines:0, nodes:0 });

  const lineObjects = useMemo(() => LINE_PAIRS.map(([a,b]) => {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(...NODES[a].position),
      new THREE.Vector3(...NODES[b].position),
    ]);
    const mat = new THREE.LineBasicMaterial({ color:"#4F7DFF", transparent:true, opacity:0 });
    lineMats.current.push(mat);
    return new THREE.Line(geo, mat);
  }), []);

  useEffect(() => {
    const a = anim.current;
    gsap.to(a, { core:1,  duration:1.2, delay:0.5, ease:"power2.inOut" });
    gsap.to(a, { rings:1, duration:0.9, delay:1.0, ease:"power2.out"   });
    gsap.to(a, { lines:1, duration:0.8, delay:1.5, ease:"power2.out"   });
    gsap.to(a, { nodes:1, duration:0.8, delay:2.0, ease:"power2.out"   });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const a = anim.current;
    nodeProgress.current = a.nodes;

    if (groupRef.current && !reduced) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, mouseRef.current.x * 0.10, 0.025);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -mouseRef.current.y * 0.07, 0.025);
    }
    if (coreRef.current) { coreRef.current.rotation.y = t*0.14; coreRef.current.rotation.z = t*0.07; }
    if (coreMat.current) { coreMat.current.opacity = a.core; coreMat.current.emissiveIntensity = a.core*1.4; }
    if (glowARef.current) glowARef.current.scale.setScalar(1 + Math.sin(t*0.65)*0.05);
    if (glowAMat.current) glowAMat.current.opacity = a.core * 0.12;
    if (glowBMat.current) glowBMat.current.opacity = a.core * 0.06;
    ringMats.current.forEach((mat,i) => { if (mat) mat.opacity = a.rings * RINGS[i].op; });
    lineMats.current.forEach(mat => { mat.opacity = a.lines * 0.16; });
  });

  const visibleNodes = isMobile ? NODES.slice(0,4) : NODES;

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.2} />
      <pointLight position={[0,0,2]} intensity={1.0} color="#4F7DFF" />
      <pointLight position={[2,1,1]}  intensity={0.4} color="#A0B8FF" />

      {/* Central star */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.11, 2]} />
        <meshStandardMaterial ref={coreMat} color="#C8D8FF" emissive="#3B5FCC"
          emissiveIntensity={0} roughness={0.15} metalness={0.7} transparent opacity={0} />
      </mesh>

      {/* Glow A */}
      <mesh ref={glowARef}>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshBasicMaterial ref={glowAMat} color="#4F7DFF" transparent opacity={0}
          depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Glow B */}
      <mesh>
        <sphereGeometry args={[0.36, 20, 20]} />
        <meshBasicMaterial ref={glowBMat} color="#2B40AA" transparent opacity={0}
          depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Orbital rings */}
      {RINGS.map((ring, i) => (
        <mesh key={i} rotation={[ring.rx, ring.ry, ring.rz]}>
          <torusGeometry args={[ring.r, ring.tube, 6, 80]} />
          <meshBasicMaterial ref={el => { ringMats.current[i] = el; }}
            color="#6B8FFF" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}

      {/* Constellation lines */}
      {lineObjects.map((lineObj, i) => (
        <primitive key={i} object={lineObj} />
      ))}

      {/* Tech nodes */}
      {visibleNodes.map((node, i) => (
        <TechnologyNode key={i} position={node.position} label={node.label}
          orbitSpeed={node.orbitSpeed} orbitOffset={node.orbitOffset}
          showLabel={!isMobile} progress={nodeProgress} />
      ))}
    </group>
  );
}
