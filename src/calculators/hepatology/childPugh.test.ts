import { describe, expect, it } from 'vitest'
import { calculateChildPugh, classifyChildPugh, type ChildPughInput } from './childPugh'
const base: ChildPughInput = { bilirubin: 1, albumin: 1, coagulationMethod: 'inr', coagulation: 1, ascites: 1, encephalopathy: 1 }
describe('calculateChildPugh', () => {
  it('calculates minimum score and class A', () => {
    const result = calculateChildPugh(base)
    expect(result.score).toBe(5)
    expect(result.classification).toBe('A')
    expect(result.criteria).toHaveLength(5)
  })
  it('calculates class A upper boundary at six points', () => {
    expect(calculateChildPugh({ ...base, bilirubin: 2 }).classification).toBe('A')
  })
  it('calculates class B boundaries', () => {
    expect(classifyChildPugh(7).classification).toBe('B')
    expect(classifyChildPugh(9).classification).toBe('B')
  })
  it('calculates class C boundaries', () => {
    expect(classifyChildPugh(10).classification).toBe('C')
    expect(classifyChildPugh(15).classification).toBe('C')
  })
  it('reports exact bilirubin thresholds converted from the 2025 Russian guideline units', () => {
    const interpretation = calculateChildPugh(base).criteria.find((item) => item.key === 'bilirubin')?.interpretation
    expect(interpretation).toContain('<34,2 мкмоль/л (<2,0 мг/дл)')
    expect(interpretation).toContain('34,2–51,3 мкмоль/л (2,0–3,0 мг/дл)')
    expect(interpretation).toContain('>51,3 мкмоль/л (>3,0 мг/дл)')
  })
  it('calculates maximum score', () => {
    expect(calculateChildPugh({ bilirubin: 3, albumin: 3, coagulationMethod: 'inr', coagulation: 3, ascites: 3, encephalopathy: 3 }).score).toBe(15)
  })
  it('adds each score component independently', () => {
    const keys = ['bilirubin', 'albumin', 'coagulation', 'ascites', 'encephalopathy'] as const
    for (const key of keys) expect(calculateChildPugh({ ...base, [key]: 3 }).score).toBe(7)
  })
  it('supports the INR variant', () => {
    const result = calculateChildPugh({ ...base, coagulationMethod: 'inr', coagulation: 2 })
    expect(result.criteria.find((item) => item.key === 'coagulation')?.label).toBe('МНО (INR)')
    expect(result.criteria.find((item) => item.key === 'coagulation')?.interpretation).toContain('1,7–2,3')
  })
  it('supports the Russian guideline prothrombin-time prolongation variant', () => {
    const result = calculateChildPugh({ ...base, coagulationMethod: 'ptProlongation', coagulation: 3 })
    expect(result.criteria.find((item) => item.key === 'coagulation')?.label).toBe('Удлинение протромбинового времени')
    expect(result.criteria.find((item) => item.key === 'coagulation')?.interpretation).toBe('Удлинение ПВ 1–3 с = 1; 4–6 с = 2; >6 с = 3.')
  })
  it('rejects missing, null, non-integer and out-of-range values', () => {
    expect(() => calculateChildPugh({ ...base, bilirubin: undefined })).toThrow()
    expect(() => calculateChildPugh({ ...base, albumin: null })).toThrow()
    expect(() => calculateChildPugh({ ...base, coagulation: 2.5 })).toThrow()
    expect(() => calculateChildPugh({ ...base, ascites: 0 })).toThrow()
    expect(() => calculateChildPugh({ ...base, encephalopathy: 4 })).toThrow()
    expect(() => calculateChildPugh({ ...base, coagulationMethod: 'unknown' })).toThrow()
    expect(() => calculateChildPugh({ ...base, coagulation: undefined })).toThrow()
  })
  it('reports the exact albumin, ascites and encephalopathy scoring categories', () => {
    const result = calculateChildPugh(base)
    expect(result.criteria.find((item) => item.key === 'albumin')?.interpretation).toBe('>35 г/л = 1; 28–35 г/л = 2; <28 г/л = 3.')
    expect(result.criteria.find((item) => item.key === 'ascites')?.interpretation).toBe('Нет = 1; небольшой = 2; умеренный/большой = 3.')
    expect(result.criteria.find((item) => item.key === 'encephalopathy')?.interpretation).toBe('Нет = 1; степень I–II = 2; степень III–IV = 3.')
  })
  it('rejects totals outside the possible score range', () => {
    expect(() => classifyChildPugh(4)).toThrow()
    expect(() => classifyChildPugh(16)).toThrow()
    expect(() => classifyChildPugh(7.5)).toThrow()
  })
})
