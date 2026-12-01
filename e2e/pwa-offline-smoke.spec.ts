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

  await page.waitForFunction(async () => {
    if (!('serviceWorker' in navigator)) return false
    const registration = await navigator.serviceWorker.getRegistration('/medcalc-pro-next/')
    return registration?.active?.state === 'activated' && Boolean(navigator.serviceWorker.controller)
  }, { timeout: 15_000 })

  await page.goto('/medcalc-pro-next/calculators/qtc')
  await expect(page.locator('.calculator-shell')).toBeVisible()
  await expect(page.getByRole('heading', { name: /QTc/i })).toBeVisible()

  await context.setOffline(true)
  await page.goto('/medcalc-pro-next/calculators/qtc')
  await expect(page.locator('.calculator-shell')).toBeVisible()
  await expect(page.getByRole('heading', { name: /QTc/i })).toBeVisible()
  await expect(page.locator('.calculator-panel input[type="number"]').first()).toHaveValue('')
})
