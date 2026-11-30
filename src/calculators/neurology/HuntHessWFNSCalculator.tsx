import { useState, type FormEvent } from 'react'
import { ArrowLeft, BookOpen, RotateCcw, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { calculateHuntHessWFNS, type HuntHessWFNSResult, type GrossNeurologicalDeficit } from './huntHessWFNS'
import { HUNT_HESS_WFNS_REFERENCE } from './huntHessWFNS.reference'

const huntHessOptions = [
  'I — Бессимптомное течение или лёгкая головная боль, небольшая ригидность затылочных мышц',
  'II — Умеренная/сильная головная боль, менингизм; нет дефицита, кроме возможного поражения черепных нервов',
  'III — Сонливость, спутанность сознания или лёгкий очаговый дефицит',
  'IV — Сопор, умеренный/тяжёлый гемипарез, возможные ранние признаки децеребрации и вегетативные нарушения',
  'V — Глубокая кома, децеребрационная поза или крайне тяжёлое состояние',
]

export default function HuntHessWFNSCalculator() {
  const [hh, setHh] = useState('')
  const [gcs, setGcs] = useState('')
  const [grossDeficit, setGrossDeficit] = useState<GrossNeurologicalDeficit | ''>('')
  const [modifierAssessmentConfirmed, setModifierAssessmentConfirmed] = useState(false)
  const [seriousSystemicDisease, setSeriousSystemicDisease] = useState(false)
  const [angiographicVasospasm, setAngiographicVasospasm] = useState(false)
  const [result, setResult] = useState<HuntHessWFNSResult | null>(null)
  const [error, setError] = useState('')
  function reset() { setHh(''); setGcs(''); setGrossDeficit(''); setSeriousSystemicDisease(false); setAngiographicVasospasm(false); setModifierAssessmentConfirmed(false); setResult(null); setError('') }
  function handleCalculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!hh) { setError('Выберите исходную клиническую степень Hunt–Hess.'); setResult(null); return }
    try { setResult(calculateHuntHessWFNS({ huntHessGrade: Number(hh), gcs: gcs === '' ? undefined : Number(gcs), grossNeurologicalDeficit: grossDeficit || undefined, seriousSystemicDisease, angiographicVasospasm, modifierAssessmentConfirmed })); setError('') }
    catch (e) { setResult(null); setError(e instanceof Error ? e.message : 'Проверьте введённые значения.') }
  }
  return (
    <main className="app-shell calculator-shell">
      <div className="calculator-topline"><Link className="back-link" to="/"><ArrowLeft size={16}/> Все калькуляторы</Link><span className="version-label">НЕВРОЛОГИЯ · SAH</span></div>
      <section className="calculator-heading"><div className="eyebrow"><span className="pulse-dot"/> ТЯЖЕСТЬ СУБАРАХНОИДАЛЬНОГО КРОВОИЗЛИЯНИЯ</div><h1>Hunt–Hess / WFNS</h1><p>Две независимые клинические шкалы для описания исходной тяжести аневризматического субарахноидального кровоизлияния (аСАК).</p></section>
      <div className="calculator-layout">
        <form className="calculator-panel" onSubmit={handleCalculate}>
          <div className="panel-heading"><div><span className="panel-kicker">КЛИНИЧЕСКАЯ ОЦЕНКА</span><h2>Введите данные осмотра</h2></div><span className="points-label">Две шкалы</span></div>
          <div className="field-grid">
            <label className="calc-field"><span>Исходная клиническая степень Hunt–Hess</span><small>Выберите степень I–V по клиническому состоянию до применения модификаторов.</small><select required value={hh} onChange={e=>{setHh(e.target.value);setResult(null);setError('')}}><option value="">Выберите степень</option>{huntHessOptions.map((label,i)=><option key={i+1} value={i+1}>{label}</option>)}</select></label>
            <label className="calc-field"><span>Суммарный балл GCS</span><small>Для WFNS используйте только достоверную сумму GCS (3–15). Если из-за интубации, седации или блокады оценка ненадёжна, оставьте поле пустым: Hunt–Hess всё равно рассчитается, WFNS останется неопределённой.</small><select value={gcs} onChange={e=>{setGcs(e.target.value);setResult(null);setError('')}}><option value="">Выберите GCS</option>{Array.from({length:13},(_,i)=>15-i).map(value=><option key={value} value={value}>{value}</option>)}</select></label>
            <label className="calc-field"><span>Грубый очаговый неврологический дефицит</span><small>По КР РФ включает афазию, гемипарез или гемиплегию. Нужен для WFNS I–III (GCS 13–15); для IV–V не влияет на категорию. Если не оценён, оставьте пустым.</small><select value={grossDeficit} onChange={e=>{setGrossDeficit(e.target.value as GrossNeurologicalDeficit|'');setResult(null);setError('')}}><option value="">Выберите</option><option value="absent">Отсутствует</option><option value="present">Присутствует</option></select></label>
          </div>
          <div className="field-grid">
            <label className="calc-field modifier-checkbox"><span><input type="checkbox" checked={seriousSystemicDisease} onChange={e=>{setSeriousSystemicDisease(e.target.checked);setResult(null);setError('')}}/> Серьёзное системное заболевание</span><small>Примеры из оригинальной методики: тяжёлые сопутствующие системные заболевания (например, гипертензия, диабет, выраженный атеросклероз, хроническое заболевание лёгких); оценка — клиническая.</small></label>
            <label className="calc-field modifier-checkbox"><span><input type="checkbox" checked={angiographicVasospasm} onChange={e=>{setAngiographicVasospasm(e.target.checked);setResult(null);setError('')}}/> Ангиографический вазоспазм</span><small>Отмечайте при подтверждённом ангиографией вазоспазме.</small></label>
          </div>
          <label className="calc-field modifier-checkbox"><span><input type="checkbox" checked={modifierAssessmentConfirmed} onChange={e=>{setModifierAssessmentConfirmed(e.target.checked);setResult(null);setError('')}}/> Оценка модификаторов Hunt–Hess выполнена</span><small>Подтверждаю, что проверил серьёзное системное заболевание и ангиографический вазоспазм; неотмеченные выше признаки отсутствуют.</small></label>
          <p className="field-hint">По КР РФ 523_3 наличие одного или обоих модификаторов переводит Hunt–Hess на одну менее благоприятную степень. Два признака не суммируются; итоговая степень не превышает V. Если модификаторы ещё не оценены, оставьте подтверждение снятым: будет показана базовая степень без сдвига. Если отмечен любой модификатор, подтверждение оценки обязательно. WFNS рассчитывается независимо.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="calculator-actions"><button className="primary-button" type="submit">Рассчитать шкалы</button><button className="reset-button" type="button" onClick={reset}><RotateCcw size={15}/> Сбросить</button></div>
          <p className="privacy-note"><ShieldCheck size={14}/> Данные не отправляются на сервер и не сохраняются.</p>
        </form>
        <aside className="calculator-aside">
          <div className="info-panel"><div className="info-icon"><BookOpen size={18}/></div><h3>Hunt–Hess</h3>{huntHessOptions.map((label,i)=><p key={i}><b>{label}</b></p>)}</div>
          <div className="info-panel"><h3>WFNS</h3><p><b>I:</b> GCS 15, без грубого очагового дефицита (афазии, гемипареза/гемиплегии).</p><p><b>II:</b> GCS 13–14, без грубого очагового дефицита.</p><p><b>III:</b> GCS 13–14, с грубым очаговым дефицитом.</p><p><b>IV:</b> GCS 7–12, независимо от дефицита.</p><p><b>V:</b> GCS 3–6, независимо от дефицита.</p></div>
          <div className="threshold-panel"><h3>Важные ограничения</h3><p>Hunt–Hess и WFNS — разные шкалы; их баллы не складывают и не усредняют.</p><p>Шкалы помогают стандартизировать описание тяжести и прогнозирование при аСАК, но не подтверждают диагноз и не заменяют нейровизуализацию и оценку специалиста.</p><p>Не используйте отдельную категорию как единственное основание для отказа от лечения, ограничения терапии или прогноза для конкретного пациента.</p><p>При серьёзном системном заболевании и/или ангиографическом вазоспазме применяется переход на одну менее благоприятную степень Hunt–Hess по КР РФ 523_3.</p></div>
        </aside>
      </div>
      {result && <section className="result-panel" aria-live="polite"><div className="result-topline"><span className="panel-kicker">РЕЗУЛЬТАТ ОЦЕНКИ</span><span className="risk-tag">Hunt–Hess {result.huntHess.grade} · WFNS {result.wfns.grade ?? '—'}</span></div><div className="result-breakdown"><p><b>Hunt–Hess {result.huntHess.grade}:</b> {result.huntHess.label}</p><p>Исходная клиническая степень: <b>{result.huntHess.baseGrade}</b>. {result.huntHess.modifierDescription}</p><p>{result.huntHess.description}</p><p><b>{result.wfns.label}</b></p>{result.wfns.classifiable && <p>{result.wfns.description}</p>}</div>{!result.wfns.classifiable && <p className="clinical-warning">{result.wfns.description}</p>}</section>}
      <section className="reference-panel"><div><span className="panel-kicker">ИСТОЧНИКИ И МЕТОДИКА</span><h2>{HUNT_HESS_WFNS_REFERENCE.title}</h2><p>{HUNT_HESS_WFNS_REFERENCE.organization} · {HUNT_HESS_WFNS_REFERENCE.version}</p></div><div>{HUNT_HESS_WFNS_REFERENCE.urls.map(({url,label})=><p key={url}><a href={url} target="_blank" rel="noreferrer">{label} ↗</a></p>)}</div><small>Проверено: {HUNT_HESS_WFNS_REFERENCE.accessed}. {HUNT_HESS_WFNS_REFERENCE.notes[0]}</small></section>
      <p className="calculator-disclaimer">Инструмент поддержки врача. Не предназначен для диагностики САК или самостоятельного выбора лечения; не заменяет оценку нейрохирурга/нейрореаниматолога и помощь специализированного центра.</p>
    </main>
  )
}
