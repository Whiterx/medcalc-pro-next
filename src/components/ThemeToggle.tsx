import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    try { return window.localStorage.getItem('medcalc-theme') === 'dark' } catch { return false }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { window.localStorage.setItem('medcalc-theme', dark ? 'dark' : 'light') } catch { /* storage may be unavailable */ }
  }, [dark])

  return (
    <button className="theme-toggle" type="button" onClick={() => setDark((value) => !value)} aria-label={dark ? 'Включить светлую тему' : 'Включить тёмную тему'} aria-pressed={dark}>
      {dark ? <Sun size={16} /> : <Moon size={16} />}
      <span>{dark ? 'Светлая тема' : 'Тёмная тема'}</span>
    </button>
  )
}
