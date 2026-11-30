export type EGFRSex = 'female' | 'male'
export type EGFRCategory = 'G1' | 'G2' | 'G3a' | 'G3b' | 'G4' | 'G5'

export interface EGFRInput {
  ageYears: number
  sex: EGFRSex
  creatinineUmolL: number
}

export interface EGFRResult {
  value: number
  creatinineMgDl: number
  category: EGFRCategory
  categoryLabel: string
}

export function calculateEGFR2021(input: EGFRInput): EGFRResult {
  if (!input || typeof input !== 'object') {
    throw new Error('Укажите возраст, пол и лабораторный креатинин.')
  }
  if (!Number.isInteger(input.ageYears) || input.ageYears < 18) {
    throw new Error('Возраст должен быть целым числом не менее 18 лет.')
  }
  if (input.sex !== 'female' && input.sex !== 'male') {
    throw new Error('Выберите пол для расчёта по формуле CKD-EPI 2021.')
  }
  if (!Number.isFinite(input.creatinineUmolL) || input.creatinineUmolL <= 0) {
    throw new Error('Креатинин должен быть конечным числом больше 0 мкмоль/л.')
  }

  const creatinineMgDl = input.creatinineUmolL / 88.4
  const kappa = input.sex === 'female' ? 0.7 : 0.9
  const alpha = input.sex === 'female' ? -0.241 : -0.302
  const sexFactor = input.sex === 'female' ? 1.012 : 1
  const ratio = creatinineMgDl / kappa

  const value =
    142 *
    Math.pow(Math.min(ratio, 1), alpha) *
    Math.pow(Math.max(ratio, 1), -1.2) *
    Math.pow(0.9938, input.ageYears) *
    sexFactor

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error('Не удалось получить конечное положительное значение СКФ. Проверьте исходные данные.')
  }

  const { category, categoryLabel } = classifyEGFRCategory(value)
  return { value, creatinineMgDl, category, categoryLabel }
}

export function classifyEGFRCategory(value: number): Pick<EGFRResult, 'category' | 'categoryLabel'> {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('Значение СКФ должно быть конечным неотрицательным числом.')
  }
  if (value >= 90) return { category: 'G1', categoryLabel: 'G1 — нормальная или высокая расчётная СКФ' }
  if (value >= 60) return { category: 'G2', categoryLabel: 'G2 — незначительно сниженная расчётная СКФ' }
  if (value >= 45) return { category: 'G3a', categoryLabel: 'G3a — умеренно сниженная расчётная СКФ' }
  if (value >= 30) return { category: 'G3b', categoryLabel: 'G3b — значительно сниженная расчётная СКФ' }
  if (value >= 15) return { category: 'G4', categoryLabel: 'G4 — резко сниженная расчётная СКФ' }
  return { category: 'G5', categoryLabel: 'G5 — почечная недостаточность по категории СКФ' }
}
