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


test('calculator theme toggle stays anchored to the viewport on desktop and mobile', async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport)
    for (const route of ['/calculators/curb-65', '/calculators/news2']) {
      await page.goto(`/medcalc-pro-next${route}`)
      await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' })

      const toggle = page.locator('.global-theme-toggle')
      await expect(toggle).toHaveCount(1)
      await expect(toggle).toBeVisible()
      await expect(toggle).toHaveCSS('position', 'fixed')
      expect(await toggle.evaluate((element) => element.parentElement === document.body)).toBe(true)

      const initial = await toggle.boundingBox()
      expect(initial).not.toBeNull()
      expect(initial!.y).toBeLessThanOrEqual(16)
      expect(initial!.x + initial!.width).toBeLessThanOrEqual(viewport.width)

      const routeLabel = page.locator('.calculator-topline .version-label')
      if (await routeLabel.isVisible()) {
        const labelBox = await routeLabel.boundingBox()
        expect(labelBox).not.toBeNull()
        expect(initial!.x >= labelBox!.x + labelBox!.width || initial!.x + initial!.width <= labelBox!.x).toBe(true)
      }

      const maxScrollY = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
      expect(maxScrollY).toBeGreaterThan(0)

      for (const requestedScrollY of [350, 700]) {
        const targetScrollY = Math.min(requestedScrollY, maxScrollY)
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), targetScrollY)
        await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(targetScrollY)
        const current = await toggle.boundingBox()
        expect(current).not.toBeNull()
        expect(Math.abs((current?.y ?? 0) - (initial?.y ?? 0))).toBeLessThanOrEqual(1)
      }
    }
  }
})
