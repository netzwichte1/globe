import { useRef, useMemo, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { useGlobe } from '../GlobeContext'
import { generateArcPoints } from '../utils/coordinates'
import { DEFAULTS } from '../utils/colors'
import type { ArcProps } from '../types'

export function Arc({
  from,
  to,
  color = DEFAULTS.arcColor,
  animate = true,
  mode = 'once',
  width = 1.5,
}: ArcProps) {
  const { radius } = useGlobe()
  const [progress, setProgress] = useState(animate ? 0 : 1)
  const [opacity, setOpacity] = useState(1)
  const [phase, setPhase] = useState<'drawing' | 'holding' | 'fading'>('drawing')
  const startTimeRef = useRef<number | null>(null)

  // Check reduced motion
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

  const allPoints = useMemo(
    () => generateArcPoints(from, to, radius),
    [from.lat, from.lng, to.lat, to.lng, radius]
  )

  // Reset animation when props change
  useEffect(() => {
    if (animate && !prefersReducedMotion) {
      setProgress(0)
      setOpacity(1)
      setPhase('drawing')
      startTimeRef.current = null
    } else {
      setProgress(1)
      setOpacity(1)
    }
  }, [from.lat, from.lng, to.lat, to.lng, animate, prefersReducedMotion])

  useFrame(({ clock }) => {
    if (!animate || prefersReducedMotion || progress >= 1 && mode === 'once' && phase !== 'fading') return

    if (startTimeRef.current === null) {
      startTimeRef.current = clock.getElapsedTime()
    }

    const elapsed = clock.getElapsedTime() - startTimeRef.current
    const drawDuration = 1.5 // seconds to draw the arc

    if (phase === 'drawing') {
      const newProgress = Math.min(elapsed / drawDuration, 1)
      setProgress(newProgress)
      if (newProgress >= 1) {
        if (mode === 'fade') {
          setPhase('holding')
          startTimeRef.current = clock.getElapsedTime()
        } else if (mode === 'loop') {
          setProgress(0)
          startTimeRef.current = clock.getElapsedTime()
        }
        // mode === 'once': stays at progress 1
      }
    } else if (phase === 'holding') {
      if (elapsed > 2) { // hold for 2 seconds
        setPhase('fading')
        startTimeRef.current = clock.getElapsedTime()
      }
    } else if (phase === 'fading') {
      const fadeProgress = Math.min(elapsed / 1, 1) // 1 second fade
      setOpacity(1 - fadeProgress)
      if (fadeProgress >= 1) {
        // Restart if loop-fade or just stay invisible
        setProgress(0)
        setOpacity(1)
        setPhase('drawing')
        startTimeRef.current = clock.getElapsedTime()
      }
    }
  })

  // Slice points based on animation progress
  const visibleCount = Math.max(2, Math.ceil(allPoints.length * progress))
  const visiblePoints = allPoints.slice(0, visibleCount)

  if (visiblePoints.length < 2) return null

  return (
    <Line
      points={visiblePoints}
      color={color}
      lineWidth={width}
      transparent
      opacity={opacity}
      // Make the line emissive so bloom picks it up
      toneMapped={false}
    />
  )
}
