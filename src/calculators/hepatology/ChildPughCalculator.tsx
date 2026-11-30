import { useState, type FormEvent } from 'react'
import { ArrowLeft, BookOpen, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { calculateChildPugh, type ChildPughInput, type ChildPughResult } from './childPugh'
import { CHILD_PUGH_REFERENCE } from './childPugh.reference'

type FieldKey = 'bilirubin' | 'albumin' | 'ascites' | 'encephalopathy'
const initialValues = { bilirubin: '', albumin: '', coagulationMethod: '', coagulation: '', ascites: '', encephalopathy: '' }
const fields: { key: FieldKey; title: string; options: { value: string; label: string }[]; hint: string }[] = [
  { key: 'bilirubin', title: 'Общий билирубин', hint: 'Стандартные пороги для цирроза; при холестатических заболеваниях печени пороги могут отличаться.', options: [{ value: '1', label: '<34,2 мкмоль/л (<2,0 мг/дл) — 1 балл' }, { value: '2', label: '34,2–51,3 мкмоль/л (2,0–3,0 мг/дл) — 2 балла' }, { value: '3', label: '>51,3 мкмоль/л (>3,0 мг/дл) — 3 балла' }] },
  { key: 'albumin', title: 'Альбумин сыворотки', hint: 'Используйте концентрацию альбумина в г/л.', options: [{ value: '1', label: '>35 г/л — 1 балл' }, { value: '2', label: '28–35 г/л — 2 балла' }, { value: '3', label: '<28 г/л — 3 балла' }] },
  { key: 'ascites', title: 'Асцит', hint: 'Оцените выраженность асцита клинически.', options: [{ value: '1', label: 'Отсутствует — 1 балл' }, { value: '2', label: 'Небольшой — 2 балла' }, { value: '3', label: 'Умеренный или большой — 3 балла' }] },
  { key: 'encephalopathy', title: 'Печёночная энцефалопатия', hint: 'Оценка по клинической степени West Haven.', options: [{ value: '1', label: 'Отсутствует — 1 балл' }, { value: '2', label: 'I–II степень — 2 балла' }, { value: '3', label: 'III–IV степень — 3 балла' }] },
]
export default function ChildPughCalculator() {
  const [values, setValues] = useState(initialValues)
  const [result, setResult] = useState<ChildPughResult | null>(null)
  const [error, setError] = useState('')
  function updateField(key: FieldKey, value: string) {
    setValues((current) => ({ ...current, [key]: value }))
    setResult(null)
    setError('')
  }
  function updateCoagulationMethod(value: string) {
    setValues((current) => ({ ...current, coagulationMethod: value, coagulation: '' }))
    setResult(null)
    setError('')
  }
  function reset() {
    setValues(initialValues)
    setResult(null)
    setError('')
  }
  const coagulationOptions = values.coagulationMethod === 'ptProlongation'
    ? [{ value: '1', label: 'Удлинение ПВ 1–3 с — 1 балл' }, { value: '2', label: 'Удлинение ПВ 4–6 с — 2 балла' }, { value: '3', label: 'Удлинение ПВ >6 с — 3 балла' }]
    : values.coagulationMethod === 'inr'
      ? [{ value: '1', label: 'МНО <1,7 — 1 балл' }, { value: '2', label: 'МНО 1,7–2,3 — 2 балла' }, { value: '3', label: 'МНО >2,3 — 3 балла' }]
      : []
  function handleCalculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (Object.values(values).some((value) => value === '')) {
      setError('Выберите все пять компонентов и метод оценки коагуляции.')
      setResult(null)
      return
    }
    try {
      const input: ChildPughInput = {
        bilirubin: Number(values.bilirubin), albumin: Number(values.albumin),
        coagulationMethod: values.coagulationMethod, coagulation: Number(values.coagulation),
        ascites: Number(values.ascites), encephalopathy: Number(values.encephalopathy),
      }
      setResult(calculateChildPugh(input))
      setError('')
    } catch (caught) {
      setResult(null)
      setError(caught instanceof Error ? caught.message : 'Проверьте выбранные значения.')
    }
  }
  return (
    <main className="app-shell calculator-shell">
      <div className="calculator-topline">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Все калькуляторы</Link>
        <span className="version-label">ГЕПАТОЛОГИЯ · CHILD–PUGH</span>
      </div>
      <section className="calculator-heading">
        <div className="eyebrow"><span className="pulse-dot" /> КЛАССИФИКАЦИЯ ТЯЖЕСТИ ЦИРРОЗА</div>
        <h1>Child–Pugh</h1>
        <p>Классификация Child–Turcotte–Pugh оценивает пять лабораторных и клинических параметров. Каждый компонент даёт от 1 до 3 баллов; общая сумма — от 5 до 15.</p>
      </section>
      <div className="calculator-layout">
        <form className="calculator-panel" onSubmit={handleCalculate}>
          <div className="panel-heading"><div><span className="panel-kicker">ПЯТЬ КОМПОНЕНТОВ</span><h2>Параметры оценки</h2></div><span className="points-label">5–15 баллов</span></div>
          {fields.map((field, index) => (
            <div className="news2-section" key={field.key}>
              <div className="panel-heading panel-subheading"><div><span className="panel-kicker">ПАРАМЕТР {index + 1}</span><h2>{field.title}</h2></div></div>
              <p className="field-hint">{field.hint}</p>
              <label className="calc-field field-full">
                <span>{field.title} — выберите категорию</span>
                <select required value={values[field.key]} onChange={(event) => updateField(field.key, event.target.value)}>
                  <option value="">Выберите значение</option>
                  {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>
            </div>
          ))}
          <div className="news2-section">
            <div className="panel-heading panel-subheading"><div><span className="panel-kicker">ПАРАМЕТР 5</span><h2>Коагуляция</h2></div></div>
            <label className="calc-field field-full">
              <span>Метод оценки</span>
              <select required value={values.coagulationMethod} onChange={(event) => updateCoagulationMethod(event.target.value)}>
                <option value="">Выберите метод</option>
                <option value="ptProlongation">Удлинение протромбинового времени (сек) — вариант КР РФ 2025</option>
                <option value="inr">МНО (INR) — распространённый модифицированный вариант</option>
              </select>
            </label>
            <label className="calc-field field-full">
              <span>{values.coagulationMethod === 'ptProlongation' ? 'Удлинение ПВ — выберите категорию' : 'МНО — выберите категорию'}</span>
              <select required disabled={!values.coagulationMethod} value={values.coagulation} onChange={(event) => { setValues((current) => ({ ...current, coagulation: event.target.value })); setResult(null); setError('') }}>
                <option value="">Выберите значение</option>
                {coagulationOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <p className="field-hint">{values.coagulationMethod === 'ptProlongation' ? 'Укажите удлинение протромбинового времени относительно контрольного значения, в секундах.' : values.coagulationMethod === 'inr' ? 'Пороговые значения МНО относятся к распространённой INR-модификации Child–Pugh. Не смешивайте их с порогами удлинения ПВ. Антикоагулянты и другие нарушения гемостаза могут влиять на МНО.' : 'КР РФ 2025 приводит удлинение протромбинового времени; выберите метод, соответствующий доступному лабораторному показателю.'}</p>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="calculator-actions">
            <button className="primary-button" type="submit">Рассчитать Child–Pugh</button>
            <button className="reset-button" type="button" onClick={reset}><RotateCcw size={15} /> Сбросить</button>
          </div>
          <p className="privacy-note"><ShieldCheck size={14} /> Данные не отправляются на сервер и не сохраняются.</p>
        </form>
        <aside className="calculator-aside">
          <div className="info-panel"><div className="info-icon"><BookOpen size={18} /></div><h3>Пять компонентов</h3><p>Билирубин, альбумин и показатель коагуляции дополняются клинической оценкой асцита и печёночной энцефалопатии. Последние два компонента требуют профессиональной клинической оценки.</p></div>
          <div className="threshold-panel"><h3>Классы Child–Pugh</h3><p><b>A — 5–6 баллов:</b> класс A.</p><p><b>B — 7–9 баллов:</b> класс B.</p><p><b>C — 10–15 баллов:</b> класс C.</p><p>Класс не является самостоятельной рекомендацией по лечению или операции.</p></div>
        </aside>
      </div>
      {result && (
        <section className="result-panel" aria-live="polite">
          <div className="result-topline"><span className="panel-kicker">РЕЗУЛЬТАТ РАСЧЁТА</span><span className="risk-tag risk-moderate">Классификация Child–Pugh</span></div>
          <div className="score-display"><strong>{result.score}</strong><span>из 15 баллов · класс {result.classification}</span></div>
          <div className="result-summary"><b>{result.classLabel}</b></div>
          <h3>Разбор компонентов</h3>
          <div className="criteria-list">{result.criteria.map((item) => (
            <div className="criterion-row" key={item.key}><span className="criterion-point">{item.points}</span><span><b>{item.label}</b><small>{item.interpretation}</small></span><span className="criterion-status">{item.points} б.</span></div>
          ))}</div>
          <p className="clinical-warning"><ShieldAlert size={14} /> Child–Pugh не учитывает все аспекты функции печени и не заменяет оценку MELD, функции почек, осложнений цирроза и клинической динамики. При INR-варианте учитывайте влияние антикоагулянтов и других причин изменения коагуляционных тестов. Не используйте класс отдельно для определения прогноза конкретного пациента, допуска к операции или назначения/коррекции лекарств.</p>
        </section>
      )}
      <section className="reference-panel">
        <div><span className="panel-kicker">ИСТОЧНИКИ И МЕТОДИКА</span><h2>{CHILD_PUGH_REFERENCE.title}</h2><p>{CHILD_PUGH_REFERENCE.originalSource}</p></div>
        <a href={CHILD_PUGH_REFERENCE.russianGuidelineUrl} target="_blank" rel="noreferrer">КР Минздрава РФ 2025 ↗</a> · <a href={CHILD_PUGH_REFERENCE.russianGuidelinePdfUrl} target="_blank" rel="noreferrer">PDF документа ↗</a>
        <small>{CHILD_PUGH_REFERENCE.supportingSource} · <a href={CHILD_PUGH_REFERENCE.supportingUrl} target="_blank" rel="noreferrer">Методика расчёта ↗</a> Проверено: {CHILD_PUGH_REFERENCE.accessed}. {CHILD_PUGH_REFERENCE.notes[1]}<br />{CHILD_PUGH_REFERENCE.notes[2]}</small>
      </section>
      <p className="calculator-disclaimer">Инструмент поддержки врача для классификации Child–Pugh у взрослых с циррозом печени. Не заменяет клиническую оценку и локальные протоколы.</p>
    </main>
  )
}
