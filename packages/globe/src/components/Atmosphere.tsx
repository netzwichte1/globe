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
  fresnel = pow(fresnel, 3.0);

  gl_FragColor = vec4(uColor, fresnel * uOpacity);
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
    <mesh scale={[1.15, 1.15, 1.15]}>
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
