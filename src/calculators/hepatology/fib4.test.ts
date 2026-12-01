import { describe, expect, it } from 'vitest'
import { calculateFIB4, classifyFIB4 } from './fib4'
const russian = 'russian' as const
const international = 'international' as const

describe('calculateFIB4', () => {
  it('calculates the published example (45 × 110) / (99 × √100) = 5', () => {
    const result = calculateFIB4({ ageYears: 45, astUL: 110, altUL: 100, platelets10e9L: 99, thresholdProfile: russian })
    expect(result.value).toBeCloseTo(5, 10)
    expect(result.category).toBe('high')
    expect(result.upperRiskCutoff).toBe(3.25)
  })

  it('uses Russian guideline cutoffs 1.3/3.25 and the age-adjusted lower cutoff after 65', () => {
    expect(classifyFIB4(1.299, 64, russian).category).toBe('low')
    expect(classifyFIB4(1.3, 65, russian).category).toBe('intermediate')
    expect(classifyFIB4(1.99, 66, russian).category).toBe('low')
    expect(classifyFIB4(2.0, 66, russian).category).toBe('intermediate')
    expect(classifyFIB4(3.25, 66, russian).category).toBe('intermediate')
    expect(classifyFIB4(3.251, 66, russian).category).toBe('high')
    expect(classifyFIB4(1.3, 66, russian).lowerRiskCutoff).toBe(2.0)
    expect(classifyFIB4(3.25, 66, russian).upperRiskCutoff).toBe(3.25)
  })

  it('uses the international upper cutoff and age-adjusted lower threshold only after age 65', () => {
    expect(classifyFIB4(1.299, 64, international).category).toBe('low')
    expect(classifyFIB4(1.3, 64, international).category).toBe('intermediate')
    expect(classifyFIB4(1.99, 65, international).category).toBe('intermediate')
    expect(classifyFIB4(1.99, 66, international).category).toBe('low')
    expect(classifyFIB4(2.0, 66, international).category).toBe('intermediate')
    expect(classifyFIB4(2.67, 50, international).category).toBe('intermediate')
    expect(classifyFIB4(2.671, 50, international).category).toBe('high')
  })

  it('does not apply standard cutoffs below age 35 in either profile', () => {
    expect(classifyFIB4(0.5, 34, russian).category).toBe('limited-accuracy')
    expect(classifyFIB4(9, 18, international).category).toBe('limited-accuracy')
  })

  it('accepts valid positive inputs above former arbitrary upper limits', () => {
    expect(calculateFIB4({ ageYears: 121, astUL: 1101, altUL: 1001, platelets10e9L: 2001, thresholdProfile: russian }).value).toBeGreaterThan(0)
  })

  it('validates age, enzymes, platelets and threshold profile', () => {
    expect(() => calculateFIB4({ ageYears: 17, astUL: 20, altUL: 20, platelets10e9L: 200, thresholdProfile: russian })).toThrow()
    expect(() => calculateFIB4({ ageYears: 35.5, astUL: 20, altUL: 20, platelets10e9L: 200, thresholdProfile: russian })).toThrow()
    expect(() => calculateFIB4({ ageYears: 50, astUL: 0, altUL: 20, platelets10e9L: 200, thresholdProfile: russian })).toThrow()
    expect(() => calculateFIB4({ ageYears: 50, astUL: 20, altUL: 0, platelets10e9L: 200, thresholdProfile: russian })).toThrow()
    expect(() => calculateFIB4({ ageYears: 50, astUL: 20, altUL: 20, platelets10e9L: 0, thresholdProfile: russian })).toThrow()
    expect(() => calculateFIB4({ ageYears: 50, astUL: Number.NaN, altUL: 20, platelets10e9L: 200, thresholdProfile: russian })).toThrow()
    expect(() => calculateFIB4({ ageYears: 50, astUL: 20, altUL: 20, platelets10e9L: 200, thresholdProfile: 'unknown' as typeof russian })).toThrow()
  })
})
