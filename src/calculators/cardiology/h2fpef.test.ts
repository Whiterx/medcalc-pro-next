import { describe, expect, it } from 'vitest'
import { calculateH2FPEF, type H2FPEFInput } from './h2fpef'

const base: H2FPEFInput = {
  ageYears: 60,
  bmi: 29.9,
  antihypertensiveCount: 1,
  atrialFibrillation: 'none',
  paspMmHg: 35,
  eOverEPrime: 9,
  lvefAtLeast50: true,
}
const calc = (overrides: Partial<H2FPEFInput>) => calculateH2FPEF({ ...base, ...overrides })

describe('calculateH2FPEF', () => {
  it('rejects a missing input object', () => {
    expect(() => calculateH2FPEF(null as unknown as H2FPEFInput)).toThrow()
  })

  it('returns zero points when all criteria are below their thresholds', () => {
    const result = calc({})
    expect(result.score).toBe(0)
    expect(result.category).toBe('low')
  })

  it('uses the Russian guideline BMI threshold ≥30', () => {
    expect(calc({ bmi: 29.9 }).components[0].points).toBe(0)
    expect(calc({ bmi: 30 }).components[0].points).toBe(2)
    expect(calc({ bmi: 30.1 }).components[0].points).toBe(2)
  })

  it('applies one point for two or more antihypertensive medicines', () => {
    expect(calc({ antihypertensiveCount: 1 }).components[1].points).toBe(0)
    expect(calc({ antihypertensiveCount: 2 }).components[1].points).toBe(1)
  })

  it('assigns three points only for the AF types specified in Russian CPG 2024', () => {
    expect(calc({ atrialFibrillation: 'none' }).components[2].points).toBe(0)
    expect(calc({ atrialFibrillation: 'paroxysmal' }).components[2].points).toBe(3)
    expect(calc({ atrialFibrillation: 'permanent' }).components[2].points).toBe(3)
    expect(() => calculateH2FPEF({ ...base, atrialFibrillation: 'persistent' as H2FPEFInput['atrialFibrillation'] })).toThrow()
  })

  it('applies the PASP threshold strictly above 35 mmHg', () => {
    expect(calc({ paspMmHg: 35 }).components[3].points).toBe(0)
    expect(calc({ paspMmHg: 35.1 }).components[3].points).toBe(1)
  })

  it('applies the age threshold strictly above 60 years', () => {
    expect(calc({ ageYears: 60 }).components[4].points).toBe(0)
    expect(calc({ ageYears: 61 }).components[4].points).toBe(1)
  })

  it('applies the E/e′ threshold strictly above 9', () => {
    expect(calc({ eOverEPrime: 9 }).components[5].points).toBe(0)
    expect(calc({ eOverEPrime: 9.1 }).components[5].points).toBe(1)
  })

  it('classifies low, intermediate and high probability bands', () => {
    expect(calc({ bmi: 30 }).category).toBe('intermediate')
    expect(calc({ atrialFibrillation: 'paroxysmal', bmi: 30, antihypertensiveCount: 2 }).category).toBe('high')
    expect(calc({ atrialFibrillation: 'paroxysmal', bmi: 30, antihypertensiveCount: 2 }).score).toBe(6)
  })

  it('can reach the maximum score of 9 when all six criteria are present', () => {
    const result = calc({ ageYears: 61, bmi: 30, antihypertensiveCount: 2, atrialFibrillation: 'permanent', paspMmHg: 35.1, eOverEPrime: 9.1 })
    expect(result.score).toBe(9)
    expect(result.category).toBe('high')
  })

  it('requires documented LVEF of at least 50%', () => {
    expect(() => calc({ lvefAtLeast50: false })).toThrow()
    expect(() => calc({ lvefAtLeast50: 'yes' as unknown as boolean })).toThrow()
  })

  it('accepts positive values above former arbitrary upper limits', () => {
    const result = calc({ ageYears: 121, bmi: 150, antihypertensiveCount: 100, atrialFibrillation: 'permanent', paspMmHg: 200, eOverEPrime: 60 })
    expect(result.score).toBe(9)
  })

  it('rejects invalid numeric inputs, AF type and non-integer counts', () => {
    expect(() => calc({ ageYears: 17 })).toThrow()
    expect(() => calc({ ageYears: 60.5 })).toThrow()
    expect(() => calc({ bmi: 0 })).toThrow()
    expect(() => calc({ antihypertensiveCount: -1 })).toThrow()
    expect(() => calc({ antihypertensiveCount: 1.5 })).toThrow()
    expect(() => calc({ paspMmHg: 0 })).toThrow()
    expect(() => calc({ eOverEPrime: 0 })).toThrow()
    expect(() => calc({ atrialFibrillation: 'unknown' as H2FPEFInput['atrialFibrillation'] })).toThrow()
  })
})
