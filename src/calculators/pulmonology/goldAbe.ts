export type GOLDSymptomMethod = 'mmrc' | 'caat'
export type GOLDExacerbationProfile = 'gold2027' | 'russian2024'
export type GOLDGroup = 'A' | 'B' | 'E'
export type GOLDGrade = 1 | 2 | 3 | 4

export interface GOLDABEInput {
  fev1FvcPercent: number
  fev1PercentPredicted: number
  moderateExacerbations: number
  severeExacerbations: number
  exacerbationProfile: GOLDExacerbationProfile
  symptomMethod: GOLDSymptomMethod
  symptomScore: number
}

export interface GOLDABEResult {
  spirometricObstruction: boolean
  grade: GOLDGrade | null
  group: GOLDGroup | null
  symptomsHigh: boolean
  exacerbations: number
  exacerbationProfile: GOLDExacerbationProfile
  components: { label: string; value: string; interpretation: string }[]
  explanation: string
}

export function calculateGOLDABE(input: GOLDABEInput): GOLDABEResult {
  if (!input || typeof input !== 'object') throw new Error('Заполните все поля оценки GOLD ABE.')
  if (!Number.isFinite(input.fev1FvcPercent) || input.fev1FvcPercent <= 0 || input.fev1FvcPercent > 100) {
    throw new Error('Постбронходилатационное ОФВ₁/ФЖЕЛ должно быть конечным числом больше 0% и не превышать 100%.')
  }
  if (!Number.isFinite(input.fev1PercentPredicted) || input.fev1PercentPredicted <= 0) {
    throw new Error('ОФВ₁ (% от должного) должен быть конечным числом больше 0.')
  }
  for (const [label, value] of [['Умеренные обострения', input.moderateExacerbations], ['Тяжёлые обострения', input.severeExacerbations]] as const) {
    if (!Number.isInteger(value) || value < 0) throw new Error(`${label}: укажите целое число 0 или больше.`)
  }
  if (input.exacerbationProfile !== 'gold2027' && input.exacerbationProfile !== 'russian2024') {
    throw new Error('Выберите систему критериев обострений: GOLD 2027 или КР РФ 2024.')
  }
  if (input.symptomMethod === 'mmrc') {
    if (!Number.isInteger(input.symptomScore) || input.symptomScore < 0 || input.symptomScore > 4) {
      throw new Error('Оценка mMRC должна быть целым числом от 0 до 4.')
    }
  } else if (input.symptomMethod === 'caat') {
    if (!Number.isInteger(input.symptomScore) || input.symptomScore < 0 || input.symptomScore > 40) {
      throw new Error('Оценка CAAT должна быть целым числом от 0 до 40.')
    }
  } else {
    throw new Error('Выберите метод оценки симптомов: mMRC или CAAT.')
  }

  const spirometricObstruction = input.fev1FvcPercent < 70
  const grade: GOLDGrade | null = !spirometricObstruction
    ? null
    : input.fev1PercentPredicted >= 80 ? 1
      : input.fev1PercentPredicted >= 50 ? 2
        : input.fev1PercentPredicted >= 30 ? 3 : 4

  const symptomsHigh = input.symptomMethod === 'mmrc'
    ? input.symptomScore >= 2
    : input.symptomScore >= 10
  const exacerbations = input.moderateExacerbations + input.severeExacerbations
  const exacerbationCriterionMet = input.exacerbationProfile === 'gold2027'
    ? exacerbations >= 1
    : input.moderateExacerbations >= 2 || input.severeExacerbations >= 1

  const group: GOLDGroup | null = !spirometricObstruction
    ? null
    : exacerbationCriterionMet ? 'E' : symptomsHigh ? 'B' : 'A'

  const symptomValue = input.symptomMethod === 'mmrc'
    ? `mMRC ${input.symptomScore}`
    : `CAAT ${input.symptomScore}/40`
  const severeCountLabel = input.exacerbationProfile === 'gold2027' ? 'тяжёлые по Rome' : 'госпитализация'
  const exacerbationValue = `умеренные: ${input.moderateExacerbations}; ${severeCountLabel}: ${input.severeExacerbations}`
  const exacerbationInterpretation = input.exacerbationProfile === 'gold2027'
    ? exacerbationCriterionMet ? '≥1 умеренное или тяжёлое обострение — критерий группы E по GOLD 2027' : '0 умеренных и тяжёлых обострений — группа определяется по симптомам'
    : exacerbationCriterionMet ? '≥2 умеренных или ≥1 обострение, приведшее к госпитализации, — критерий высокого риска по КР РФ 2024' : 'Меньше 2 умеренных и нет тяжёлых обострений — группа определяется по симптомам'

  const components = [
    {
      label: 'Постбронходилатационное ОФВ₁/ФЖЕЛ',
      value: `${input.fev1FvcPercent}%`,
      interpretation: spirometricObstruction ? '<70% — критерий стойкой бронхиальной обструкции выполнен' : '≥70% — критерий стойкой бронхиальной обструкции по GOLD не выполнен',
    },
    {
      label: 'Постбронходилатационное ОФВ₁',
      value: `${input.fev1PercentPredicted}% от должного`,
      interpretation: grade === null ? 'Степень GOLD 1–4 не присваивается без подтверждённой обструкции' : `GOLD ${grade}`,
    },
    {
      label: 'Обострения за последние 12 месяцев',
      value: exacerbationValue,
      interpretation: exacerbationInterpretation,
    },
    {
      label: 'Выраженность симптомов',
      value: symptomValue,
      interpretation: symptomsHigh ? 'Высокая симптомная нагрузка' : 'Низкая симптомная нагрузка',
    },
  ]

  return {
    spirometricObstruction,
    grade,
    group,
    symptomsHigh,
    exacerbations,
    exacerbationProfile: input.exacerbationProfile,
    components,
    explanation: !spirometricObstruction
      ? 'Постбронходилатационное ОФВ₁/ФЖЕЛ не ниже 0,70: спирометрический критерий обструкции по GOLD не подтверждён. Группа A/B/E и степень GOLD 1–4 не присваиваются этим калькулятором.'
      : group === 'E'
        ? input.exacerbationProfile === 'gold2027'
          ? 'Группа E по GOLD 2027: было не менее одного умеренного или тяжёлого обострения за предыдущие 12 месяцев, независимо от выраженности симптомов.'
          : 'Группа E по критериям КР РФ 2024: было не менее двух умеренных или одного тяжёлого обострения (с госпитализацией) за предыдущие 12 месяцев.'
        : group === 'B'
          ? 'Группа B: критерий высокого риска обострений по выбранной системе не выполнен, симптомная нагрузка высокая.'
          : 'Группа A: критерий высокого риска обострений по выбранной системе не выполнен, симптомная нагрузка низкая.',
  }
}
