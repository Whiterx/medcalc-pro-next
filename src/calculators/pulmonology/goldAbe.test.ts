import { describe, expect, it } from 'vitest'
import { calculateGOLDABE, type GOLDABEInput } from './goldAbe'

const base: GOLDABEInput = {
  fev1FvcPercent: 60,
  fev1PercentPredicted: 80,
  moderateExacerbations: 0,
  severeExacerbations: 0,
  exacerbationProfile: 'gold2027',
  symptomMethod: 'mmrc',
  symptomScore: 0,
}
const calc = (overrides: Partial<GOLDABEInput>) => calculateGOLDABE({ ...base, ...overrides })

describe('calculateGOLDABE — GOLD 2027 and Russian CPG 2024 profiles', () => {
  it('classifies Group A when obstruction is confirmed, no exacerbations and low symptoms', () => {
    expect(calc({}).group).toBe('A')
  })

  it('classifies Group B at the mMRC threshold and above', () => {
    expect(calc({ symptomScore: 1 }).group).toBe('A')
    expect(calc({ symptomScore: 2 }).group).toBe('B')
    expect(calc({ symptomScore: 4 }).group).toBe('B')
  })

  it('classifies Group B at the CAAT threshold and above', () => {
    expect(calc({ symptomMethod: 'caat', symptomScore: 9 }).group).toBe('A')
    expect(calc({ symptomMethod: 'caat', symptomScore: 10 }).group).toBe('B')
    expect(calc({ symptomMethod: 'caat', symptomScore: 40 }).group).toBe('B')
  })

  it('uses GOLD 2027 threshold: one moderate exacerbation is sufficient for Group E', () => {
    expect(calc({ moderateExacerbations: 1 }).group).toBe('E')
    expect(calc({ severeExacerbations: 1 }).group).toBe('E')
    expect(calc({ moderateExacerbations: 1, symptomScore: 0, symptomMethod: 'caat' }).group).toBe('E')
  })

  it('uses Russian CPG 2024 threshold: two moderate or one severe exacerbation for Group E', () => {
    expect(calc({ exacerbationProfile: 'russian2024', moderateExacerbations: 1 }).group).toBe('A')
    expect(calc({ exacerbationProfile: 'russian2024', moderateExacerbations: 1, symptomScore: 2 }).group).toBe('B')
    expect(calc({ exacerbationProfile: 'russian2024', moderateExacerbations: 2 }).group).toBe('E')
    expect(calc({ exacerbationProfile: 'russian2024', severeExacerbations: 1 }).group).toBe('E')
  })

  it('labels severe exacerbations according to the selected profile', () => {
    const gold = calc({ severeExacerbations: 1, exacerbationProfile: 'gold2027' })
    const russian = calc({ severeExacerbations: 1, exacerbationProfile: 'russian2024' })
    const goldExacerbations = gold.components.find((item) => item.label === 'Обострения за последние 12 месяцев')
    const russianExacerbations = russian.components.find((item) => item.label === 'Обострения за последние 12 месяцев')
    expect(goldExacerbations?.value).toContain('тяжёлые по Rome: 1')
    expect(russianExacerbations?.value).toContain('госпитализация: 1')
    expect(russianExacerbations?.interpretation).toContain('приведшее к госпитализации')
  })

  it('does not confirm obstruction when post-bronchodilator FEV1/FVC is 0.70 or higher', () => {
    expect(calc({ fev1FvcPercent: 69.9 }).spirometricObstruction).toBe(true)
    expect(calc({ fev1FvcPercent: 70 }).spirometricObstruction).toBe(false)
    expect(calc({ fev1FvcPercent: 70 }).group).toBeNull()
    expect(calc({ fev1FvcPercent: 70 }).grade).toBeNull()
  })

  it('assigns spirometric grades at each FEV1 threshold', () => {
    expect(calc({ fev1PercentPredicted: 80 }).grade).toBe(1)
    expect(calc({ fev1PercentPredicted: 79.9 }).grade).toBe(2)
    expect(calc({ fev1PercentPredicted: 50 }).grade).toBe(2)
    expect(calc({ fev1PercentPredicted: 49.9 }).grade).toBe(3)
    expect(calc({ fev1PercentPredicted: 30 }).grade).toBe(3)
    expect(calc({ fev1PercentPredicted: 29.9 }).grade).toBe(4)
  })

  it('accepts positive spirometry values and unbounded nonnegative exacerbation counts', () => {
    expect(calc({ fev1FvcPercent: 100, fev1PercentPredicted: 250, moderateExacerbations: 101 }).spirometricObstruction).toBe(false)
    expect(calc({ moderateExacerbations: 101 }).group).toBe('E')
  })

  it('rejects invalid ranges, non-integer counts and invalid symptom scores', () => {
    expect(() => calc({ fev1FvcPercent: 0 })).toThrow()
    expect(() => calc({ fev1FvcPercent: 100.1 })).toThrow()
    expect(() => calc({ fev1PercentPredicted: 0 })).toThrow()
    expect(() => calc({ moderateExacerbations: -1 })).toThrow()
    expect(() => calc({ moderateExacerbations: 1.5 })).toThrow()
    expect(() => calc({ severeExacerbations: Number.POSITIVE_INFINITY })).toThrow()
    expect(() => calc({ symptomScore: -1 })).toThrow()
    expect(() => calc({ symptomScore: 4.1 })).toThrow()
    expect(() => calc({ symptomMethod: 'caat', symptomScore: 41 })).toThrow()
    expect(() => calc({ exacerbationProfile: 'unknown' as GOLDABEInput['exacerbationProfile'] })).toThrow()
  })
})
