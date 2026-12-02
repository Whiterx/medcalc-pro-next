import { describe, expect, it } from 'vitest'
import { calculateCaprini, CAPRINI_FACTORS, type CapriniInput } from './caprini'

const emptyFactors = Object.fromEntries(CAPRINI_FACTORS.map((factor) => [factor.key, false])) as CapriniInput['factors']
const input = (ageYears: number, factors: Partial<CapriniInput['factors']> = {}): CapriniInput => ({
  ageYears,
  factors: { ...emptyFactors, ...factors },
})

describe('calculateCaprini', () => {
  it('returns very low risk for a patient younger than 41 with no other factors', () => {
    const result = calculateCaprini(input(40))
    expect(result.score).toBe(0)
    expect(result.risk).toBe('very-low')
    expect(result.appendixRisk).toBe('low')
  })

  it('applies mutually exclusive age bands at every boundary', () => {
    expect(calculateCaprini(input(40)).score).toBe(0)
    expect(calculateCaprini(input(41)).score).toBe(1)
    expect(calculateCaprini(input(60)).score).toBe(1)
    expect(calculateCaprini(input(61)).score).toBe(2)
    expect(calculateCaprini(input(74)).score).toBe(2)
    expect(calculateCaprini(input(75)).score).toBe(3)
  })

  it('applies each published factor weight', () => {
    const factorByPoints = CAPRINI_FACTORS.find((factor) => factor.points === 1)!
    const twoPointFactor = CAPRINI_FACTORS.find((factor) => factor.points === 2)!
    const threePointFactor = CAPRINI_FACTORS.find((factor) => factor.points === 3)!
    const fivePointFactor = CAPRINI_FACTORS.find((factor) => factor.points === 5)!
    expect(calculateCaprini(input(18, { [factorByPoints.key]: true })).score).toBe(1)
    expect(calculateCaprini(input(18, { [twoPointFactor.key]: true })).score).toBe(2)
    expect(calculateCaprini(input(18, { [threePointFactor.key]: true })).score).toBe(3)
    expect(calculateCaprini(input(18, { [fivePointFactor.key]: true })).score).toBe(5)
  })

  it('classifies the main-text risk categories correctly', () => {
    expect(calculateCaprini(input(40, { lowerLimbEdema: true })).risk).toBe('very-low')
    expect(calculateCaprini(input(40, { malignancy: true })).risk).toBe('low')
    expect(calculateCaprini(input(40, { personalVTE: true })).risk).toBe('moderate')
    expect(calculateCaprini(input(40, { personalVTE: true, familyVTE: true })).risk).toBe('high')
  })

  it('preserves the more granular Appendix G6 classification at every boundary', () => {
    expect(calculateCaprini(input(40, { malignancy: true })).appendixRisk).toBe('low') // 2
    expect(calculateCaprini(input(40, { personalVTE: true })).appendixRisk).toBe('moderate') // 3
    expect(calculateCaprini(input(40, { personalVTE: true, lowerLimbEdema: true })).appendixRisk).toBe('moderate') // 4
    expect(calculateCaprini(input(40, { personalVTE: true, malignancy: true })).appendixRisk).toBe('high') // 5
    expect(calculateCaprini(input(40, { personalVTE: true, malignancy: true, factorVLeiden: true })).appendixRisk).toBe('high') // 8
    expect(calculateCaprini(input(40, { personalVTE: true, familyVTE: true, factorVLeiden: true })).appendixRisk).toBe('very-high') // 9
    expect(calculateCaprini(input(40, { personalVTE: true, familyVTE: true, factorVLeiden: true, lowerLimbEdema: true })).appendixRisk).toBe('very-high') // 10
    expect(calculateCaprini(input(40, { personalVTE: true, familyVTE: true, factorVLeiden: true, lowerLimbEdema: true, varicoseVeins: true })).appendixRisk).toBe('extremely-high') // 11
  })

  it('scores the additional thrombophilia factor listed in Appendix G6', () => {
    expect(calculateCaprini(input(40, { otherThrombophilia: true })).score).toBe(3)
  })

  it('rejects missing, fractional, and out-of-range ages', () => {
    expect(() => calculateCaprini(input(null as unknown as number))).toThrow()
    expect(() => calculateCaprini(input(40.5))).toThrow()
    expect(() => calculateCaprini(input(17))).toThrow()
    expect(() => calculateCaprini(input(121))).toThrow()
  })

  it('rejects incomplete factor assessment', () => {
    const invalid = input(55)
    delete (invalid.factors as Partial<CapriniInput['factors']>).lowerLimbEdema
    expect(() => calculateCaprini(invalid)).toThrow()
  })

  it('rejects non-boolean factor values', () => {
    expect(() => calculateCaprini(input(55, { lowerLimbEdema: 1 as unknown as boolean }))).toThrow()
  })
})
