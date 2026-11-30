export interface BMIInput {
  heightCm: number
  weightKg: number
}

export type BMICategory =
  | 'underweight'
  | 'normal'
  | 'overweight'
  | 'obesity-class-1'
  | 'obesity-class-2'
  | 'obesity-class-3'

export interface BMIResult {
  value: number
  category: BMICategory
  categoryLabel: string
  lowerHealthyWeightKg: number
  upperHealthyWeightKg: number
}

export function calculateBMI(input: BMIInput): BMIResult {
  if (!input || typeof input !== 'object') throw new Error('Укажите рост и массу тела.')
  if (!Number.isFinite(input.heightCm) || input.heightCm <= 0) {
    throw new Error('Рост должен быть конечным числом больше 0 см.')
  }
  if (!Number.isFinite(input.weightKg) || input.weightKg <= 0) {
    throw new Error('Масса тела должна быть конечным числом больше 0 кг.')
  }

  const heightM = input.heightCm / 100
  const heightSquared = heightM * heightM
  if (!Number.isFinite(heightM) || heightM <= 0 || !Number.isFinite(heightSquared) || heightSquared <= 0) {
    throw new Error('Не удалось рассчитать ИМТ: проверьте рост и массу тела.')
  }
  const value = input.weightKg / heightSquared
  const lowerHealthyWeightKg = 18.5 * heightSquared
  const upperHealthyWeightKg = 24.9 * heightSquared
  if (!Number.isFinite(value) || value <= 0 || !Number.isFinite(lowerHealthyWeightKg) || !Number.isFinite(upperHealthyWeightKg)) {
    throw new Error('Не удалось рассчитать ИМТ: проверьте рост и массу тела.')
  }
  let category: BMICategory
  let categoryLabel: string

  if (value < 18.5) {
    category = 'underweight'
    categoryLabel = 'Недостаточная масса тела'
  } else if (value < 25) {
    category = 'normal'
    categoryLabel = 'Нормальная масса тела'
  } else if (value < 30) {
    category = 'overweight'
    categoryLabel = 'Избыточная масса тела'
  } else if (value < 35) {
    category = 'obesity-class-1'
    categoryLabel = 'Ожирение I степени'
  } else if (value < 40) {
    category = 'obesity-class-2'
    categoryLabel = 'Ожирение II степени'
  } else {
    category = 'obesity-class-3'
    categoryLabel = 'Ожирение III степени'
  }

  return {
    value,
    category,
    categoryLabel,
    lowerHealthyWeightKg,
    upperHealthyWeightKg,
  }
}
