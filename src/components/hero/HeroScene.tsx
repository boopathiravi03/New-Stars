import { useCallback, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import StarField from './StarField'
import Constellation from './Constellation'

interface HeroSceneProps {
  isMobile?: boolean
  reduced?: boolean
}

// Camera controller — must be inside Canvas
function CameraController({
  mouseRef,
  reduced,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>
  reduced: boolean
}) {
  const { camera } = useThree()

  useFrame(() => {
    if (reduced) return
    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      mouseRef.current.x * 0.18,
      0.022,
    )
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      -mouseRef.current.y * 0.12,
      0.022,
    )
    camera.lookAt(
      1.5 + mouseRef.current.x * 0.05,
      mouseRef.current.y * -0.03,
      0,
    )
  })

  return null
}

export default function HeroScene({ isMobile = false, reduced = false }: HeroSceneProps) {
  const mouseRef = useRef({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (reduced) return
      mouseRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      }
    },
    [reduced],
  )

  const handleMouseLeave = useCallback(() => {
    // Slowly drift back to center
    mouseRef.current = { x: 0, y: 0 }
  }, [])

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', inset: 0, zIndex: 1 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{
          antialias: !isMobile,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        dpr={isMobile ? [1, 1] : [1, 1.5]}
        style={{ background: 'transparent' }}
      >
        <StarField count={isMobile ? 130 : 320} reduced={reduced} />

        {/* Constellation centered slightly right for desktop composition */}
        <group position={isMobile ? [0, -0.3, 0] : [1.5, 0, 0]}>
          <Constellation
            mouseRef={mouseRef}
            isMobile={isMobile}
            reduced={reduced}
          />
        </group>

        <CameraController mouseRef={mouseRef} reduced={reduced} />
      </Canvas>
    </div>
  )
}
