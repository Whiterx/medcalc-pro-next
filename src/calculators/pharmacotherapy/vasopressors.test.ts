import { describe, expect, it } from 'vitest'
import { calculateVasoactiveRate, createEmptyVasoactiveFormValues, formatVasoactiveValue } from './vasopressors'

describe('createEmptyVasoactiveFormValues', () => {
  it('clears dose, weight and concentration whenever a new drug is selected', () => {
    for (const drug of ['norepinephrine', 'epinephrine', 'dopamine', 'dobutamine', 'vasopressin'] as const) {
      expect(createEmptyVasoactiveFormValues(drug)).toEqual({
        drug,
        dose: '',
        weightKg: '',
        concentration: '',
      })
    }
  })
})

describe('formatVasoactiveValue', () => {
  it('preserves small non-zero values instead of rounding them to zero', () => {
    expect(formatVasoactiveValue(0.0001)).toBe('0,0001')
    expect(formatVasoactiveValue(0.000006)).toBe('0,000006')
  })

  it('keeps useful precision for ordinary and large values', () => {
    expect(formatVasoactiveValue(123.456789)).toBe('123,45679')
    expect(formatVasoactiveValue(360)).toBe('360')
  })

  it('does not display non-finite values as clinical numbers', () => {
    expect(formatVasoactiveValue(Number.NaN)).toBe('—')
    expect(formatVasoactiveValue(Number.POSITIVE_INFINITY)).toBe('—')
  })
})

describe('calculateVasoactiveRate', () => {
  it('calculates norepinephrine from mcg/kg/min and labeled mcg/ml concentration', () => {
    const result = calculateVasoactiveRate({ drug: 'norepinephrine', dose: 0.1, weightKg: 70, concentration: 80 })
    expect(result.deliveredDosePerMinute).toBe(7)
    expect(result.infusionRateMlH).toBeCloseTo(5.25, 8)
    expect(result.doseUnit).toBe('мкг/кг/мин')
  })

  it('calculates epinephrine in absolute mcg/min without body weight', () => {
    const result = calculateVasoactiveRate({ drug: 'epinephrine', dose: 1, concentration: 10 })
    expect(result.weightKg).toBeNull()
    expect(result.doseUnit).toBe('мкг/мин')
    expect(result.deliveredDosePerMinute).toBe(1)
    expect(result.infusionRateMlH).toBeCloseTo(6, 8)
  })

  it('calculates dopamine and dobutamine as weight-based doses', () => {
    for (const drug of ['dopamine', 'dobutamine'] as const) {
      const result = calculateVasoactiveRate({ drug, dose: 2, weightKg: 50, concentration: 100 })
      expect(result.deliveredDosePerMinute).toBe(100)
      expect(result.infusionRateMlH).toBeCloseTo(60, 8)
    }
  })

  it('calculates vasopressin in units/min without body weight', () => {
    const result = calculateVasoactiveRate({ drug: 'vasopressin', dose: 0.03, concentration: 0.4 })
    expect(result.concentrationUnit).toBe('Ед/мл')
    expect(result.infusionRateMlH).toBeCloseTo(4.5, 8)
    expect(result.deliveredDoseUnit).toBe('Ед/мин')
    expect(result.weightKg).toBeNull()
  })

  it('does not impose a universal high infusion-rate threshold', () => {
    const result = calculateVasoactiveRate({ drug: 'norepinephrine', dose: 3, weightKg: 100, concentration: 50 })
    expect(result.infusionRateMlH).toBeCloseTo(360, 8)
  })

  it('rejects missing weight for weight-based drugs', () => {
    expect(() => calculateVasoactiveRate({ drug: 'norepinephrine', dose: 0.1, concentration: 80 })).toThrow()
  })

  it('accepts exact technical upper bounds without treating them as clinical recommendations', () => {
    const result = calculateVasoactiveRate({ drug: 'norepinephrine', dose: 1000, weightKg: 500, concentration: 100000 })
    expect(result.infusionRateMlH).toBeCloseTo(300, 8)
  })

  it('rejects values outside technical bounds and non-finite values', () => {
    expect(() => calculateVasoactiveRate({ drug: 'norepinephrine', dose: 0, weightKg: 70, concentration: 80 })).toThrow()
    expect(() => calculateVasoactiveRate({ drug: 'vasopressin', dose: 0.03, concentration: 0 })).toThrow()
    expect(() => calculateVasoactiveRate({ drug: 'dobutamine', dose: 1, weightKg: 501, concentration: 100 })).toThrow()
    expect(() => calculateVasoactiveRate({ drug: 'norepinephrine', dose: 1000.1, weightKg: 70, concentration: 80 })).toThrow()
    expect(() => calculateVasoactiveRate({ drug: 'norepinephrine', dose: 1, weightKg: 70, concentration: 100000.1 })).toThrow()
    expect(() => calculateVasoactiveRate({ drug: 'epinephrine', dose: Number.NaN, concentration: 10 })).toThrow()
    expect(() => calculateVasoactiveRate({ drug: 'vasopressin', dose: 1, concentration: Number.POSITIVE_INFINITY })).toThrow()
  })
})
