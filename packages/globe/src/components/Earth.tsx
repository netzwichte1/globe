import { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { DEFAULTS } from '../utils/colors'

// Inline shader strings (imported from .glsl at build time)
const vertexShader = `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragmentShader = `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

uniform sampler2D uDayTexture;
uniform sampler2D uNightTexture;
uniform vec3 uSunDirection;
uniform float uSpecularIntensity;

void main() {
  vec3 dayColor = texture2D(uDayTexture, vUv).rgb;
  vec3 nightColor = texture2D(uNightTexture, vUv).rgb;

  vec3 normal = normalize(vNormal);
  float sunDot = dot(normal, normalize(uSunDirection));
  float dayFactor = smoothstep(-0.1, 0.2, sunDot);

  vec3 color = mix(nightColor * 0.8, dayColor, dayFactor);

  vec3 viewDir = normalize(cameraPosition - vPosition);
  vec3 reflectDir = reflect(-normalize(uSunDirection), normal);
  float spec = pow(max(dot(viewDir, reflectDir), 0.0), 32.0);
  color += vec3(spec * uSpecularIntensity * dayFactor);

  gl_FragColor = vec4(color, 1.0);
}
`

// Fallback: procedural gradient when textures fail to load
function createFallbackTexture(): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createLinearGradient(0, 0, 0, 128)
  gradient.addColorStop(0, '#1a3a5c')
  gradient.addColorStop(0.5, '#2a5a8c')
  gradient.addColorStop(1, '#1a3a5c')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 128)
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

interface EarthProps {
  dayTextureUrl?: string
  nightTextureUrl?: string
}

export function Earth({ dayTextureUrl, nightTextureUrl }: EarthProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [texturesLoaded, setTexturesLoaded] = useState(false)

  // Default texture URLs (NASA Blue Marble public domain)
  const defaultDayUrl = dayTextureUrl || 'https://unpkg.com/three-globe@2.34.0/example/img/earth-blue-marble.jpg'
  const defaultNightUrl = nightTextureUrl || 'https://unpkg.com/three-globe@2.34.0/example/img/earth-night.jpg'

  const fallbackTexture = useMemo(() => createFallbackTexture(), [])

  // Try to load textures, fall back gracefully
  let dayTexture: THREE.Texture = fallbackTexture
  let nightTexture: THREE.Texture = fallbackTexture

  try {
    const textures = useTexture({
      day: defaultDayUrl,
      night: defaultNightUrl,
    })
    dayTexture = textures.day
    nightTexture = textures.night
    if (!texturesLoaded) setTexturesLoaded(true)
  } catch {
    // Fallback textures are already set
  }

  const uniforms = useMemo(
    () => ({
      uDayTexture: { value: dayTexture },
      uNightTexture: { value: nightTexture },
      uSunDirection: { value: new THREE.Vector3(5, 3, 5).normalize() },
      uSpecularIntensity: { value: DEFAULTS.earthSpecular },
    }),
    [dayTexture, nightTexture]
  )

  // Slowly rotate sun direction for dynamic lighting
  useFrame(({ clock }) => {
    const time = clock.getElapsedTime() * 0.05
    uniforms.uSunDirection.value.set(
      Math.cos(time) * 5,
      3,
      Math.sin(time) * 5
    ).normalize()
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[DEFAULTS.globeRadius, 64, 64]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={false}
      />
    </mesh>
  )
}
