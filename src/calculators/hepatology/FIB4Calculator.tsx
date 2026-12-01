import { useState, type FormEvent } from 'react'
import { ArrowLeft, BookOpen, RotateCcw, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { calculateFIB4, type FIB4Result } from './fib4'
import { FIB4_REFERENCE } from './fib4.reference'

const initialValues = { ageYears: '', astUL: '', altUL: '', platelets10e9L: '', thresholdProfile: '' }

export default function FIB4Calculator() {
  const [values, setValues] = useState(initialValues)
  const [result, setResult] = useState<FIB4Result | null>(null)
  const [error, setError] = useState('')

  function updateField(field: keyof typeof initialValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setResult(null)
    setError('')
  }

  function handleCalculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (Object.values(values).some((value) => value.trim() === '')) {
      setError('Заполните возраст, АСТ, АЛТ и количество тромбоцитов.')
      setResult(null)
      return
    }
    try {
      setResult(calculateFIB4({
        ageYears: Number(values.ageYears),
        astUL: Number(values.astUL),
        altUL: Number(values.altUL),
        platelets10e9L: Number(values.platelets10e9L),
        thresholdProfile: values.thresholdProfile as 'russian' | 'international',
      }))
      setError('')
    } catch (caught) {
      setResult(null)
      setError(caught instanceof Error ? caught.message : 'Проверьте введённые значения.')
    }
  }

  function reset() {
    setValues(initialValues)
    setResult(null)
    setError('')
  }

  return (
    <main className="app-shell calculator-shell">
      <div className="calculator-topline">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Все калькуляторы</Link>
        <span className="version-label">ГЕПАТОЛОГИЯ · ФИБРОЗ ПЕЧЕНИ</span>
      </div>

      <section className="calculator-heading">
        <div className="eyebrow"><span className="pulse-dot" /> НЕИНВАЗИВНАЯ ОЦЕНКА РИСКА ФИБРОЗА</div>
        <h1>FIB-4</h1>
        <p>Расчёт индекса FIB-4 по возрасту, АСТ, АЛТ и количеству тромбоцитов.</p>
      </section>

      <div className="calculator-layout">
        <form className="calculator-panel" onSubmit={handleCalculate}>
          <div className="panel-heading">
            <div><span className="panel-kicker">ЛАБОРАТОРНЫЕ И ДЕМОГРАФИЧЕСКИЕ ДАННЫЕ</span><h2>Параметры расчёта</h2></div>
          </div>
          <div className="field-grid">
            <label className="calc-field">
              <span>Возраст <small>полных лет</small></span>
              <input type="number" min="18"  step="1" inputMode="numeric" placeholder="Введите возраст" value={values.ageYears} onChange={(event) => updateField('ageYears', event.target.value)} />
            </label>
            <label className="calc-field">
              <span>АСТ <small>Ед/л</small></span>
              <input type="number" min="0.1"  step="0.1" inputMode="decimal" placeholder="Введите АСТ" value={values.astUL} onChange={(event) => updateField('astUL', event.target.value)} />
            </label>
            <label className="calc-field">
              <span>АЛТ <small>Ед/л</small></span>
              <input type="number" min="0.1" step="0.1" inputMode="decimal" placeholder="Введите АЛТ" value={values.altUL} onChange={(event) => updateField('altUL', event.target.value)} />
            </label>
            <label className="calc-field">
              <span>Тромбоциты <small>×10⁹/л</small></span>
              <input type="number" min="0.1"  step="0.1" inputMode="decimal" placeholder="Введите количество" value={values.platelets10e9L} onChange={(event) => updateField('platelets10e9L', event.target.value)} />
            </label>
          </div>
          <label className="calc-field field-full">
            <span>Пороговая система интерпретации</span>
            <select required value={values.thresholdProfile} onChange={(event) => updateField('thresholdProfile', event.target.value)}>
              <option value="">Выберите клинические рекомендации</option>
              <option value="russian">КР РФ 2024: нижний порог 1,3 (старше 65 лет — 2,0); верхний — 3,25</option>
              <option value="international">AASLD/EASL: нижний порог 1,3 (старше 65 лет — 2,0); верхний — 2,67</option>
            </select>
          </label>
          <p className="field-hint">Используйте результаты анализов в указанных единицах. КР РФ 2024 и международные рекомендации используют разные верхние пороги; выберите систему, которой руководствуетесь. Формула предназначена для взрослых; у пациентов младше 35 лет точность индекса ограничена. Не используйте FIB-4 при остром заболевании или остром воспалении печени.</p>
          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="calculator-actions">
            <button className="primary-button" type="submit">Рассчитать FIB-4</button>
            <button className="reset-button" type="button" onClick={reset}><RotateCcw size={15} /> Сбросить</button>
          </div>
          <p className="privacy-note"><ShieldCheck size={14} /> Данные не отправляются на сервер и не сохраняются.</p>
        </form>

        <aside className="calculator-aside">
          <div className="info-panel">
            <div className="info-icon"><BookOpen size={18} /></div>
            <h3>Формула</h3>
            <p>FIB-4 = возраст × АСТ / (тромбоциты × √АЛТ).</p>
            <p>Возраст — годы; АСТ и АЛТ — Ед/л; тромбоциты — ×10⁹/л.</p>
          </div>
          <div className="threshold-panel">
            <h3>Пороги интерпретации</h3>
            {values.thresholdProfile === 'russian' ? (
              <p>КР РФ 2024: {values.ageYears === '' ? 'Введите возраст, чтобы показать применимые нижние пороги.' : Number(values.ageYears) > 65 ? 'старше 65 лет: менее 2,0 — ниже нижнего порога; 2,0–3,25 — промежуточный диапазон.' : 'до 65 лет включительно: менее 1,3 — ниже нижнего порога; 1,3–3,25 — промежуточный диапазон.'} Более 3,25 — выше верхнего порога.</p>
            ) : values.thresholdProfile === 'international' ? (
              <>
                <p>{values.ageYears === '' ? 'Введите возраст, чтобы показать применимые нижние пороги.' : Number(values.ageYears) > 65 ? 'Старше 65 лет: менее 2,0 — ниже нижнего порога; 2,0–2,67 — промежуточный диапазон.' : 'До 65 лет включительно: менее 1,3 — ниже нижнего порога; 1,3–2,67 — промежуточный диапазон.'}</p>
                <p>Более 2,67 — выше верхнего порога.</p>
              </>
            ) : (
              <p>Выберите пороговую систему, чтобы увидеть соответствующие границы.</p>
            )}
            <p>До 35 лет стандартные пороги ненадёжны.</p>
          </div>
        </aside>
      </div>

      {result && (
        <section className="result-panel" aria-live="polite">
          <div className="result-topline"><span className="panel-kicker">РЕЗУЛЬТАТ РАСЧЁТА</span><span className="risk-tag risk-moderate">FIB-4</span></div>
          <div className="score-display"><strong>{result.value.toFixed(2)}</strong><span>индекс FIB-4</span></div>
          <p className="result-summary">{result.categoryLabel}</p>
          <div className="result-breakdown">
            <p>Возраст: <b>{values.ageYears} лет</b></p>
            <p>АСТ / АЛТ: <b>{values.astUL} / {values.altUL} Ед/л</b></p>
            <p>Тромбоциты: <b>{values.platelets10e9L} ×10⁹/л</b></p>
            <p>Пороговая система: <b>{result.thresholdProfile === 'russian' ? 'КР РФ 2024' : 'AASLD/EASL'}</b></p>
            {result.category === 'limited-accuracy' ? (
              <p>Стандартные пороги не применяются из-за возраста младше 35 лет.</p>
            ) : (
              <>
                <p>Порог низкого риска: <b>{result.lowerRiskCutoff.toLocaleString('ru-RU')}</b></p>
                <p>Порог высокого риска: <b>{result.upperRiskCutoff.toLocaleString('ru-RU')}</b></p>
              </>
            )}
          </div>
          {result.category === 'limited-accuracy' ? (
            <p className="clinical-warning">У взрослых младше 35 лет FIB-4 обладает низкой точностью. Низкое значение не исключает выраженный фиброз; при наличии факторов риска или повышенных печёночных ферментов рассмотрите вторичную оценку.</p>
          ) : result.category === 'low' ? (
            <p className="clinical-warning">Низкий FIB-4 снижает вероятность выраженного фиброза, но не исключает заболевание печени и не заменяет клиническую оценку. Учитывайте исходный риск и динамику показателей.</p>
          ) : result.category === 'intermediate' ? (
            <p className="clinical-warning">Промежуточный результат не устанавливает диагноз или стадию фиброза. Рассмотрите дополнительную оценку (например, эластографию VCTE или ELF) с учётом выбранной системы порогов и клинического контекста.</p>
          ) : (
            <p className="clinical-warning">Значение выше верхнего порога выбранной системы указывает на высокий риск выраженного фиброза F3–F4. Результат не является диагнозом; требуется специализированная клиническая оценка и, как правило, вторичный неинвазивный тест.</p>
          )}
        </section>
      )}

      <section className="reference-panel">
        <div><span className="panel-kicker">ИСТОЧНИК И МЕТОДИКА</span><h2>{FIB4_REFERENCE.title}</h2><p>{FIB4_REFERENCE.guideline} · {FIB4_REFERENCE.section}</p></div>
        <a href={FIB4_REFERENCE.russianGuidelineUrl} target="_blank" rel="noreferrer">КР Минздрава РФ 2024 ↗</a> · <a href={FIB4_REFERENCE.url} target="_blank" rel="noreferrer">AASLD ↗</a>
        <small>Публикации: {FIB4_REFERENCE.published}. Проверено: {FIB4_REFERENCE.accessed}. {FIB4_REFERENCE.notes[4]}</small>
      </section>
      <p className="calculator-disclaimer">Инструмент поддержки врача для первичной стратификации риска фиброза. Не устанавливает диагноз и не заменяет клиническую оценку.</p>
    </main>
  )
}
