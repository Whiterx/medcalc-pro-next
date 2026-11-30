import { describe, expect, it } from 'vitest'
import { calculateHuntHessWFNS } from './huntHessWFNS'

describe('calculateHuntHessWFNS', () => {
  it('returns Hunt–Hess I and WFNS I for GCS 15 without gross neurological deficit', () => {
    const result = calculateHuntHessWFNS({ huntHessGrade: 1, gcs: 15, grossNeurologicalDeficit: 'absent' })
    expect(result.huntHess.grade).toBe(1)
    expect(result.wfns.grade).toBe(1)
  })
  it('distinguishes WFNS II and III for GCS 13–14 by gross neurological deficit', () => {
    expect(calculateHuntHessWFNS({ huntHessGrade: 2, gcs: 14, grossNeurologicalDeficit: 'absent' }).wfns.grade).toBe(2)
    expect(calculateHuntHessWFNS({ huntHessGrade: 2, gcs: 13, grossNeurologicalDeficit: 'present' }).wfns.grade).toBe(3)
  })
  it('assigns WFNS IV and V without requiring a deficit field', () => {
    expect(calculateHuntHessWFNS({ huntHessGrade: 4, gcs: 12 }).wfns.grade).toBe(4)
    expect(calculateHuntHessWFNS({ huntHessGrade: 5, gcs: 3 }).wfns.grade).toBe(5)
  })
  it('still calculates Hunt–Hess when GCS is unavailable or unreliable', () => {
    const result = calculateHuntHessWFNS({ huntHessGrade: 3 })
    expect(result.huntHess.grade).toBe(3)
    expect(result.wfns.grade).toBeNull()
    expect(result.wfns.classifiable).toBe(false)
    expect(result.wfns.description).toContain('WFNS не рассчитывается')
  })
  it('does not classify WFNS I–III when the required gross deficit assessment is missing', () => {
    expect(calculateHuntHessWFNS({ huntHessGrade: 1, gcs: 15 }).wfns.classifiable).toBe(false)
    expect(calculateHuntHessWFNS({ huntHessGrade: 2, gcs: 14 }).wfns.classifiable).toBe(false)
  })
  it('does not silently classify GCS 15 with a gross neurological deficit', () => {
    const result = calculateHuntHessWFNS({ huntHessGrade: 1, gcs: 15, grossNeurologicalDeficit: 'present' })
    expect(result.wfns.classifiable).toBe(false)
    expect(result.wfns.grade).toBeNull()
  })
  it('shows the base Hunt–Hess grade when modifier assessment is not confirmed', () => {
    const result = calculateHuntHessWFNS({ huntHessGrade: 2 })
    expect(result.huntHess.grade).toBe(2)
    expect(result.huntHess.modifierApplied).toBe(false)
    expect(result.huntHess.modifierDescription).toContain('не подтверждена')
  })
  it('applies one less-favourable Hunt–Hess grade when a confirmed modifier is present', () => {
    const result = calculateHuntHessWFNS({ huntHessGrade: 2, seriousSystemicDisease: true, modifierAssessmentConfirmed: true })
    expect(result.huntHess.grade).toBe(3)
    expect(result.huntHess.baseGrade).toBe(2)
    expect(result.huntHess.modifierApplied).toBe(true)
  })
  it('does not stack both confirmed modifiers and caps at grade V', () => {
    const both = calculateHuntHessWFNS({ huntHessGrade: 2, seriousSystemicDisease: true, angiographicVasospasm: true, modifierAssessmentConfirmed: true })
    expect(both.huntHess.grade).toBe(3)
    expect(both.huntHess.baseGrade).toBe(2)
    expect(calculateHuntHessWFNS({ huntHessGrade: 5, gcs: 3, seriousSystemicDisease: true, modifierAssessmentConfirmed: true }).huntHess.grade).toBe(5)
  })
  it('requires explicit confirmation before applying a selected modifier', () => {
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 1, seriousSystemicDisease: true })).toThrow()
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 1, angiographicVasospasm: true, modifierAssessmentConfirmed: false })).toThrow()
  })
  it('rejects invalid modifier and neurological deficit values', () => {
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 1, seriousSystemicDisease: 'yes' })).toThrow()
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 1, angiographicVasospasm: 1 })).toThrow()
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 1, grossNeurologicalDeficit: 'yes' })).toThrow()
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 1, modifierAssessmentConfirmed: 'yes' })).toThrow()
  })
  it('validates Hunt–Hess and supplied GCS boundaries', () => {
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 0 })).toThrow()
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 6 })).toThrow()
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 1, gcs: 2 })).toThrow()
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 1, gcs: 16 })).toThrow()
    expect(() => calculateHuntHessWFNS({ huntHessGrade: 1, gcs: 14.5 })).toThrow()
  })
  it('rejects missing input', () => {
    expect(() => calculateHuntHessWFNS(undefined as never)).toThrow()
  })
})
