export type LabAnalyte = 'creatinine' | 'urea' | 'bun' | 'glucose' | 'bilirubin' | 'albumin' | 'crp'
export type ConversionDirection = 'si-to-conventional' | 'conventional-to-si'

export interface LabAnalyteDefinition {
  id: LabAnalyte
  label: string
  siUnit: string
  conventionalUnit: string
  siToConventionalMultiplier: number
  note?: string
}

export const LAB_ANALYTES: readonly LabAnalyteDefinition[] = [
  { id: 'creatinine', label: 'Креатинин', siUnit: 'мкмоль/л', conventionalUnit: 'мг/дл', siToConventionalMultiplier: 1 / 88.4 },
  { id: 'urea', label: 'Мочевина', siUnit: 'ммоль/л', conventionalUnit: 'мг/дл', siToConventionalMultiplier: 6.0 },
  { id: 'bun', label: 'Мочевина → BUN', siUnit: 'ммоль/л мочевины', conventionalUnit: 'мг/дл BUN', siToConventionalMultiplier: 2.8, note: 'BUN — азот мочевины, а не концентрация всей мочевины. Не путайте с предыдущей строкой.' },
  { id: 'glucose', label: 'Глюкоза', siUnit: 'ммоль/л', conventionalUnit: 'мг/дл', siToConventionalMultiplier: 18.02 },
  { id: 'bilirubin', label: 'Билирубин', siUnit: 'мкмоль/л', conventionalUnit: 'мг/дл', siToConventionalMultiplier: 1 / 17.1 },
  { id: 'albumin', label: 'Альбумин', siUnit: 'г/л', conventionalUnit: 'г/дл', siToConventionalMultiplier: 0.1 },
  { id: 'crp', label: 'С-реактивный белок (СРБ)', siUnit: 'мг/л', conventionalUnit: 'мг/дл', siToConventionalMultiplier: 0.1 },
] as const

export function parseLabValue(value: string): number | null {
  if (typeof value !== 'string' || value.trim() === '') return null
  const normalized = value.trim().replace(',', '.')
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) {
    throw new Error('Введите неотрицательное число.')
  }
  const parsed = Number(normalized)
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error('Значение должно быть конечным неотрицательным числом.')
  }
  return parsed
}

export function convertLabValue(
  value: number,
  analyte: LabAnalyte,
  direction: ConversionDirection,
): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('Значение должно быть конечным неотрицательным числом.')
  }
  if (direction !== 'si-to-conventional' && direction !== 'conventional-to-si') {
    throw new Error('Неизвестное направление преобразования.')
  }
  const definition = LAB_ANALYTES.find((item) => item.id === analyte)
  if (!definition) throw new Error('Неизвестный показатель.')
  const converted = direction === 'si-to-conventional'
    ? value * definition.siToConventionalMultiplier
    : value / definition.siToConventionalMultiplier
  if (!Number.isFinite(converted)) throw new Error('Результат преобразования выходит за допустимый диапазон.')
  if (value !== 0 && converted === 0) throw new Error('Результат преобразования слишком мал для точного представления числом.')
  return converted
}

export function formatLabValue(value: number): string {
  if (!Number.isFinite(value)) throw new Error('Невозможно отобразить нечисловой результат.')
  return value === 0 ? '0' : String(Number(value.toPrecision(4)))
}
