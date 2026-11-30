export type ChildPughCoagulationMethod = 'inr' | 'ptProlongation'
export type ChildPughKey = 'bilirubin' | 'albumin' | 'coagulation' | 'ascites' | 'encephalopathy'
export interface ChildPughInput {
  bilirubin: unknown
  albumin: unknown
  coagulationMethod: unknown
  coagulation: unknown
  ascites: unknown
  encephalopathy: unknown
}
export type ChildPughClass = 'A' | 'B' | 'C'
export interface ChildPughCriterion {
  key: ChildPughKey
  label: string
  points: 1 | 2 | 3
  interpretation: string
}
export interface ChildPughResult {
  score: number
  maxScore: 15
  minScore: 5
  classification: ChildPughClass
  classLabel: string
  criteria: ChildPughCriterion[]
}
export function classifyChildPugh(score: number): Pick<ChildPughResult, 'classification' | 'classLabel'> {
  if (!Number.isInteger(score) || score < 5 || score > 15) throw new Error('Сумма баллов Child–Pugh должна быть целым числом от 5 до 15.')
  if (score <= 6) return { classification: 'A', classLabel: 'Класс A (5–6 баллов)' }
  if (score <= 9) return { classification: 'B', classLabel: 'Класс B (7–9 баллов)' }
  return { classification: 'C', classLabel: 'Класс C (10–15 баллов)' }
}
export function calculateChildPugh(input: ChildPughInput): ChildPughResult {
  if (!input || typeof input !== 'object') throw new Error('Заполните все пять компонентов Child–Pugh.')
  if (input.coagulationMethod !== 'inr' && input.coagulationMethod !== 'ptProlongation') {
    throw new Error('Выберите метод оценки коагуляции: МНО или удлинение протромбинового времени.')
  }
  const keys: ChildPughKey[] = ['bilirubin', 'albumin', 'coagulation', 'ascites', 'encephalopathy']
  if (keys.some((key) => ![1, 2, 3].includes(input[key] as number))) throw new Error('Для каждого из пяти компонентов выберите оценку от 1 до 3 баллов.')
  const coagulationInterpretation = input.coagulationMethod === 'inr'
    ? '<1,7 = 1; 1,7–2,3 = 2; >2,3 = 3.'
    : 'Удлинение ПВ 1–3 с = 1; 4–6 с = 2; >6 с = 3.'
  const criteria: ChildPughCriterion[] = [
    { key: 'bilirubin', label: 'Общий билирубин', points: input.bilirubin as 1 | 2 | 3, interpretation: '<34,2 мкмоль/л (<2,0 мг/дл) = 1; 34,2–51,3 мкмоль/л (2,0–3,0 мг/дл) = 2; >51,3 мкмоль/л (>3,0 мг/дл) = 3.' },
    { key: 'albumin', label: 'Альбумин сыворотки', points: input.albumin as 1 | 2 | 3, interpretation: '>35 г/л = 1; 28–35 г/л = 2; <28 г/л = 3.' },
    { key: 'coagulation', label: input.coagulationMethod === 'inr' ? 'МНО (INR)' : 'Удлинение протромбинового времени', points: input.coagulation as 1 | 2 | 3, interpretation: coagulationInterpretation },
    { key: 'ascites', label: 'Асцит', points: input.ascites as 1 | 2 | 3, interpretation: 'Нет = 1; небольшой = 2; умеренный/большой = 3.' },
    { key: 'encephalopathy', label: 'Печёночная энцефалопатия', points: input.encephalopathy as 1 | 2 | 3, interpretation: 'Нет = 1; степень I–II = 2; степень III–IV = 3.' },
  ]
  const score = criteria.reduce((sum, item) => sum + item.points, 0)
  return { score, minScore: 5, maxScore: 15, ...classifyChildPugh(score), criteria }
}
