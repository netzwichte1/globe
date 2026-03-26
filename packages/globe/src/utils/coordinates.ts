/**
 * Convert latitude/longitude to 3D cartesian coordinates on a sphere.
 * Returns [x, y, z] tuple for use with Three.js.
 */
export function latLngToVector3(
  lat: number,
  lng: number,
  radius: number = 1
): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)

  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const y = radius * Math.cos(phi)
  const z = radius * Math.sin(phi) * Math.sin(theta)

  return [x, y, z]
}

/**
 * Convert 3D cartesian coordinates back to latitude/longitude.
 */
export function vector3ToLatLng(
  x: number,
  y: number,
  z: number
): { lat: number; lng: number } {
  const radius = Math.sqrt(x * x + y * y + z * z)
  const lat = 90 - Math.acos(y / radius) * (180 / Math.PI)
  const lng = Math.atan2(z, -x) * (180 / Math.PI) - 180

  return { lat, lng: lng < -180 ? lng + 360 : lng }
}

/**
 * Generate a cubic bezier curve between two points on the globe surface,
 * arcing above the surface. Returns array of [x,y,z] points.
 */
export function generateArcPoints(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  radius: number = 1,
  segments: number = 64,
  arcHeight: number = 0.4
): [number, number, number][] {
  const start = latLngToVector3(from.lat, from.lng, radius)
  const end = latLngToVector3(to.lat, to.lng, radius)

  // Calculate midpoint and raise it above the surface
  const mid: [number, number, number] = [
    (start[0] + end[0]) / 2,
    (start[1] + end[1]) / 2,
    (start[2] + end[2]) / 2,
  ]

  // Normalize midpoint to sphere surface, then raise by arcHeight
  const midLen = Math.sqrt(mid[0] ** 2 + mid[1] ** 2 + mid[2] ** 2)
  const raisedRadius = radius + arcHeight + (midLen < 0.01 ? arcHeight : 0)
  const scale = raisedRadius / (midLen || 1)
  mid[0] *= scale
  mid[1] *= scale
  mid[2] *= scale

  const points: [number, number, number][] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const t2 = t * t
    const mt = 1 - t
    const mt2 = mt * mt

    // Quadratic bezier
    points.push([
      mt2 * start[0] + 2 * mt * t * mid[0] + t2 * end[0],
      mt2 * start[1] + 2 * mt * t * mid[1] + t2 * end[1],
      mt2 * start[2] + 2 * mt * t * mid[2] + t2 * end[2],
    ])
  }

  return points
}
