import { useState, type FormEvent } from 'react'
import { ArrowLeft, BookOpen, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { calculateCaprini, CAPRINI_FACTORS, type CapriniFactorKey, type CapriniInput, type CapriniResult } from './caprini'
import { CAPRINI_REFERENCE } from './caprini.reference'

const emptyFactors = Object.fromEntries(CAPRINI_FACTORS.map((factor) => [factor.key, false])) as CapriniInput['factors']
const initialValues: CapriniInput = { ageYears: null, factors: emptyFactors }

export default function CapriniCalculator() {
  const [values, setValues] = useState<CapriniInput>(initialValues)
  const [result, setResult] = useState<CapriniResult | null>(null)
  const [allFactorsAssessed, setAllFactorsAssessed] = useState(false)
  const [error, setError] = useState('')

  function updateAge(value: string) {
    setValues((current) => ({ ...current, ageYears: value === '' ? null : Number(value) }))
    setAllFactorsAssessed(false)
    setResult(null)
    setError('')
  }

  function updateFactor(key: CapriniFactorKey, checked: boolean) {
    setValues((current) => ({ ...current, factors: { ...current.factors, [key]: checked } }))
    setAllFactorsAssessed(false)
    setResult(null)
    setError('')
  }

  function reset() {
    setValues(initialValues)
    setAllFactorsAssessed(false)
    setResult(null)
    setError('')
  }

  function handleCalculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!allFactorsAssessed) {
      setResult(null)
      setError('Перед расчётом подтвердите, что все факторы оценены; неотмеченные факторы действительно отсутствуют.')
      return
    }
    try {
      setResult(calculateCaprini(values))
      setError('')
    } catch (caught) {
      setResult(null)
      setError(caught instanceof Error ? caught.message : 'Проверьте введённые данные.')
    }
  }

  const groups = [
    { points: 1, title: 'Факторы по 1 баллу' },
    { points: 2, title: 'Факторы по 2 балла' },
    { points: 3, title: 'Факторы по 3 балла' },
    { points: 5, title: 'Факторы по 5 баллов' },
  ]

  return (
    <main className="app-shell calculator-shell">
      <div className="calculator-topline">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Все калькуляторы</Link>
        <span className="version-label">ГЕМАТОЛОГИЯ · CAPRINI</span>
      </div>
      <section className="calculator-heading">
        <div className="eyebrow"><span className="pulse-dot" /> РИСК ВЕНОЗНЫХ ТРОМБОЭМБОЛИЙ</div>
        <h1>Шкала Caprini</h1>
        <p>Индивидуальная оценка риска ВТЭО у взрослых хирургических пациентов по русскоязычной версии, включённой в клинические рекомендации Минздрава РФ.</p>
      </section>
      <div className="calculator-layout">
        <form className="calculator-panel" onSubmit={handleCalculate}>
          <div className="panel-heading"><div><span className="panel-kicker">ВОЗРАСТ И ФАКТОРЫ РИСКА</span><h2>Оцените пациента</h2></div><span className="points-label">Баллы 1 / 2 / 3 / 5</span></div>
          <div className="news2-section">
            <label className="calc-field"><b>Возраст, полных лет</b><input type="number" min="18" max="120" step="1" inputMode="numeric" value={values.ageYears ?? ''} onChange={(event) => updateAge(event.target.value)} placeholder="Введите возраст" /></label>
            <small className="field-hint">Возрастные категории взаимоисключающие: 41–60 лет — 1 балл; 61–74 года — 2; ≥75 лет — 3 (в приложении Г7 КР РФ указано «75 и более лет»).</small>
          </div>
          {groups.map((group) => (
            <section className="news2-section" key={group.points}>
              <div className="panel-heading"><h3>{group.title}</h3></div>
              {CAPRINI_FACTORS.filter((factor) => factor.points === group.points).map((factor) => (
                <label className="form-check" key={factor.key}>
                  <input type="checkbox" className="form-check__input" checked={values.factors[factor.key]} onChange={(event) => updateFactor(factor.key, event.target.checked)} />
                  <span className="form-check__label"><b>{factor.label}</b><small>{factor.detail}</small></span>
                  <span className="form-check__score">+{factor.points}</span>
                </label>
              ))}
            </section>
          ))}
          <div className="news2-section">
            <label className="form-check">
              <input type="checkbox" className="form-check__input" checked={allFactorsAssessed} onChange={(event) => { setAllFactorsAssessed(event.target.checked); setResult(null); setError('') }} />
              <span className="form-check__label"><b>Подтверждаю: все факторы оценены</b><small>Возраст указан, каждый пункт проверен; неотмеченные факторы отсутствуют. При изменении любого значения подтверждение потребуется повторить.</small></span>
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="calculator-actions">
            <button className="primary-button" type="submit">Рассчитать Caprini</button>
            <button className="reset-button" type="button" onClick={reset}><RotateCcw size={15} /> Сбросить</button>
          </div>
          <p className="privacy-note"><ShieldCheck size={14} /> Данные не отправляются на сервер и не сохраняются.</p>
        </form>
        <aside className="calculator-aside">
          <div className="info-panel"><div className="info-icon"><BookOpen size={18} /></div><h3>Для хирургических пациентов</h3><p>КР Минздрава РФ рекомендуют Caprini для стратификации риска ВТЭО у хирургических пациентов. Для госпитализированных нехирургических пациентов применяются Padua или IMPROVE VTE.</p></div>
          <div className="threshold-panel"><h3>Группы риска по КР РФ</h3><p><b>Основной текст, раздел 2.8.1.2:</b></p><p><b>0–1:</b> очень низкий риск; <b>2:</b> низкий; <b>3–4:</b> умеренный; <b>≥5:</b> высокий.</p><p><b>Дополнительная детализация приложения Г6:</b></p><p><b>0–2:</b> низкий; <b>3–4:</b> умеренный; <b>5–8:</b> высокий; <b>9–10:</b> очень высокий; <b>≥11:</b> чрезвычайно высокий.</p><p>Это два уровня детализации одной шкалы: основной текст объединяет 0–2 и ≥5, приложение Г6 подробнее разделяет эти диапазоны. Групповые оценки без профилактики из основного текста: менее 0,5%; около 1,5%; около 3%; от 6% соответственно. Это не индивидуальная вероятность.</p></div>
        </aside>
      </div>
      {result && (
        <section className="result-panel" aria-live="polite">
          <div className="result-topline"><span className="panel-kicker">РЕЗУЛЬТАТ РАСЧЁТА</span><span className={`risk-tag ${result.risk === 'high' ? 'risk-high' : result.risk === 'moderate' ? 'risk-moderate' : 'risk-low'}`}>Caprini · {result.categoryLabel}</span></div>
          <div className="score-display"><strong>{result.score}</strong><span>баллов</span></div>
          <div className="result-summary"><b>{result.categoryLabel}</b><small>Детализация приложения Г6: {result.appendixCategoryLabel}.</small><small>Ориентировочная групповая частота ВТЭО без профилактики по основному тексту КР: {result.groupRiskEstimate}. Это не индивидуальный прогноз.</small></div>
          <h3>Разбор факторов</h3>
          <div className="criteria-list">{result.criteria.map((item) => (
            <div className="criterion-row" key={item.key}><span className="criterion-point">{item.points}</span><span><b>{item.label}</b><small>{item.present ? item.interpretation : 'Фактор не отмечен'}</small></span><span className="criterion-status">{item.points} б.</span></div>
          ))}</div>
          <p className="clinical-warning"><ShieldAlert size={14} /> Высокий балл не означает автоматическое назначение антикоагулянта. Отдельно оцените риск кровотечения, противопоказания, функцию почек, тип операции и локальный протокол профилактики.</p>
        </section>
      )}
      <section className="reference-panel">
        <div><span className="panel-kicker">ИСТОЧНИК И МЕТОДИКА</span><h2>{CAPRINI_REFERENCE.title}</h2><p>{CAPRINI_REFERENCE.originalSource}</p></div>
        <a href={CAPRINI_REFERENCE.originalUrl} target="_blank" rel="noreferrer">Открыть КР Минздрава РФ ↗</a>
        <small>{CAPRINI_REFERENCE.russianGuideline} · <a href={CAPRINI_REFERENCE.russianGuidelineUrl} target="_blank" rel="noreferrer">Открыть КР РФ ↗</a> · {CAPRINI_REFERENCE.supportingSource} · <a href={CAPRINI_REFERENCE.supportingUrl} target="_blank" rel="noreferrer">CHEST ↗</a> Проверено: {CAPRINI_REFERENCE.accessed}.</small>
      </section>
      <p className="calculator-disclaimer">Инструмент поддержки врача для стратификации риска ВТЭО у взрослых хирургических пациентов. Не предназначен для диагностики ТГВ/ТЭЛА и не заменяет оценку риска кровотечения или клиническое решение.</p>
    </main>
  )
}
