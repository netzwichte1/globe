import { useRef, useState, useCallback, useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { GlobeContext } from './GlobeContext'
import { Earth } from './components/Earth'
import { Atmosphere } from './components/Atmosphere'
import { latLngToVector3 } from './utils/coordinates'
import { DEFAULTS } from './utils/colors'
import type { GlobeProps } from './types'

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
  const controlsRef = useRef<any>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isInteracting, setIsInteracting] = useState(false)

  // Check WebGL support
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

  // Check reduced motion preference
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

  // Auto-rotate pause/resume on interaction
  const handleInteractionStart = useCallback(() => {
    setIsInteracting(true)
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
  }, [])

  const handleInteractionEnd = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      setIsInteracting(false)
    }, DEFAULTS.autoRotateResumeDelay)
  }, [])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const shouldAutoRotate = autoRotate && !isInteracting && !prefersReducedMotion

  const contextValue = useMemo(
    () => ({
      radius: DEFAULTS.globeRadius,
      latLngToVector3: (lat: number, lng: number) =>
        latLngToVector3(lat, lng, DEFAULTS.globeRadius),
    }),
    []
  )

  // SSR guard
  if (typeof window === 'undefined') return null

  // WebGL fallback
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
        gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
      >
        <GlobeContext.Provider value={contextValue}>
          {/* Lighting */}
          <ambientLight intensity={0.1} />
          <directionalLight position={[5, 3, 5]} intensity={1.2} />

          {/* Earth sphere */}
          <Earth
            dayTextureUrl={dayTextureUrl}
            nightTextureUrl={nightTextureUrl}
          />

          {/* Atmospheric glow */}
          {atmosphere && <Atmosphere color={atmosphereColor} />}

          {/* Data layers (arcs, points) */}
          {children}

          {/* Star field */}
          <Stars
            radius={50}
            depth={50}
            count={DEFAULTS.starCount}
            factor={4}
            saturation={0}
            fade
            speed={prefersReducedMotion ? 0 : 0.5}
          />

          {/* Controls */}
          <OrbitControls
            ref={controlsRef}
            autoRotate={shouldAutoRotate}
            autoRotateSpeed={DEFAULTS.autoRotateSpeed}
            enableZoom={true}
            enablePan={false}
            minDistance={1.5}
            maxDistance={5}
            dampingFactor={0.05}
            enableDamping
            onStart={handleInteractionStart}
            onEnd={handleInteractionEnd}
          />

          {/* Post-processing bloom (high quality only) */}
          {quality === 'high' && (
            <EffectComposer>
              <Bloom
                luminanceThreshold={DEFAULTS.bloomThreshold}
                luminanceSmoothing={0.3}
                intensity={DEFAULTS.bloomIntensity}
                radius={DEFAULTS.bloomRadius}
              />
            </EffectComposer>
          )}
        </GlobeContext.Provider>
      </Canvas>
    </div>
  )
}
