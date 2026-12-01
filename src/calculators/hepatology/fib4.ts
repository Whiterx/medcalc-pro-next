export type FIB4ThresholdProfile = 'russian' | 'international'

export interface FIB4Input {
  ageYears: number
  astUL: number
  altUL: number
  platelets10e9L: number
  thresholdProfile: FIB4ThresholdProfile
}

export type FIB4Category = 'low' | 'intermediate' | 'high' | 'limited-accuracy'

export interface FIB4Result {
  value: number
  category: FIB4Category
  categoryLabel: string
  lowerRiskCutoff: number
  upperRiskCutoff: number
  thresholdProfile: FIB4ThresholdProfile
}

export function classifyFIB4(
  value: number,
  ageYears: number,
  thresholdProfile: FIB4ThresholdProfile,
): Pick<FIB4Result, 'category' | 'categoryLabel' | 'lowerRiskCutoff' | 'upperRiskCutoff' | 'thresholdProfile'> {
  if (!Number.isFinite(value) || value < 0) throw new Error('Значение FIB-4 должно быть неотрицательным числом.')
  if (!Number.isInteger(ageYears) || ageYears < 18) throw new Error('Возраст должен быть целым числом не менее 18 лет.')
  if (thresholdProfile !== 'russian' && thresholdProfile !== 'international') {
    throw new Error('Выберите систему порогов FIB-4.')
  }

  // Both the Russian 2024 guideline and AASLD/EASL specify a lower cutoff
  // of 2.0 in patients older than 65 years. Their upper cutoffs differ.
  const lowerRiskCutoff = ageYears > 65 ? 2.0 : 1.3
  const upperRiskCutoff = thresholdProfile === 'russian' ? 3.25 : 2.67

  if (ageYears < 35) {
    return {
      category: 'limited-accuracy',
      categoryLabel: 'Низкая точность FIB-4 в возрасте младше 35 лет',
      lowerRiskCutoff,
      upperRiskCutoff,
      thresholdProfile,
    }
  }
  if (value < lowerRiskCutoff) {
    return { category: 'low', categoryLabel: 'Низкая вероятность выраженного фиброза F3–F4', lowerRiskCutoff, upperRiskCutoff, thresholdProfile }
  }
  if (value <= upperRiskCutoff) {
    return { category: 'intermediate', categoryLabel: 'Промежуточный результат — требуется дальнейшая оценка', lowerRiskCutoff, upperRiskCutoff, thresholdProfile }
  }
  return { category: 'high', categoryLabel: 'Высокий риск выраженного фиброза F3–F4', lowerRiskCutoff, upperRiskCutoff, thresholdProfile }
}

export function calculateFIB4(input: FIB4Input): FIB4Result {
  if (!input || typeof input !== 'object') throw new Error('Заполните возраст, АСТ, АЛТ и количество тромбоцитов.')
  if (!Number.isInteger(input.ageYears) || input.ageYears < 18) {
    throw new Error('Возраст должен быть целым числом не менее 18 лет.')
  }
  if (!Number.isFinite(input.astUL) || input.astUL <= 0) {
    throw new Error('АСТ должна быть конечным числом больше 0 Ед/л.')
  }
  if (!Number.isFinite(input.altUL) || input.altUL <= 0) {
    throw new Error('АЛТ должна быть конечным числом больше 0 Ед/л.')
  }
  if (!Number.isFinite(input.platelets10e9L) || input.platelets10e9L <= 0) {
    throw new Error('Количество тромбоцитов должно быть конечным числом больше 0 ×10⁹/л.')
  }

  const value = (input.ageYears * input.astUL) / (input.platelets10e9L * Math.sqrt(input.altUL))
  if (!Number.isFinite(value)) throw new Error('Не удалось рассчитать FIB-4: проверьте исходные значения.')
  const classification = classifyFIB4(value, input.ageYears, input.thresholdProfile)
  return { value, ...classification }
}
