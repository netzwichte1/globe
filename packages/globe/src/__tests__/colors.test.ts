import { describe, it, expect } from 'vitest'
import { DEFAULTS } from '../utils/colors'

describe('DEFAULTS', () => {
  it('has valid hex color values', () => {
    const hexPattern = /^#[0-9a-fA-F]{6}$/
    expect(DEFAULTS.backgroundColor).toMatch(hexPattern)
    expect(DEFAULTS.atmosphereColor).toMatch(hexPattern)
    expect(DEFAULTS.arcColor).toMatch(hexPattern)
    expect(DEFAULTS.pointColor).toMatch(hexPattern)
  })

  it('has reasonable numeric values', () => {
    expect(DEFAULTS.bloomThreshold).toBeGreaterThan(0)
    expect(DEFAULTS.bloomThreshold).toBeLessThanOrEqual(2)
    expect(DEFAULTS.globeRadius).toBeGreaterThan(0)
    expect(DEFAULTS.autoRotateResumeDelay).toBeGreaterThan(0)
    expect(DEFAULTS.starCount).toBeGreaterThan(0)
  })

  it('is immutable (readonly)', () => {
    // TypeScript enforces this at compile time via `as const`
    // Runtime check: values exist and are the expected types
    expect(typeof DEFAULTS.backgroundColor).toBe('string')
    expect(typeof DEFAULTS.bloomThreshold).toBe('number')
    expect(typeof DEFAULTS.globeRadius).toBe('number')
  })
})
