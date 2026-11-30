export type GrossNeurologicalDeficit = 'present' | 'absent'
export type HuntHessGrade = 1 | 2 | 3 | 4 | 5
export type WFNSGrade = 1 | 2 | 3 | 4 | 5

export interface HuntHessWFNSInput {
  huntHessGrade: unknown
  gcs?: unknown
  grossNeurologicalDeficit?: unknown
  seriousSystemicDisease?: unknown
  angiographicVasospasm?: unknown
  modifierAssessmentConfirmed?: unknown
}
export interface HuntHessWFNSResult {
  huntHess: { grade: HuntHessGrade; baseGrade: HuntHessGrade; modifierApplied: boolean; modifierDescription: string; label: string; description: string }
  wfns: { grade: WFNSGrade | null; label: string; description: string; classifiable: boolean }
}

const HUNT_HESS: Record<HuntHessGrade, { label: string; description: string }> = {
  1: { label: 'I — Минимальные проявления', description: 'Бессимптомное течение или лёгкая головная боль и небольшая ригидность затылочных мышц.' },
  2: { label: 'II — Выраженная головная боль и менингизм', description: 'Умеренная или сильная головная боль, ригидность затылочных мышц; нет очагового неврологического дефицита, кроме возможного поражения черепных нервов.' },
  3: { label: 'III — Сонливость или лёгкий дефицит', description: 'Сонливость, спутанность сознания или лёгкий очаговый неврологический дефицит.' },
  4: { label: 'IV — Сопор или выраженный дефицит', description: 'Сопор или умеренный/тяжёлый гемипарез; возможны ранние признаки децеребрации и вегетативные нарушения.' },
  5: { label: 'V — Глубокая кома', description: 'Глубокая кома, децеребрационная поза или крайне тяжёлое состояние (moribund).' },
}

export function calculateHuntHessWFNS(input: HuntHessWFNSInput): HuntHessWFNSResult {
  if (!input || typeof input !== 'object') throw new Error('Укажите исходную степень Hunt–Hess.')
  if (typeof input.huntHessGrade !== 'number' || !Number.isInteger(input.huntHessGrade) || input.huntHessGrade < 1 || input.huntHessGrade > 5) {
    throw new Error('Выберите степень Hunt–Hess от I до V.')
  }

  const gcsProvided = input.gcs !== undefined && input.gcs !== null && input.gcs !== ''
  if (gcsProvided && (typeof input.gcs !== 'number' || !Number.isInteger(input.gcs) || input.gcs < 3 || input.gcs > 15)) {
    throw new Error('Укажите сумму GCS от 3 до 15 баллов или оставьте поле пустым, если оценка ненадёжна.')
  }
  if (input.grossNeurologicalDeficit !== undefined && input.grossNeurologicalDeficit !== 'present' && input.grossNeurologicalDeficit !== 'absent') {
    throw new Error('Проверьте наличие грубого очагового неврологического дефицита.')
  }
  if (input.seriousSystemicDisease !== undefined && typeof input.seriousSystemicDisease !== 'boolean') throw new Error('Проверьте признак серьёзного системного заболевания.')
  if (input.angiographicVasospasm !== undefined && typeof input.angiographicVasospasm !== 'boolean') throw new Error('Проверьте признак ангиографического вазоспазма.')
  if (input.modifierAssessmentConfirmed !== undefined && typeof input.modifierAssessmentConfirmed !== 'boolean') throw new Error('Проверьте подтверждение оценки модификаторов.')

  const modifiersPresent = input.seriousSystemicDisease === true || input.angiographicVasospasm === true
  const modifiersAssessed = input.modifierAssessmentConfirmed === true
  if (modifiersPresent && !modifiersAssessed) throw new Error('Подтвердите оценку модификаторов Hunt–Hess перед их применением.')

  const baseHhGrade = input.huntHessGrade as HuntHessGrade
  // Either modifier moves one grade; both together do not stack.
  const modifierApplied = modifiersAssessed && modifiersPresent
  const hhGrade = Math.min(5, baseHhGrade + (modifierApplied ? 1 : 0)) as HuntHessGrade
  const hh = HUNT_HESS[hhGrade]
  const modifierDescription = !modifiersAssessed
    ? 'Оценка модификаторов не подтверждена; показана базовая степень без сдвига.'
    : modifierApplied
      ? (baseHhGrade === 5 ? 'Модификатор учтён; степень остаётся V — максимальной.' : 'Применён один модификатор Hunt–Hess: переход на одну менее благоприятную степень.')
      : 'Модификаторы оценены; не отмечены.'

  let wfnsGrade: WFNSGrade | null = null
  let wfnsDescription = ''
  let classifiable = false

  if (!gcsProvided) {
    wfnsDescription = 'GCS не указана или не может быть надёжно оценена; WFNS не рассчитывается. Hunt–Hess рассчитывается независимо.'
  } else {
    const gcs = input.gcs as number
    const deficit = input.grossNeurologicalDeficit
    if (gcs === 15) {
      if (deficit === 'absent') wfnsGrade = 1
      else if (deficit === 'present') wfnsDescription = 'GCS 15 в сочетании с грубым очаговым неврологическим дефицитом не соответствует стандартным категориям WFNS I–V. Перепроверьте GCS и неврологический статус.'
      else wfnsDescription = 'Для WFNS I при GCS 15 требуется оценить отсутствие грубого очагового неврологического дефицита (афазии, гемипареза/гемиплегии).'
    } else if (gcs === 13 || gcs === 14) {
      if (deficit === 'absent') wfnsGrade = 2
      else if (deficit === 'present') wfnsGrade = 3
      else wfnsDescription = 'Для WFNS II/III при GCS 13–14 требуется оценить наличие или отсутствие грубого очагового неврологического дефицита.'
    } else if (gcs >= 7 && gcs <= 12) {
      wfnsGrade = 4
    } else if (gcs >= 3 && gcs <= 6) {
      wfnsGrade = 5
    }
    classifiable = wfnsGrade !== null
  }

  const wfnsLabel = classifiable && wfnsGrade !== null ? \`WFNS \${['I', 'II', 'III', 'IV', 'V'][wfnsGrade - 1]}\` : 'WFNS: категория не определяется'
  if (classifiable && wfnsGrade !== null) {
    wfnsDescription = wfnsGrade === 1 ? 'GCS 15, грубый очаговый неврологический дефицит (афазия, гемипарез/гемиплегия) отсутствует.'
      : wfnsGrade === 2 ? 'GCS 13–14, грубый очаговый неврологический дефицит (афазия, гемипарез/гемиплегия) отсутствует.'
      : wfnsGrade === 3 ? 'GCS 13–14, грубый очаговый неврологический дефицит (афазия, гемипарез/гемиплегия) присутствует.'
      : wfnsGrade === 4 ? 'GCS 7–12; наличие или отсутствие грубого очагового неврологического дефицита не меняет степень.'
      : 'GCS 3–6; наличие или отсутствие грубого очагового неврологического дефицита не меняет степень.'
  }

  return {
    huntHess: { grade: hhGrade, baseGrade: baseHhGrade, modifierApplied, modifierDescription, label: hh.label, description: hh.description },
    wfns: { grade: wfnsGrade, label: wfnsLabel, description: wfnsDescription, classifiable },
  }
}
