import { expect, test } from '@playwright/test'

test('Wells DVT: assessment confirmation, score boundary, invalidation and reset', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/wells-dvt')
  await expect(page.getByRole('heading', { name: 'Wells Score — ТГВ', exact: true })).toBeVisible()

  const panel = page.locator('.calculator-panel')
  const checks = panel.locator('input[type="checkbox"]')
  await expect(checks).toHaveCount(11)
  for (let i = 0; i < 11; i += 1) await expect(checks.nth(i)).not.toBeChecked()
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await page.getByRole('button', { name: 'Рассчитать Wells DVT' }).click()
  await expect(page.getByRole('alert')).toContainText('Подтвердите')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await checks.nth(10).check()
  await page.getByRole('button', { name: 'Рассчитать Wells DVT' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('0')
  await expect(page.locator('.result-panel')).toContainText('ТГВ маловероятен')

  await checks.nth(0).check()
  await expect(page.locator('.result-panel')).toHaveCount(0)
  await checks.nth(1).check()
  await checks.nth(10).check()
  await page.getByRole('button', { name: 'Рассчитать Wells DVT' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('2')
  await expect(page.locator('.result-panel')).toContainText('ТГВ вероятен')

  await page.getByRole('button', { name: 'Сбросить' }).click()
  for (let i = 0; i < 11; i += 1) await expect(checks.nth(i)).not.toBeChecked()
  await expect(page.locator('.result-panel')).toHaveCount(0)
})

test('Wells PE: two-level cutoff is exactly 4 versus greater than 4', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/wells-pe')
  await expect(page.getByRole('heading', { name: 'Wells Score — ТЭЛА', exact: true })).toBeVisible()

  const panel = page.locator('.calculator-panel')
  const checks = panel.locator('input[type="checkbox"]')
  await expect(checks).toHaveCount(8)
  for (let i = 0; i < 8; i += 1) await expect(checks.nth(i)).not.toBeChecked()
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await page.getByRole('button', { name: 'Рассчитать Wells PE' }).click()
  await expect(page.getByRole('alert')).toContainText('Подтвердите')

  await checks.nth(0).check() // 3 points
  await checks.nth(5).check() // 1 point
  await checks.nth(7).check() // all seven criteria assessed
  await page.getByRole('button', { name: 'Рассчитать Wells PE' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('4')
  await expect(page.locator('.result-panel')).toContainText('ТЭЛА маловероятна')

  await checks.nth(2).check() // +1.5; now strictly greater than 4
  await expect(page.locator('.result-panel')).toHaveCount(0)
  await checks.nth(7).check()
  await page.getByRole('button', { name: 'Рассчитать Wells PE' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('5.5')
  await expect(page.locator('.result-panel')).toContainText('ТЭЛА вероятна')

  await page.getByRole('button', { name: 'Сбросить' }).click()
  for (let i = 0; i < 8; i += 1) await expect(checks.nth(i)).not.toBeChecked()
  await expect(page.locator('.result-panel')).toHaveCount(0)
})

test('Padua: complete assessment required and high-risk threshold starts at 4', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/padua')
  await expect(page.getByRole('heading', { name: 'Padua Prediction Score', exact: true })).toBeVisible()

  const panel = page.locator('.calculator-panel')
  const checks = panel.locator('input[type="checkbox"]')
  await expect(checks).toHaveCount(12)
  for (let i = 0; i < 12; i += 1) await expect(checks.nth(i)).not.toBeChecked()
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await page.getByRole('button', { name: 'Рассчитать Padua' }).click()
  await expect(page.getByRole('alert')).toContainText('все 11 факторов')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await checks.nth(0).check() // active cancer, 3 points
  await checks.nth(11).check() // all 11 factors assessed
  await page.getByRole('button', { name: 'Рассчитать Padua' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('3')
  await expect(page.locator('.result-panel')).toContainText('Низкий риск ВТЭО')

  await checks.nth(5).check() // age >=70, +1; confirmation is reset by changing a factor
  await expect(page.locator('.result-panel')).toHaveCount(0)
  await checks.nth(11).check()
  await page.getByRole('button', { name: 'Рассчитать Padua' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('4')
  await expect(page.locator('.result-panel')).toContainText('Высокий риск ВТЭО')

  await page.getByRole('button', { name: 'Сбросить' }).click()
  for (let i = 0; i < 12; i += 1) await expect(checks.nth(i)).not.toBeChecked()
  await expect(page.locator('.result-panel')).toHaveCount(0)
})
