import { expect, test } from '@playwright/test'

test('HEART: empty start, threshold calculation, invalidation and reset', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/heart')
  await expect(page.getByRole('heading', { name: 'HEART Score', exact: true })).toBeVisible()

  const panel = page.locator('.calculator-panel')
  const selects = panel.locator('select')
  const numbers = panel.locator('input[type="number"]')
  await expect(selects).toHaveCount(2)
  await expect(numbers).toHaveCount(3)
  await expect(selects.nth(0)).toHaveValue('')
  await expect(selects.nth(1)).toHaveValue('')
  for (let i = 0; i < 3; i += 1) await expect(numbers.nth(i)).toHaveValue('')
  await expect(panel.locator('input[type="checkbox"]')).not.toBeChecked()
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await page.getByRole('button', { name: 'Рассчитать HEART' }).click()
  await expect(page.getByRole('alert')).toContainText('Заполните все пять компонентов')

  await selects.nth(0).selectOption('0')
  await selects.nth(1).selectOption('0')
  await numbers.nth(0).fill('45')
  await numbers.nth(1).fill('0')
  await numbers.nth(2).fill('3')
  await page.getByRole('button', { name: 'Рассчитать HEART' }).click()
  await expect(page.locator('.result-panel')).toBeVisible()
  await expect(page.locator('.score-display strong')).toHaveText('2')

  await numbers.nth(0).fill('46')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await page.getByRole('button', { name: 'Рассчитать HEART' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('3')

  await page.getByRole('button', { name: 'Сбросить' }).click()
  for (let i = 0; i < 3; i += 1) await expect(numbers.nth(i)).toHaveValue('')
  await expect(selects.nth(0)).toHaveValue('')
  await expect(selects.nth(1)).toHaveValue('')
  await expect(page.locator('.result-panel')).toHaveCount(0)
})

test('ISTH DIC: version is not preselected; classic score requires eligibility and confirmation', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/dic-isth')
  await expect(page.getByRole('heading', { name: 'ISTH DIC Score' })).toBeVisible()

  const panel = page.locator('.calculator-panel')
  const selects = panel.locator('select')
  const numbers = panel.locator('input[type="number"]')
  const checks = panel.locator('input[type="checkbox"]')
  await expect(selects.first()).toHaveValue('')
  await expect(numbers).toHaveCount(3)
  for (let i = 0; i < 3; i += 1) await expect(numbers.nth(i)).toHaveValue('')
  await expect(checks).toHaveCount(2)
  await expect(checks.nth(0)).not.toBeChecked()
  await expect(checks.nth(1)).not.toBeChecked()
  await expect(page.locator('.result-panel')).toHaveCount(0)

  // The version selector is a required native control. The browser blocks form submission
  // before React's submit handler runs, so verify native constraint validation rather than a custom alert.
  await page.getByRole('button', { name: 'Рассчитать ISTH DIC' }).click()
  expect(await selects.first().evaluate((element: HTMLSelectElement) => element.validity.valid)).toBe(false)
  await expect(selects.first()).toHaveValue('')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await selects.nth(0).selectOption('classic2001')
  await numbers.nth(0).fill('40')
  await numbers.nth(1).fill('7')
  await numbers.nth(2).fill('0.8')
  await selects.nth(1).selectOption('strong')
  await page.getByRole('button', { name: 'Рассчитать ISTH DIC' }).click()
  await expect(page.getByRole('alert')).toContainText('основного заболевания')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await checks.nth(0).check()
  await page.getByRole('button', { name: 'Рассчитать ISTH DIC' }).click()
  await expect(page.getByRole('alert')).toContainText('Подтвердите')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await checks.nth(1).check()
  await page.getByRole('button', { name: 'Рассчитать ISTH DIC' }).click()
  await expect(page.locator('.result-panel')).toBeVisible()
  await expect(page.locator('.score-display strong')).toHaveText('8')
  await expect(page.locator('.result-panel')).toContainText('Совместимо с overt ДВС')

  await page.getByRole('button', { name: 'Сбросить' }).click()
  await expect(selects.nth(0)).toHaveValue('')
  for (let i = 0; i < 3; i += 1) await expect(numbers.nth(i)).toHaveValue('')
  await expect(checks.nth(0)).not.toBeChecked()
  await expect(checks.nth(1)).not.toBeChecked()
  await expect(page.locator('.result-panel')).toHaveCount(0)
})

test('NIHSS: all 15 items start unselected and a complete normal examination scores zero', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/nihss')
  await expect(page.getByRole('heading', { name: 'NIHSS', exact: true })).toBeVisible()

  const selects = page.locator('.calculator-panel select')
  await expect(selects).toHaveCount(15)
  for (let i = 0; i < 15; i += 1) await expect(selects.nth(i)).toHaveValue('')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  for (let i = 0; i < 15; i += 1) await selects.nth(i).selectOption('0')
  await page.getByRole('button', { name: 'Рассчитать NIHSS' }).click()
  await expect(page.locator('.result-panel')).toBeVisible()
  await expect(page.locator('.score-display strong')).toHaveText('0')
  await expect(page.locator('.result-panel')).toContainText('15 из 15')

  await selects.nth(0).selectOption('1')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await page.getByRole('button', { name: 'Сбросить' }).click()
  for (let i = 0; i < 15; i += 1) await expect(selects.nth(i)).toHaveValue('')
  await expect(page.locator('.result-panel')).toHaveCount(0)
})
