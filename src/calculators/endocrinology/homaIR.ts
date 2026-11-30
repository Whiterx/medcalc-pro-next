export interface HOMAIRInput {
  fastingGlucoseMmolL: number
  fastingInsulinMicroIUml: number
  fastingSamplesConfirmed: boolean
  noExogenousInsulin: boolean
}

export interface HOMAIRResult {
  value: number
  formula: string
  glucoseContribution: number
  insulinContribution: number
}

export function calculateHOMA1IR(input: HOMAIRInput): HOMAIRResult {
  if (!input || typeof input !== 'object') throw new Error('Укажите одновременные показатели глюкозы и инсулина натощак.')
  if (typeof input.fastingSamplesConfirmed !== 'boolean' || typeof input.noExogenousInsulin !== 'boolean') {
    throw new Error('Подтвердите условия забора анализов и отсутствие экзогенного инсулина.')
  }
  if (!input.fastingSamplesConfirmed) {
    throw new Error('Для расчёта нужны одновременные анализы крови натощак после ночного голодания.')
  }
  if (!input.noExogenousInsulin) {
    throw new Error('Классический HOMA1-IR не следует интерпретировать при терапии экзогенным инсулином.')
  }
  if (!Number.isFinite(input.fastingGlucoseMmolL) || input.fastingGlucoseMmolL <= 0) {
    throw new Error('Глюкоза натощак должна быть конечным числом больше 0 ммоль/л.')
  }
  if (!Number.isFinite(input.fastingInsulinMicroIUml) || input.fastingInsulinMicroIUml <= 0) {
    throw new Error('Инсулин натощак должен быть конечным числом больше 0 мкЕд/мл.')
  }

  const value = (input.fastingGlucoseMmolL * input.fastingInsulinMicroIUml) / 22.5
  if (!Number.isFinite(value) || value <= 0) throw new Error('Не удалось рассчитать HOMA1-IR: проверьте исходные значения.')
  return {
    value,
    formula: '(глюкоза натощак, ммоль/л × инсулин натощак, мкЕд/мл) / 22,5',
    glucoseContribution: input.fastingGlucoseMmolL,
    insulinContribution: input.fastingInsulinMicroIUml,
  }
}
