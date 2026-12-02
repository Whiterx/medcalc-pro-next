export interface CapriniInput {
  ageYears: number | null
  factors: Record<CapriniFactorKey, boolean>
}

export const CAPRINI_FACTORS = [
  { key: 'lowerLimbEdema', points: 1, label: 'Отёк нижних конечностей', detail: 'Наличие отёка на момент оценки.' },
  { key: 'varicoseVeins', points: 1, label: 'Варикозные вены', detail: 'Клинически выраженное варикозное расширение вен.' },
  { key: 'bmiOver25', points: 1, label: 'Индекс массы тела >25 кг/м²', detail: 'ИМТ выше 25 кг/м².' },
  { key: 'minorSurgery', points: 1, label: 'Малое хирургическое вмешательство', detail: 'Малое оперативное вмешательство.' },
  { key: 'sepsisWithinMonth', points: 1, label: 'Сепсис в течение последнего месяца', detail: 'Сепсис давностью до 1 месяца.' },
  { key: 'seriousLungDiseaseWithinMonth', points: 1, label: 'Тяжёлое заболевание лёгких или пневмония', detail: 'Серьёзное заболевание лёгких, включая пневмонию, давностью до 1 месяца.' },
  { key: 'estrogenTherapy', points: 1, label: 'Приём эстрогенов', detail: 'Оральные контрацептивы или заместительная гормональная терапия.' },
  { key: 'pregnancyOrPostpartum', points: 1, label: 'Беременность или послеродовый период', detail: 'Беременность или период до 1 месяца после родов.' },
  { key: 'pregnancyComplicationsHistory', points: 1, label: 'Отягощённый акушерский анамнез', detail: 'Необъяснимые мертворождения, ≥3 выкидышей, преждевременные роды с токсикозом или задержкой внутриутробного развития.' },
  { key: 'acuteMI', points: 1, label: 'Острый инфаркт миокарда', detail: 'Текущий острый инфаркт миокарда.' },
  { key: 'chfWithinMonth', points: 1, label: 'Хроническая сердечная недостаточность', detail: 'Сердечная недостаточность давностью до 1 месяца.' },
  { key: 'medicalBedRest', points: 1, label: 'Постельный режим у нехирургического пациента', detail: 'Постельный режим в связи с острым нехирургическим заболеванием.' },
  { key: 'ibdHistory', points: 1, label: 'Воспалительное заболевание кишечника в анамнезе', detail: 'Болезнь Крона или язвенный колит в анамнезе.' },
  { key: 'majorSurgeryWithinMonth', points: 1, label: 'Большое хирургическое вмешательство в течение последнего месяца', detail: 'Большая операция, выполненная в течение последнего месяца.' },
  { key: 'copd', points: 1, label: 'Хроническая обструктивная болезнь лёгких', detail: 'Диагностированная ХОБЛ.' },

  { key: 'arthroscopicSurgery', points: 2, label: 'Артроскопическая хирургия', detail: 'Планируемое артроскопическое вмешательство.' },
  { key: 'malignancy', points: 2, label: 'Злокачественное новообразование', detail: 'Наличие злокачественного новообразования.' },
  { key: 'laparoscopicSurgeryOver45', points: 2, label: 'Лапароскопическая операция >45 минут', detail: 'Продолжительность вмешательства более 45 минут.' },
  { key: 'bedRestOver72h', points: 2, label: 'Постельный режим более 72 часов', detail: 'Иммобилизация в постели более 72 часов.' },
  { key: 'immobilizingCastWithinMonth', points: 2, label: 'Иммобилизирующая гипсовая повязка', detail: 'Иммобилизация конечности в течение последнего месяца.' },
  { key: 'centralVenousCatheter', points: 2, label: 'Центральный венозный катетер', detail: 'Наличие центрального венозного доступа.' },
  { key: 'majorSurgeryOver45', points: 2, label: 'Большая операция >45 минут', detail: 'Планируемое большое хирургическое вмешательство продолжительностью более 45 минут.' },

  { key: 'personalVTE', points: 3, label: 'ВТЭО в личном анамнезе', detail: 'Ранее перенесённый подтверждённый венозный тромбоз или ТЭЛА.' },
  { key: 'familyVTE', points: 3, label: 'ВТЭО в семейном анамнезе', detail: 'Венозные тромбоэмболические осложнения у родственников.' },
  { key: 'factorVLeiden', points: 3, label: 'Мутация фактора V Leiden', detail: 'Подтверждённая мутация фактора V Leiden.' },
  { key: 'prothrombinMutation', points: 3, label: 'Мутация протромбина G20210A', detail: 'Подтверждённая мутация протромбина.' },
  { key: 'hyperhomocysteinemia', points: 3, label: 'Гипергомоцистеинемия', detail: 'Подтверждённая гипергомоцистеинемия.' },
  { key: 'heparinInducedThrombocytopenia', points: 3, label: 'Гепарин-индуцированная тромбоцитопения', detail: 'ГИТ в анамнезе или подтверждённая в текущем эпизоде.' },
  { key: 'anticardiolipinAntibodies', points: 3, label: 'Повышенный уровень антител к кардиолипину', detail: 'Подтверждённые антитела к кардиолипину.' },
  { key: 'lupusAnticoagulant', points: 3, label: 'Волчаночный антикоагулянт', detail: 'Подтверждённое наличие волчаночного антикоагулянта.' },
  { key: 'otherThrombophilia', points: 3, label: 'Другая врождённая или приобретённая тромбофилия', detail: 'Другая установленная врождённая или приобретённая тромбофилия, не перечисленная отдельным пунктом.' },

  { key: 'strokeWithinMonth', points: 5, label: 'Инсульт в течение последнего месяца', detail: 'Инсульт давностью до 1 месяца.' },
  { key: 'multipleTraumaWithinMonth', points: 5, label: 'Множественная травма в течение последнего месяца', detail: 'Тяжёлая множественная травма давностью до 1 месяца.' },
  { key: 'majorJointArthroplasty', points: 5, label: 'Эндопротезирование крупных суставов', detail: 'Планируемое эндопротезирование крупного сустава.' },
  { key: 'hipOrLegFractureWithinMonth', points: 5, label: 'Перелом бедра или голени в течение последнего месяца', detail: 'Перелом костей бедра или голени давностью до 1 месяца.' },
  { key: 'spinalCordInjuryOrParalysisWithinMonth', points: 5, label: 'Травма спинного мозга или паралич', detail: 'Травма спинного мозга/паралич давностью до 1 месяца.' },
] as const

export type CapriniFactorKey = typeof CAPRINI_FACTORS[number]['key']

export interface CapriniCriterion {
  key: string
  label: string
  points: number
  present: boolean
  interpretation: string
}

export type CapriniRisk = 'very-low' | 'low' | 'moderate' | 'high'
export type CapriniAppendixRisk = 'low' | 'moderate' | 'high' | 'very-high' | 'extremely-high'

export interface CapriniResult {
  score: number
  risk: CapriniRisk
  categoryLabel: string
  appendixRisk: CapriniAppendixRisk
  appendixCategoryLabel: string
  groupRiskEstimate: string
  criteria: CapriniCriterion[]
}

export function calculateCaprini(input: CapriniInput): CapriniResult {
  if (!input || typeof input !== 'object' || !input.factors || typeof input.factors !== 'object') {
    throw new Error('Укажите возраст и оцените все факторы риска Caprini.')
  }
  if (!Number.isInteger(input.ageYears) || input.ageYears === null || input.ageYears < 18 || input.ageYears > 120) {
    throw new Error('Для этой версии шкалы требуется корректный возраст взрослого пациента (18–120 лет).')
  }
  const keys = CAPRINI_FACTORS.map((factor) => factor.key)
  if (keys.some((key) => typeof input.factors[key] !== 'boolean')) {
    throw new Error('Каждый фактор должен иметь однозначное значение: присутствует или отсутствует.')
  }

  const agePoints = input.ageYears >= 75 ? 3 : input.ageYears >= 61 ? 2 : input.ageYears >= 41 ? 1 : 0
  const criteria: CapriniCriterion[] = [
    {
      key: 'age',
      label: 'Возраст',
      points: agePoints,
      present: agePoints > 0,
      interpretation: agePoints === 0 ? 'Моложе 41 года' : agePoints === 1 ? '41–60 лет' : agePoints === 2 ? '61–74 года' : '75 лет и старше',
    },
    ...CAPRINI_FACTORS.map((factor) => ({
      key: factor.key,
      label: factor.label,
      points: input.factors[factor.key] ? factor.points : 0,
      present: input.factors[factor.key],
      interpretation: factor.detail,
    })),
  ]
  const score = criteria.reduce((sum, criterion) => sum + criterion.points, 0)

  const mainTextRisk: Pick<CapriniResult, 'risk' | 'categoryLabel' | 'groupRiskEstimate'> =
    score <= 1
      ? { risk: 'very-low', categoryLabel: 'Очень низкий риск ВТЭО (0–1 балл)', groupRiskEstimate: '<0,5% без профилактики' }
      : score === 2
        ? { risk: 'low', categoryLabel: 'Низкий риск ВТЭО (2 балла)', groupRiskEstimate: 'около 1,5% без профилактики' }
        : score <= 4
          ? { risk: 'moderate', categoryLabel: 'Умеренный риск ВТЭО (3–4 балла)', groupRiskEstimate: 'около 3% без профилактики' }
          : { risk: 'high', categoryLabel: 'Высокий риск ВТЭО (≥5 баллов)', groupRiskEstimate: 'около 6% и выше без профилактики' }

  const appendixRisk: CapriniAppendixRisk =
    score <= 2 ? 'low' : score <= 4 ? 'moderate' : score <= 8 ? 'high' : score <= 10 ? 'very-high' : 'extremely-high'
  const appendixLabels: Record<CapriniAppendixRisk, string> = {
    low: 'Низкий риск (0–2 балла) — приложение Г6',
    moderate: 'Умеренный риск (3–4 балла) — приложение Г6',
    high: 'Высокий риск (5–8 баллов) — приложение Г6',
    'very-high': 'Очень высокий риск (9–10 баллов) — приложение Г6',
    'extremely-high': 'Чрезвычайно высокий риск (≥11 баллов) — приложение Г6',
  }

  return {
    score,
    ...mainTextRisk,
    appendixRisk,
    appendixCategoryLabel: appendixLabels[appendixRisk],
    criteria,
  }
}
