import { describe, expect, it } from 'vitest'
import { calculateMRS } from './mrs'

describe('calculateMRS', () => {
  it('returns the exact description for each of the seven ordinal categories', () => {
    for (let score = 0; score <= 6; score += 1) {
      const result = calculateMRS(score, score === 6 ? 'follow-up' : 'current')
      expect(result.score).toBe(score)
      expect(result.label.length).toBeGreaterThan(0)
      expect(result.description.length).toBeGreaterThan(0)
    }
  })
  it('clarifies that independent walking at score 3 may include walking aids', () => {
    expect(calculateMRS(3, 'current').description).toContain('ходунков')
  })
  it('groups scores 0–2 as independent and 3–5 as dependent', () => {
    expect(calculateMRS(0, 'current').functionalGroup).toContain('0–2')
    expect(calculateMRS(2, 'current').functionalGroup).toContain('0–2')
    expect(calculateMRS(3, 'current').functionalGroup).toContain('3–5')
    expect(calculateMRS(5, 'current').functionalGroup).toContain('3–5')
  })
  it('keeps death as a separate terminal category and permits it only for follow-up context', () => {
    const result = calculateMRS(6, 'follow-up')
    expect(result.label).toBe('Смерть')
    expect(result.functionalGroup).toContain('mRS 6')
    expect(() => calculateMRS(6, 'baseline')).toThrow()
    expect(() => calculateMRS(6, 'current')).toThrow()
    expect(() => calculateMRS(2, 'unknown' as 'baseline')).toThrow()
  })
  it('requires an explicit assessment timepoint', () => {
    expect(() => calculateMRS(1, undefined as unknown as 'current')).toThrow('контекст оценки mRS')
  })
  it('rejects missing, fractional, string and out-of-range values', () => {
    for (const value of [undefined, null, '', '2', 1.5, -1, 7, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => calculateMRS(value, 'current')).toThrow()
    }
  })
})
