import { useRef, useState, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { useGlobe } from '../GlobeContext'
import { DEFAULTS } from '../utils/colors'
import type { PointProps } from '../types'

export function Point({
  lat,
  lng,
  color = DEFAULTS.pointColor,
  size = 0.02,
  label,
}: PointProps) {
  const { latLngToVector3 } = useGlobe()
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const position = latLngToVector3(lat, lng)

  // Pulse animation
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const scale = 1 + Math.sin(clock.getElapsedTime() * 2) * 0.15
      meshRef.current.scale.setScalar(scale)
    }
  })

  const handlePointerOver = useCallback(() => {
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }, [])

  const handlePointerOut = useCallback(() => {
    setHovered(false)
    document.body.style.cursor = 'auto'
  }, [])

  return (
    <group position={position}>
      {/* Glowing point */}
      <mesh
        ref={meshRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[size, 16, 16]} />
        <meshBasicMaterial
          color={color}
          toneMapped={false}
        />
      </mesh>

      {/* Outer glow ring */}
      <mesh>
        <ringGeometry args={[size * 1.5, size * 2.5, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* HTML label on hover */}
      {label && hovered && (
        <Html
          occlude
          distanceFactor={3}
          style={{
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            padding: '4px 8px',
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            borderRadius: '4px',
            fontSize: '12px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            transform: 'translateY(-20px)',
            backdropFilter: 'blur(4px)',
          }}
        >
          {label}
        </Html>
      )}
    </group>
  )
}
