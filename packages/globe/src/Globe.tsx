import { useRef, useState, useEffect, useMemo, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { GlobeContext } from './GlobeContext'
import { Earth } from './components/Earth'
import { Atmosphere } from './components/Atmosphere'
import { latLngToVector3 } from './utils/coordinates'
import { DEFAULTS } from './utils/colors'
import type { GlobeProps } from './types'

/** Inner scene component — lives inside Canvas, no state changes */
function GlobeScene({
  autoRotate,
  atmosphere,
  atmosphereColor,
  quality,
  dayTextureUrl,
  nightTextureUrl,
  prefersReducedMotion,
  children,
}: {
  autoRotate: boolean
  atmosphere: boolean
  atmosphereColor: string
  quality: 'high' | 'low'
  dayTextureUrl?: string
  nightTextureUrl?: string
  prefersReducedMotion: boolean
  children?: React.ReactNode
}) {
  const controlsRef = useRef<any>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const interactingRef = useRef(false)

  const contextValue = useMemo(
    () => ({
      radius: DEFAULTS.globeRadius,
      latLngToVector3: (lat: number, lng: number) =>
        latLngToVector3(lat, lng, DEFAULTS.globeRadius),
    }),
    []
  )

  // Manage auto-rotate via ref — zero re-renders
  const handleStart = useCallback(() => {
    interactingRef.current = true
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (controlsRef.current) controlsRef.current.autoRotate = false
  }, [])

  const handleEnd = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      interactingRef.current = false
      if (controlsRef.current && autoRotate && !prefersReducedMotion) {
        controlsRef.current.autoRotate = true
      }
    }, DEFAULTS.autoRotateResumeDelay)
  }, [autoRotate, prefersReducedMotion])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  return (
    <GlobeContext.Provider value={contextValue}>
      <ambientLight intensity={0.1} />
      <directionalLight position={[5, 3, 5]} intensity={1.2} />

      <Earth dayTextureUrl={dayTextureUrl} nightTextureUrl={nightTextureUrl} />

      {atmosphere && <Atmosphere color={atmosphereColor} />}

      {children}

      <Stars
        radius={50}
        depth={50}
        count={DEFAULTS.starCount}
        factor={4}
        saturation={0}
        fade
        speed={prefersReducedMotion ? 0 : 0.5}
      />

      <OrbitControls
        ref={controlsRef}
        autoRotate={autoRotate && !prefersReducedMotion}
        autoRotateSpeed={DEFAULTS.autoRotateSpeed}
        enableZoom
        enablePan={false}
        minDistance={1.5}
        maxDistance={5}
        dampingFactor={0.05}
        enableDamping
        onStart={handleStart}
        onEnd={handleEnd}
      />

      {quality === 'high' && (
        <EffectComposer multisampling={0} disableNormalPass>
          <Bloom
            luminanceThreshold={DEFAULTS.bloomThreshold}
            luminanceSmoothing={0.3}
            intensity={DEFAULTS.bloomIntensity}
            radius={DEFAULTS.bloomRadius}
            mipmapBlur
          />
        </EffectComposer>
      )}
    </GlobeContext.Provider>
  )
}

export function Globe({
  autoRotate = true,
  atmosphere = true,
  backgroundColor = DEFAULTS.backgroundColor,
  atmosphereColor = DEFAULTS.atmosphereColor,
  quality = 'high',
  'aria-label': ariaLabel = 'Interactive 3D globe',
  fallback = null,
  dayTextureUrl,
  nightTextureUrl,
  style,
  className,
  children,
}: GlobeProps) {
  const [webglSupported, setWebglSupported] = useState(true)

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
      if (!gl) setWebglSupported(false)
    } catch {
      setWebglSupported(false)
    }
  }, [])

  if (typeof window === 'undefined') return null
  if (!webglSupported) return <>{fallback}</>

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      style={{ width: '100%', aspectRatio: '1', ...style }}
      className={className}
    >
      <Canvas
        camera={{ position: [0, 0, 2.5], fov: 45 }}
        dpr={[1, 2]}
        style={{ background: backgroundColor }}
        gl={{ antialias: true, alpha: false }}
        frameloop="always"
      >
        <GlobeScene
          autoRotate={autoRotate}
          atmosphere={atmosphere}
          atmosphereColor={atmosphereColor}
          quality={quality}
          dayTextureUrl={dayTextureUrl}
          nightTextureUrl={nightTextureUrl}
          prefersReducedMotion={prefersReducedMotion}
        >
          {children}
        </GlobeScene>
      </Canvas>
    </div>
  )
}
