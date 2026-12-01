import { expect, test } from '@playwright/test'

test('PWA manifest, service worker and calculator route work offline after first visit', async ({ page, context }) => {
  await page.goto('/medcalc-pro-next/')

  const manifestLink = page.locator('link[rel="manifest"]')
  await expect(manifestLink).toHaveAttribute('href', /manifest\.webmanifest/)

  const manifest = await page.evaluate(async () => {
    const response = await fetch('/medcalc-pro-next/manifest.webmanifest')
    if (!response.ok) throw new Error(`Manifest request failed: ${response.status}`)
    return response.json()
  })
  expect(manifest.name).toBe('MediCalc Pro')
  expect(manifest.display).toBe('standalone')
  expect(manifest.start_url).toBe('/medcalc-pro-next/')

  const serviceWorkerResponse = await page.request.get('/medcalc-pro-next/sw.js')
  expect(serviceWorkerResponse.ok()).toBeTruthy()
  const serviceWorkerSource = await serviceWorkerResponse.text()
  // Prompt updates must leave new workers waiting until the user explicitly accepts the update.
  expect(serviceWorkerSource).toMatch(/SKIP_WAITING.{0,120}self\.skipWaiting\s*\(\)/)
  expect(serviceWorkerSource.match(/self\.skipWaiting\s*\(/g) ?? []).toHaveLength(1)
  expect(serviceWorkerSource).not.toMatch(/\bclientsClaim\s*\(/)

  await page.waitForFunction(async () => {
    if (!('serviceWorker' in navigator)) return false
    const registration = await navigator.serviceWorker.getRegistration('/medcalc-pro-next/')
    return registration?.active?.state === 'activated'
  }, { timeout: 15_000 })
  // In prompt mode the first active worker does not claim the initial page; the next navigation is controlled.
  await page.reload()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), { timeout: 10_000 })

  await page.goto('/medcalc-pro-next/calculators/qtc')
  await expect(page.locator('.calculator-shell')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'QTc Calculator', exact: true })).toBeVisible()

  await context.setOffline(true)
  await page.goto('/medcalc-pro-next/calculators/qtc')
  await expect(page.locator('.calculator-shell')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'QTc Calculator', exact: true })).toBeVisible()
  await expect(page.locator('.calculator-panel input[type="number"]').first()).toHaveValue('')
})
