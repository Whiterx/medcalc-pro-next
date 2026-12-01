import { expect, test } from '@playwright/test'

test('CURB-65 direct route, empty start, calculation invalidation and reset', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/curb-65')

  await expect(page.getByRole('heading', { name: 'CURB-65', exact: true })).toBeVisible()
  const fields = page.locator('.calculator-panel input[type="number"]')
  await expect(fields).toHaveCount(5)
  for (let index = 0; index < 5; index += 1) {
    await expect(fields.nth(index)).toHaveValue('')
  }
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await fields.nth(0).fill('67')
  await fields.nth(1).fill('8.2')
  await fields.nth(2).fill('32')
  await fields.nth(3).fill('88')
  await fields.nth(4).fill('58')
  await page.getByRole('button', { name: 'Рассчитать CURB-65' }).click()
  await expect(page.locator('.result-panel')).toBeVisible()
  await expect(page.locator('.score-display strong')).toHaveText('4')

  await fields.nth(0).fill('60')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await fields.nth(0).fill('67')
  await page.getByRole('button', { name: 'Рассчитать CURB-65' }).click()
  await expect(page.locator('.result-panel')).toBeVisible()
  await page.getByRole('button', { name: 'Сбросить' }).click()
  for (let index = 0; index < 5; index += 1) {
    await expect(fields.nth(index)).toHaveValue('')
  }
  await expect(page.locator('.result-panel')).toHaveCount(0)
})
