import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

interface TechnologyNodeProps {
  position: [number, number, number]
  label: string
  orbitSpeed?: number
  orbitOffset?: number
  showLabel?: boolean
  progress: React.MutableRefObject<number>
}

export default function TechnologyNode({
  position,
  label,
  orbitSpeed = 0.22,
  orbitOffset = 0,
  showLabel = true,
  progress,
}: TechnologyNodeProps) {
  const groupRef = useRef<THREE.Group>(null)
  const glowRef = useRef<THREE.Mesh>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const glowMat = useRef<THREE.MeshBasicMaterial>(null)
  const coreMat = useRef<THREE.MeshBasicMaterial>(null)

  const basePos = useRef(new THREE.Vector3(...position))

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const p = progress.current

    if (!groupRef.current) return

    // Subtle independent float
    groupRef.current.position.x = basePos.current.x + Math.cos(t * orbitSpeed * 0.8 + orbitOffset) * 0.04
    groupRef.current.position.y = basePos.current.y + Math.sin(t * orbitSpeed + orbitOffset) * 0.06
    groupRef.current.position.z = basePos.current.z

    // Fade in with progress
    if (glowMat.current) glowMat.current.opacity = p * 0.18
    if (coreMat.current) coreMat.current.opacity = p

    // Subtle glow pulse
    if (glowRef.current) {
      const s = 1 + Math.sin(t * 1.2 + orbitOffset) * 0.12
      glowRef.current.scale.setScalar(s)
    }
  })

  return (
    <group ref={groupRef} position={position}>
      {/* Outer glow */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshBasicMaterial
          ref={glowMat}
          color="#4F7DFF"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Core dot */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.022, 12, 12]} />
        <meshBasicMaterial
          ref={coreMat}
          color="#A8C0FF"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* HTML label */}
      {showLabel && (
        <Html
          center
          position={[0, 0.16, 0]}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
          zIndexRange={[0, 0]}
        >
          <span
            style={{
              fontFamily: "'Inter', system-ui, sans-serif",
              fontSize: '8px',
              fontWeight: 600,
              letterSpacing: '0.14em',
              color: `rgba(160,184,255,${progress.current * 0.65})`,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </span>
        </Html>
      )}
    </group>
  )
}
