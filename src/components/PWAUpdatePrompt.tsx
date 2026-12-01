import { useEffect, useState } from 'react'
import { registerSW } from 'virtual:pwa-register'

export default function PWAUpdatePrompt() {
  const [needRefresh, setNeedRefresh] = useState(false)
  const [offlineReady, setOfflineReady] = useState(false)
  const [updateSW, setUpdateSW] = useState<((reloadPage?: boolean) => Promise<void>) | null>(null)

  useEffect(() => {
    const applyUpdate = registerSW({
      immediate: true,
      onNeedRefresh: () => setNeedRefresh(true),
      onOfflineReady: () => setOfflineReady(true),
    })
    setUpdateSW(() => applyUpdate)
  }, [])

  if (!needRefresh && !offlineReady) return null

  return (
    <aside className="pwa-status" role="status" aria-live="polite">
      {needRefresh ? (
        <>
          <div>
            <strong>Доступна новая версия MediCalc Pro</strong>
            <p>Перед обновлением завершите текущий расчёт. Страница перезагрузится, когда вы нажмёте «Обновить».</p>
          </div>
          <div className="pwa-status-actions">
            <button type="button" onClick={() => updateSW?.(true)}>Обновить</button>
            <button type="button" className="pwa-later" onClick={() => setNeedRefresh(false)}>Позже</button>
          </div>
        </>
      ) : (
        <>
          <span>Приложение готово к работе офлайн на этом устройстве.</span>
          <button type="button" className="pwa-later" onClick={() => setOfflineReady(false)}>Закрыть</button>
        </>
      )}
    </aside>
  )
}
