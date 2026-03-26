import type { ReactNode } from 'react'

export interface LatLng {
  lat: number
  lng: number
}

export interface GlobeProps {
  /** Enable auto-rotation. Pauses on interaction, resumes after 3s. */
  autoRotate?: boolean
  /** Show atmospheric Fresnel glow. Default: true */
  atmosphere?: boolean
  /** Background color. Default: #000011 */
  backgroundColor?: string
  /** Atmosphere glow color. Default: #4488ff */
  atmosphereColor?: string
  /** Rendering quality. "high" enables bloom post-processing. Default: "high" */
  quality?: 'high' | 'low'
  /** Accessible label for screen readers. Default: "Interactive 3D globe" */
  'aria-label'?: string
  /** Fallback UI when WebGL is unavailable */
  fallback?: ReactNode
  /** Override default day texture URL */
  dayTextureUrl?: string
  /** Override default night texture URL */
  nightTextureUrl?: string
  /** Override default style */
  style?: React.CSSProperties
  /** Override default className */
  className?: string
  children?: ReactNode
}

export interface ArcProps {
  /** Start coordinates */
  from: LatLng
  /** End coordinates */
  to: LatLng
  /** Arc color. Default: #00d4ff */
  color?: string
  /** Enable draw-on animation. Default: true */
  animate?: boolean
  /** Animation mode. Default: "once" */
  mode?: 'once' | 'loop' | 'fade'
  /** Arc line width. Default: 1.5 */
  width?: number
}

export interface PointProps {
  /** Latitude */
  lat: number
  /** Longitude */
  lng: number
  /** Point color. Default: #ff6b35 */
  color?: string
  /** Point size. Default: 0.02 */
  size?: number
  /** Label shown on hover via HTML overlay */
  label?: ReactNode
}

export interface GlobeContextValue {
  /** Globe sphere radius */
  radius: number
  /** Convert lat/lng to 3D position */
  latLngToVector3: (lat: number, lng: number) => [number, number, number]
}
