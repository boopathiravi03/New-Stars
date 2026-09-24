import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface StarFieldProps {
  count?: number
  reduced?: boolean
}

export default function StarField({ count = 320, reduced = false }: StarFieldProps) {
  const pointsRef = useRef<THREE.Points>(null)
  const actualCount = reduced ? 120 : count

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(actualCount * 3)
    const opacities = new Float32Array(actualCount)

    for (let i = 0; i < actualCount; i++) {
      // Spread across a wide but not too deep volume
      positions[i * 3] = (Math.random() - 0.5) * 22
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1

      // Vary opacity for depth feeling
      opacities[i] = Math.random() * 0.55 + 0.1
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('opacity', new THREE.BufferAttribute(opacities, 1))
    return geo
  }, [actualCount])

  const material = useMemo(() => {
    return new THREE.PointsMaterial({
      size: 0.018,
      sizeAttenuation: true,
      color: new THREE.Color('#8BA0CC'),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  }, [])

  useFrame(({ clock }) => {
    if (!pointsRef.current) return
    const t = clock.getElapsedTime()

    // Fade in over first 2 seconds
    material.opacity = Math.min(t * 0.18, 0.32)

    // Very slow drift
    pointsRef.current.rotation.y = t * 0.006
    pointsRef.current.rotation.x = t * 0.003
  })

  return <points ref={pointsRef} geometry={geometry} material={material} />
}
