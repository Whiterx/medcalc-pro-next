import { describe, expect, it } from 'vitest'
import { calculatePerformanceStatus, type PerformanceStatusInput } from './performanceStatus'

const current = (overrides: Partial<PerformanceStatusInput>) => calculatePerformanceStatus({ assessmentContext: 'current', ...overrides })

describe('calculatePerformanceStatus', () => {
  it('calculates ECOG alone for a living patient', () => {
    const result = current({ ecog: 2 })
    expect(result.ecog?.score).toBe(2)
    expect(result.karnofsky).toBeNull()
    expect(result.assessmentContext).toBe('current')
  })

  it('calculates Karnofsky alone for a living patient', () => {
    const result = current({ karnofsky: 70 })
    expect(result.ecog).toBeNull()
    expect(result.karnofsky?.score).toBe(70)
  })

  it('returns both scales independently without converting one to the other', () => {
    const result = current({ ecog: 1, karnofsky: 80 })
    expect(result.ecog?.score).toBe(1)
    expect(result.karnofsky?.score).toBe(80)
  })

  it('supports full ECOG and Karnofsky ranges for living patients', () => {
    expect(current({ ecog: 0 }).ecog?.label).toContain('Полностью активен')
    for (let score = 10; score <= 100; score += 10) {
      expect(current({ karnofsky: score }).karnofsky?.score).toBe(score)
    }
  })

  it('allows death codes only in retrospective-death context', () => {
    expect(() => current({ ecog: 5 })).toThrow()
    expect(() => current({ karnofsky: 0 })).toThrow()
    const ecogDeath = calculatePerformanceStatus({ assessmentContext: 'retrospective-death', ecog: 5 })
    const kpsDeath = calculatePerformanceStatus({ assessmentContext: 'retrospective-death', karnofsky: 0 })
    const both = calculatePerformanceStatus({ assessmentContext: 'retrospective-death', ecog: 5, karnofsky: 0 })
    expect(ecogDeath.ecog?.label).toContain('Смерть')
    expect(kpsDeath.karnofsky?.label).toBe('Смерть')
    expect(both.ecog?.score).toBe(5)
  })

  it('rejects mismatched death codes and non-death scores in retrospective-death context', () => {
    expect(() => calculatePerformanceStatus({ assessmentContext: 'retrospective-death', ecog: 5, karnofsky: 80 })).toThrow()
    expect(() => calculatePerformanceStatus({ assessmentContext: 'retrospective-death', ecog: 2, karnofsky: 0 })).toThrow()
    expect(() => calculatePerformanceStatus({ assessmentContext: 'retrospective-death', ecog: 4 })).toThrow()
  })

  it('rejects missing context, both scales missing, out-of-range and non-decile values', () => {
    expect(() => calculatePerformanceStatus({ assessmentContext: 'current' })).toThrow()
    expect(() => calculatePerformanceStatus({} as PerformanceStatusInput)).toThrow()
    expect(() => current({ ecog: -1 })).toThrow()
    expect(() => current({ ecog: 6 })).toThrow()
    expect(() => current({ karnofsky: 55 })).toThrow()
    expect(() => current({ karnofsky: 110 })).toThrow()
    expect(() => current({ ecog: 1.5 })).toThrow()
    expect(() => current({ karnofsky: 75 })).toThrow()
    expect(() => current({ ecog: Number.NaN })).toThrow()
    expect(() => current({ karnofsky: Number.POSITIVE_INFINITY })).toThrow()
    expect(() => calculatePerformanceStatus({ assessmentContext: 'unknown', ecog: 2 } as unknown as PerformanceStatusInput)).toThrow()
  })
})
