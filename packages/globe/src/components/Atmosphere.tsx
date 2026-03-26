import { useMemo } from 'react'
import * as THREE from 'three'
import { DEFAULTS } from '../utils/colors'

const vertexShader = `
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragmentShader = `
varying vec3 vNormal;
varying vec3 vPosition;
uniform vec3 uColor;
uniform float uOpacity;

void main() {
  vec3 viewDirection = normalize(-vPosition);
  float fresnel = 1.0 - dot(viewDirection, vNormal);

  // Multi-layer glow: soft wide halo + bright edge
  float softGlow = pow(fresnel, 2.0) * 0.4;
  float edgeGlow = pow(fresnel, 5.0) * 1.0;
  float combined = softGlow + edgeGlow;

  // Smooth fadeout to avoid hard edge
  combined *= smoothstep(0.0, 0.3, fresnel);

  gl_FragColor = vec4(uColor, combined * uOpacity);
}
`

interface AtmosphereProps {
  color?: string
}

export function Atmosphere({ color = DEFAULTS.atmosphereColor }: AtmosphereProps) {
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: DEFAULTS.atmosphereOpacity },
    }),
    [color]
  )

  return (
    <mesh scale={[1.12, 1.12, 1.12]}>
      <sphereGeometry args={[DEFAULTS.globeRadius, 64, 64]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  )
}
