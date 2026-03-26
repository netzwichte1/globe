import { describe, it, expect } from 'vitest'
import { latLngToVector3, vector3ToLatLng, generateArcPoints } from '../utils/coordinates'

describe('latLngToVector3', () => {
  it('converts equator/prime meridian to correct position', () => {
    const [x, y, z] = latLngToVector3(0, 0)
    expect(y).toBeCloseTo(0, 5)
    // At lat=0, lng=0: point should be on the sphere surface
    const radius = Math.sqrt(x * x + y * y + z * z)
    expect(radius).toBeCloseTo(1, 5)
  })

  it('converts north pole correctly', () => {
    const [x, y, z] = latLngToVector3(90, 0)
    expect(y).toBeCloseTo(1, 5)
    expect(x).toBeCloseTo(0, 5)
    expect(z).toBeCloseTo(0, 5)
  })

  it('converts south pole correctly', () => {
    const [x, y, z] = latLngToVector3(-90, 0)
    expect(y).toBeCloseTo(-1, 5)
    expect(x).toBeCloseTo(0, 5)
    expect(z).toBeCloseTo(0, 5)
  })

  it('respects custom radius', () => {
    const [x, y, z] = latLngToVector3(0, 0, 2)
    const radius = Math.sqrt(x * x + y * y + z * z)
    expect(radius).toBeCloseTo(2, 5)
  })

  it('handles date line (lng=180)', () => {
    const [x, y, z] = latLngToVector3(0, 180)
    const radius = Math.sqrt(x * x + y * y + z * z)
    expect(radius).toBeCloseTo(1, 5)
  })

  it('handles date line (lng=-180)', () => {
    const pos = latLngToVector3(0, -180)
    const neg = latLngToVector3(0, 180)
    // Should be the same point
    expect(pos[0]).toBeCloseTo(neg[0], 4)
    expect(pos[1]).toBeCloseTo(neg[1], 4)
    expect(pos[2]).toBeCloseTo(neg[2], 4)
  })

  it('handles zero coords (lat=0, lng=0)', () => {
    const [x, y, z] = latLngToVector3(0, 0)
    const radius = Math.sqrt(x * x + y * y + z * z)
    expect(radius).toBeCloseTo(1, 5)
    expect(y).toBeCloseTo(0, 5)
  })
})

describe('vector3ToLatLng', () => {
  it('round-trips through latLngToVector3', () => {
    const testCases = [
      { lat: 40.7, lng: -74 },   // NYC
      { lat: 51.5, lng: -0.1 },  // London
      { lat: 35.6, lng: 139.7 }, // Tokyo
      { lat: -33.9, lng: 18.4 }, // Cape Town
      { lat: 0, lng: 0 },        // Null Island
    ]

    for (const { lat, lng } of testCases) {
      const [x, y, z] = latLngToVector3(lat, lng)
      const result = vector3ToLatLng(x, y, z)
      expect(result.lat).toBeCloseTo(lat, 1)
      expect(result.lng).toBeCloseTo(lng, 1)
    }
  })

  it('round-trips poles correctly', () => {
    const [x, y, z] = latLngToVector3(90, 0)
    const result = vector3ToLatLng(x, y, z)
    expect(result.lat).toBeCloseTo(90, 1)
  })
})

describe('generateArcPoints', () => {
  it('generates correct number of points', () => {
    const points = generateArcPoints(
      { lat: 40.7, lng: -74 },
      { lat: 51.5, lng: -0.1 },
      1,
      32
    )
    expect(points).toHaveLength(33) // segments + 1
  })

  it('starts and ends at the correct positions', () => {
    const from = { lat: 40.7, lng: -74 }
    const to = { lat: 51.5, lng: -0.1 }
    const points = generateArcPoints(from, to)

    const expectedStart = latLngToVector3(from.lat, from.lng)
    const expectedEnd = latLngToVector3(to.lat, to.lng)

    expect(points[0][0]).toBeCloseTo(expectedStart[0], 3)
    expect(points[0][1]).toBeCloseTo(expectedStart[1], 3)
    expect(points[0][2]).toBeCloseTo(expectedStart[2], 3)

    const last = points[points.length - 1]
    expect(last[0]).toBeCloseTo(expectedEnd[0], 3)
    expect(last[1]).toBeCloseTo(expectedEnd[1], 3)
    expect(last[2]).toBeCloseTo(expectedEnd[2], 3)
  })

  it('arcs above the sphere surface', () => {
    const points = generateArcPoints(
      { lat: 40.7, lng: -74 },
      { lat: 35.6, lng: 139.7 },
      1,
      64,
      0.4
    )

    // Middle points should be above the sphere (radius > 1)
    const midIndex = Math.floor(points.length / 2)
    const midPoint = points[midIndex]
    const midRadius = Math.sqrt(
      midPoint[0] ** 2 + midPoint[1] ** 2 + midPoint[2] ** 2
    )
    expect(midRadius).toBeGreaterThan(1)
  })

  it('handles same start and end point (zero-length arc)', () => {
    const points = generateArcPoints(
      { lat: 40.7, lng: -74 },
      { lat: 40.7, lng: -74 },
      1,
      16
    )
    expect(points).toHaveLength(17)
    // All points should be valid (no NaN)
    for (const [x, y, z] of points) {
      expect(Number.isNaN(x)).toBe(false)
      expect(Number.isNaN(y)).toBe(false)
      expect(Number.isNaN(z)).toBe(false)
    }
  })

  it('handles antipodal points', () => {
    const points = generateArcPoints(
      { lat: 0, lng: 0 },
      { lat: 0, lng: 180 },
      1,
      32
    )
    expect(points).toHaveLength(33)
    // All points should be valid
    for (const [x, y, z] of points) {
      expect(Number.isNaN(x)).toBe(false)
      expect(Number.isNaN(y)).toBe(false)
      expect(Number.isNaN(z)).toBe(false)
    }
  })
})
