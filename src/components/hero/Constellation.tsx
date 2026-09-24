import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import TechnologyNode from './TechnologyNode'

interface ConstellationProps {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>
  isMobile?: boolean
  reduced?: boolean
}

// Node positions in 3D space — arranged as a constellation
const NODES: { label: string; position: [number, number, number]; orbitSpeed: number; orbitOffset: number }[] = [
  { label: 'AI',         position: [-0.28, 1.18, 0.22],  orbitSpeed: 0.20, orbitOffset: 0.0 },
  { label: 'WEB',        position: [-1.30, 0.18, -0.15], orbitSpeed: 0.26, orbitOffset: 1.1 },
  { label: 'MOBILE',     position: [1.22, 0.42, 0.12],   orbitSpeed: 0.19, orbitOffset: 2.0 },
  { label: 'SAAS',       position: [0.25, -1.00, 0.18],  orbitSpeed: 0.23, orbitOffset: 3.2 },
  { label: 'CLOUD',      position: [-0.95, -0.82, -0.10],orbitSpeed: 0.17, orbitOffset: 4.0 },
  { label: 'AUTOMATION', position: [1.08, -0.62, -0.28], orbitSpeed: 0.29, orbitOffset: 5.1 },
]

// Which nodes to connect with lines
const LINE_PAIRS: [number, number][] = [
  [0, 1], // AI — WEB
  [0, 2], // AI — MOBILE
  [1, 4], // WEB — CLOUD
  [2, 3], // MOBILE — SAAS
  [3, 5], // SAAS — AUTOMATION
  [4, 3], // CLOUD — SAAS
]

// Orbital ring definitions
const RINGS = [
  { radius: 0.32, tube: 0.003,  rotX: Math.PI / 2,   rotY: 0,   rotZ: 0.28, opacity: 0.18 },
  { radius: 0.52, tube: 0.002,  rotX: Math.PI / 2.8, rotY: 0.3, rotZ: 0.0,  opacity: 0.11 },
  { radius: 0.72, tube: 0.0015, rotX: Math.PI / 5,   rotY: 0.0, rotZ: 0.55, opacity: 0.06 },
]

export default function Constellation({ mouseRef, isMobile = false, reduced = false }: ConstellationProps) {
  const groupRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const glowARef = useRef<THREE.Mesh>(null)
  const coreMat = useRef<THREE.MeshStandardMaterial>(null)
  const glowAMat = useRef<THREE.MeshBasicMaterial>(null)
  const glowBMat = useRef<THREE.MeshBasicMaterial>(null)

  // Ring material refs
  const ringMats = useRef<(THREE.MeshBasicMaterial | null)[]>([null, null, null])

  // Line geometries (one per connection)
  const lineObjects = useRef<{ line: THREE.Line; mat: THREE.LineBasicMaterial }[]>([])

  // Shared animation progress for nodes
  const nodeProgress = useRef(0)

  // Animation progress object GSAP will mutate
  const anim = useRef({
    core: 0,
    rings: 0,
    lines: 0,
    nodes: 0,
  })

  // Build line objects in scene
  const linePairs = useMemo(() => {
    return LINE_PAIRS.map(([a, b]) => ({
      from: new THREE.Vector3(...NODES[a].position),
      to: new THREE.Vector3(...NODES[b].position),
    }))
  }, [])

  // Start GSAP entrance sequence
  useEffect(() => {
    const a = anim.current
    gsap.to(a, { core: 1,  duration: 1.2, delay: 0.5, ease: 'power2.inOut' })
    gsap.to(a, { rings: 1, duration: 0.9, delay: 1.0, ease: 'power2.out' })
    gsap.to(a, { lines: 1, duration: 0.8, delay: 1.5, ease: 'power2.out' })
    gsap.to(a, { nodes: 1, duration: 0.8, delay: 2.0, ease: 'power2.out' })
  }, [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const a = anim.current

    // Sync node progress ref
    nodeProgress.current = a.nodes

    if (!groupRef.current) return

    // Mouse-driven subtle parallax (skip on reduced)
    if (!reduced) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        mouseRef.current.x * 0.10,
        0.025,
      )
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -mouseRef.current.y * 0.07,
        0.025,
      )
    }

    // Core slow rotation
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.14
      coreRef.current.rotation.z = t * 0.07
    }

    // Core fade-in
    if (coreMat.current) {
      coreMat.current.opacity = a.core
      coreMat.current.emissiveIntensity = a.core * 1.4
    }

    // Glow A breathe
    if (glowARef.current && glowAMat.current) {
      const s = 1 + Math.sin(t * 0.65) * 0.05
      glowARef.current.scale.setScalar(s)
      glowAMat.current.opacity = a.core * 0.10
    }
    if (glowBMat.current) {
      glowBMat.current.opacity = a.core * 0.05
    }

    // Ring fade-in
    ringMats.current.forEach((mat, i) => {
      if (mat) mat.opacity = a.rings * RINGS[i].opacity
    })

    // Line fade-in — handled in scene objects
    lineObjects.current.forEach(({ mat }) => {
      mat.opacity = a.lines * 0.14
    })
  })

  const visibleNodes = isMobile ? NODES.slice(0, 4) : NODES

  return (
    <group ref={groupRef}>
      {/* Ambient & point lighting */}
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 0, 2]} intensity={0.8} color="#4F7DFF" />
      <pointLight position={[2, 1, 1]}  intensity={0.3} color="#A0B8FF" />

      {/* Central star — icosahedron core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.1, 2]} />
        <meshStandardMaterial
          ref={coreMat}
          color="#C8D8FF"
          emissive="#3B5FCC"
          emissiveIntensity={0}
          roughness={0.15}
          metalness={0.7}
          transparent
          opacity={0}
        />
      </mesh>

      {/* Glow A */}
      <mesh ref={glowARef}>
        <sphereGeometry args={[0.20, 24, 24]} />
        <meshBasicMaterial
          ref={glowAMat}
          color="#4F7DFF"
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Glow B (larger, softer) */}
      <mesh>
        <sphereGeometry args={[0.34, 20, 20]} />
        <meshBasicMaterial
          ref={glowBMat}
          color="#2B40AA"
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Orbital rings */}
      {RINGS.map((ring, i) => (
        <mesh
          key={i}
          rotation={[ring.rotX, ring.rotY, ring.rotZ]}
        >
          <torusGeometry args={[ring.radius, ring.tube, 6, 80]} />
          <meshBasicMaterial
            ref={(mat) => { ringMats.current[i] = mat }}
            color="#6B8FFF"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Constellation lines (primitive line objects) */}
      {linePairs.map(({ from, to }, i) => {
        const points = [from, to]
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points)
        const lineMat = new THREE.LineBasicMaterial({
          color: '#4F7DFF',
          transparent: true,
          opacity: 0,
        })
        return (
          <primitive
            key={i}
            object={new THREE.Line(lineGeo, lineMat)}
            ref={(obj: THREE.Line | null) => {
              if (obj) {
                lineObjects.current[i] = { line: obj, mat: lineMat }
              }
            }}
          />
        )
      })}

      {/* Technology nodes */}
      {visibleNodes.map((node, i) => (
        <TechnologyNode
          key={i}
          position={node.position}
          label={node.label}
          orbitSpeed={node.orbitSpeed}
          orbitOffset={node.orbitOffset}
          showLabel={!isMobile}
          progress={nodeProgress}
        />
      ))}
    </group>
  )
}
