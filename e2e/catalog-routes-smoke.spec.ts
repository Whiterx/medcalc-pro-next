import { expect, test } from '@playwright/test'

const catalogRoutes = [
  '/calculators/curb-65',
  '/calculators/pf-ratio',
  '/calculators/bode',
  '/calculators/psi',
  '/calculators/gold-abe',
  '/calculators/spesi',
  '/calculators/ventilation-basics',
  '/calculators/h2fpef',
  '/calculators/grace',
  '/calculators/timi',
  '/calculators/qtc',
  '/calculators/heart',
  '/calculators/cha2ds2vasc-hasbled',
  '/calculators/wells-pe',
  '/calculators/wells-dvt',
  '/calculators/padua',
  '/calculators/caprini',
  '/calculators/4ts',
  '/calculators/dic-isth',
  '/calculators/homa-ir',
  '/calculators/bmi',
  '/calculators/egfr',
  '/calculators/kdigo-aki',
  '/calculators/cockcroft-gault',
  '/calculators/fib-4',
  '/calculators/child-pugh',
  '/calculators/meld-na',
  '/calculators/nihss',
  '/calculators/mrs',
  '/calculators/abcd2',
  '/calculators/hunt-hess-wfns',
  '/calculators/qsofa',
  '/calculators/news2',
  '/calculators/gcs',
  '/calculators/sofa',
  '/calculators/sofa-2',
  '/calculators/apache-ii',
  '/calculators/saps-ii',
  '/calculators/rass-cam-icu',
  '/calculators/rts',
  '/calculators/iss',
  '/calculators/performance-status',
  '/calculators/vancomycin',
  '/calculators/vasopressors',
  '/calculators/unfractionated-heparin',
  '/calculators/bisap',
  '/calculators/alvarado',
  '/calculators/glasgow-blatchford',
  '/tools/unit-converter',
]

test('all catalog routes open directly with empty numeric fields and no stale result', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))

  for (const route of catalogRoutes) {
    await page.goto(`/medcalc-pro-next${route}`)
    await expect(page.locator('.calculator-shell')).toBeVisible()
    await expect(page.locator('.calculator-heading h1')).toBeVisible()

    const numericFields = page.locator('.calculator-panel input[type="number"]')
    const fieldCount = await numericFields.count()
    for (let index = 0; index < fieldCount; index += 1) {
      await expect(numericFields.nth(index)).toHaveValue('')
    }

    if (route === '/calculators/vancomycin') {
      // Vancomycin is intentionally blocked; its panel is a safety notice, not a calculated result.
      await expect(page.locator('.clinical-warning')).toBeVisible()
      await expect(page.getByText('Расчёт временно отключён')).toBeVisible()
      await expect(page.locator('.score-display, .result-summary')).toHaveCount(0)
    } else {
      await expect(page.locator('.result-panel'), `Unexpected result panel on initial load: ${route}`).toHaveCount(0)
    }
  }

  expect(pageErrors).toEqual([])
})



test('theme toggle is available only on the home page', async ({ page }) => {
  await page.goto('/medcalc-pro-next/')
  await expect(page.locator('.topbar-actions .theme-toggle')).toHaveCount(1)
  await expect(page.locator('.topbar-actions .theme-toggle')).toBeVisible()

  for (const route of catalogRoutes) {
    await page.goto(`/medcalc-pro-next${route}`)
    await expect(page.locator('.theme-toggle')).toHaveCount(0)
  }
})
