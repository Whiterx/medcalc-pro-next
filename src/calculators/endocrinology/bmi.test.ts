import { describe, expect, it } from 'vitest'
import { calculateBMI, type BMIInput } from './bmi'

describe('calculateBMI — adult BMI', () => {
  it('calculates BMI using kg / m²', () => {
    expect(calculateBMI({ heightCm: 175, weightKg: 80 }).value).toBeCloseTo(26.1224, 3)
  })

  it.each([
    [18.49, 'underweight'],
    [18.5, 'normal'],
    [24.99, 'normal'],
    [25, 'overweight'],
    [29.99, 'overweight'],
    [30, 'obesity-class-1'],
    [34.99, 'obesity-class-1'],
    [35, 'obesity-class-2'],
    [39.99, 'obesity-class-2'],
    [40, 'obesity-class-3'],
  ] as const)('assigns the correct category at BMI %s', (bmi, expected) => {
    const heightCm = 200
    const weightKg = (bmi * (heightCm / 100) ** 2)
    expect(calculateBMI({ heightCm, weightKg }).category).toBe(expected)
  })

  it('returns the adult healthy-weight reference interval for the entered height', () => {
    const result = calculateBMI({ heightCm: 170, weightKg: 70 })
    expect(result.lowerHealthyWeightKg).toBeCloseTo(53.465)
    expect(result.upperHealthyWeightKg).toBeCloseTo(71.961)
  })

  it('accepts positive height and weight beyond former arbitrary limits', () => {
    expect(calculateBMI({ heightCm: 260, weightKg: 600 }).value).toBeCloseTo(88.757, 2)
    expect(calculateBMI({ heightCm: 90, weightKg: 20 }).value).toBeGreaterThan(0)
  })

  it('rejects arithmetic underflow and overflow for BMI and reference weight range', () => {
    expect(() => calculateBMI({ heightCm: Number.MAX_VALUE, weightKg: 70 })).toThrow()
    expect(() => calculateBMI({ heightCm: 1e155, weightKg: 1 })).toThrow()
    expect(() => calculateBMI({ heightCm: 1e150, weightKg: Number.MIN_VALUE })).toThrow()
  })

  it('rejects zero, negative, non-finite and missing inputs', () => {
    expect(() => calculateBMI({ heightCm: 0, weightKg: 70 })).toThrow()
    expect(() => calculateBMI({ heightCm: -1, weightKg: 70 })).toThrow()
    expect(() => calculateBMI({ heightCm: Number.NaN, weightKg: 70 })).toThrow()
    expect(() => calculateBMI({ heightCm: 170, weightKg: 0 })).toThrow()
    expect(() => calculateBMI({ heightCm: 170, weightKg: -1 })).toThrow()
    expect(() => calculateBMI({ heightCm: 170, weightKg: Number.POSITIVE_INFINITY })).toThrow()
    expect(() => calculateBMI(undefined as unknown as BMIInput)).toThrow()
  })
})
