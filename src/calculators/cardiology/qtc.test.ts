import { describe, expect, it } from 'vitest'
import { calculateQTC, type QTCInput } from './qtc'

const base: QTCInput = { qtMs: 400, rrMs: 1000, formula: 'bazett', sex: 'male' }
const calc = (overrides: Partial<QTCInput>) => calculateQTC({ ...base, ...overrides })

describe('calculateQTC', () => {
  it('calculates Bazett, Fridericia and Hodges correctly at 60 bpm', () => {
    expect(calc({ formula: 'bazett' }).qtcMs).toBeCloseTo(400, 8)
    expect(calc({ formula: 'fridericia' }).qtcMs).toBeCloseTo(400, 8)
    expect(calc({ formula: 'hodges' }).qtcMs).toBeCloseTo(400, 8)
  })

  it('uses the correct formula at a faster heart rate', () => {
    expect(calc({ qtMs: 360, rrMs: 500, formula: 'bazett' }).qtcMs).toBeCloseTo(509.1169, 3)
    expect(calc({ qtMs: 360, rrMs: 500, formula: 'fridericia' }).qtcMs).toBeCloseTo(453.57158, 4)
    expect(calc({ qtMs: 360, rrMs: 500, formula: 'hodges' }).qtcMs).toBeCloseTo(465, 8)
    expect(calc({ qtMs: 360, rrMs: 500 }).heartRateBpm).toBe(120)
  })

  it('applies the male prolonged-QTc threshold strictly above 450 ms', () => {
    expect(calc({ qtMs: 449.9 }).category).toBe('normal')
    expect(calc({ qtMs: 450 }).category).toBe('normal')
    expect(calc({ qtMs: 450.1 }).category).toBe('prolonged')
  })

  it('applies the female prolonged-QTc threshold at 460 ms', () => {
    expect(calc({ sex: 'female', qtMs: 459.9 }).category).toBe('normal')
    expect(calc({ sex: 'female', qtMs: 460 }).category).toBe('prolonged')
  })

  it('identifies the sex-specific 99th-percentile upper limits', () => {
    expect(calc({ qtMs: 469.9 }).above99thPercentile).toBe(false)
    expect(calc({ qtMs: 470 }).above99thPercentile).toBe(true)
    expect(calc({ sex: 'female', qtMs: 479.9 }).above99thPercentile).toBe(false)
    expect(calc({ sex: 'female', qtMs: 480 }).above99thPercentile).toBe(true)
  })

  it('marks QTc above 500 ms as markedly prolonged', () => {
    expect(calc({ qtMs: 499.9 }).category).toBe('prolonged')
    expect(calc({ qtMs: 500 }).category).toBe('prolonged')
    expect(calc({ qtMs: 500.1 }).category).toBe('markedly-prolonged')
    expect(calc({ sex: 'female', qtMs: 500.1 }).category).toBe('markedly-prolonged')
  })

  it('accepts finite positive intervals beyond former arbitrary caps', () => {
    expect(calc({ qtMs: 1200, rrMs: 3500 }).qtcMs).toBeGreaterThan(0)
  })

  it('rejects zero, non-finite intervals and missing categorical choices', () => {
    expect(() => calc({ qtMs: 0 })).toThrow()
    expect(() => calc({ qtMs: Number.NaN })).toThrow()
    expect(() => calc({ rrMs: 0 })).toThrow()
    expect(() => calc({ rrMs: Number.POSITIVE_INFINITY })).toThrow()
    expect(() => calculateQTC(undefined as unknown as QTCInput)).toThrow()
    expect(() => calculateQTC({ ...base, formula: '' as QTCInput['formula'] })).toThrow()
    expect(() => calculateQTC({ ...base, sex: '' as QTCInput['sex'] })).toThrow()
    expect(() => calculateQTC({ qtMs: 1, rrMs: 1e12, formula: 'hodges', sex: 'male' })).toThrow()
  })
})
