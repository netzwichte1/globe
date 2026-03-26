import { useRef, useMemo, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DEFAULTS } from '../utils/colors'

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
uniform float uTextureOpacity;

void main() {
  vec3 dayColor = texture2D(uDayTexture, vUv).rgb;
  vec3 nightColor = texture2D(uNightTexture, vUv).rgb;

  vec3 normal = normalize(vNormal);
  float sunDot = dot(normal, normalize(uSunDirection));
  float dayFactor = smoothstep(-0.1, 0.2, sunDot);

  vec3 texColor = mix(nightColor * 0.8, dayColor, dayFactor);

  // Blend with fallback color based on texture load progress
  vec3 fallback = vec3(0.1, 0.23, 0.36);
  vec3 color = mix(fallback, texColor, uTextureOpacity);

  vec3 viewDir = normalize(cameraPosition - vPosition);
  vec3 reflectDir = reflect(-normalize(uSunDirection), normal);
  float spec = pow(max(dot(viewDir, reflectDir), 0.0), 32.0);
  color += vec3(spec * uSpecularIntensity * dayFactor);

  gl_FragColor = vec4(color, 1.0);
}
`

// Fallback: procedural earth-like texture for immediate display
function createFallbackTexture(): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')!

  // Base ocean gradient (dark at poles, brighter at equator)
  const bg = ctx.createLinearGradient(0, 0, 0, 256)
  bg.addColorStop(0, '#0a1628')
  bg.addColorStop(0.15, '#0f2040')
  bg.addColorStop(0.35, '#153058')
  bg.addColorStop(0.5, '#1a3a6c')
  bg.addColorStop(0.65, '#153058')
  bg.addColorStop(0.85, '#0f2040')
  bg.addColorStop(1, '#0a1628')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 512, 256)

  // Add subtle noise for texture variation
  const imageData = ctx.getImageData(0, 0, 512, 256)
  const data = imageData.data
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 12
    data[i] = Math.max(0, Math.min(255, data[i] + noise))
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise))
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise))
  }
  ctx.putImageData(imageData, 0, 0)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

const DEFAULT_DAY_URL = 'https://unpkg.com/three-globe@2.34.0/example/img/earth-blue-marble.jpg'
const DEFAULT_NIGHT_URL = 'https://unpkg.com/three-globe@2.34.0/example/img/earth-night.jpg'

interface EarthProps {
  dayTextureUrl?: string
  nightTextureUrl?: string
}

export function Earth({ dayTextureUrl, nightTextureUrl }: EarthProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [textureOpacity, setTextureOpacity] = useState(0)

  const fallbackTexture = useMemo(() => createFallbackTexture(), [])
  const dayTextureRef = useRef<THREE.Texture>(fallbackTexture)
  const nightTextureRef = useRef<THREE.Texture>(fallbackTexture)

  // Load textures imperatively (no Suspense required)
  useEffect(() => {
    const loader = new THREE.TextureLoader()
    let cancelled = false

    const dayUrl = dayTextureUrl || DEFAULT_DAY_URL
    const nightUrl = nightTextureUrl || DEFAULT_NIGHT_URL

    let loadedCount = 0
    const onLoad = () => {
      loadedCount++
      if (loadedCount >= 2 && !cancelled) {
        // Both loaded — fade in
        setTextureOpacity(1)
      }
    }

    loader.load(
      dayUrl,
      (tex) => {
        if (!cancelled) {
          dayTextureRef.current = tex
          uniforms.uDayTexture.value = tex
          onLoad()
        }
      },
      undefined,
      () => onLoad() // On error, count as loaded (fallback stays)
    )

    loader.load(
      nightUrl,
      (tex) => {
        if (!cancelled) {
          nightTextureRef.current = tex
          uniforms.uNightTexture.value = tex
          onLoad()
        }
      },
      undefined,
      () => onLoad()
    )

    return () => { cancelled = true }
  }, [dayTextureUrl, nightTextureUrl])

  const uniforms = useMemo(
    () => ({
      uDayTexture: { value: dayTextureRef.current },
      uNightTexture: { value: nightTextureRef.current },
      uSunDirection: { value: new THREE.Vector3(5, 3, 5).normalize() },
      uSpecularIntensity: { value: DEFAULTS.earthSpecular },
      uTextureOpacity: { value: 0 },
    }),
    []
  )

  // Animate sun direction + texture fade-in
  useFrame(({ clock }) => {
    const time = clock.getElapsedTime() * 0.05
    uniforms.uSunDirection.value.set(
      Math.cos(time) * 5,
      3,
      Math.sin(time) * 5
    ).normalize()

    // Smooth fade-in of textures
    const target = textureOpacity
    const current = uniforms.uTextureOpacity.value
    uniforms.uTextureOpacity.value += (target - current) * 0.05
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
