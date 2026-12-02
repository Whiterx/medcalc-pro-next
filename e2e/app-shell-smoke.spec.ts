import { expect, test } from '@playwright/test'

test('catalog search finds clinical tools by Russian terms and clears', async ({ page }) => {
  await page.goto('/medcalc-pro-next/')
  const search = page.getByRole('searchbox', { name: 'Поиск медицинских калькуляторов' })
  await search.fill('ТЭЛА')

  await expect(page.getByText('Wells Score — ТЭЛА', { exact: true })).toBeVisible()
  await expect(page.locator('.search-count')).toContainText('из 49')

  await page.getByRole('button', { name: 'Очистить' }).click()
  await expect(search).toHaveValue('')
  await expect(page.locator('.category-grid')).toBeVisible()
})

test('theme preference persists after reload', async ({ page }) => {
  await page.goto('/medcalc-pro-next/')
  await page.getByRole('button', { name: 'Включить тёмную тему' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect.poll(() => page.evaluate(() => localStorage.getItem('medcalc-theme'))).toBe('dark')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: 'Включить светлую тему' })).toBeVisible()
})

test('clinical results are not persisted across reloads', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/curb-65')
  const fields = page.locator('.calculator-panel input[type="number"]')
  await fields.nth(0).fill('67')
  await fields.nth(1).fill('8.2')
  await fields.nth(2).fill('32')
  await fields.nth(3).fill('88')
  await fields.nth(4).fill('58')
  await page.getByRole('button', { name: 'Рассчитать CURB-65' }).click()
  await expect(page.locator('.result-panel')).toBeVisible()

  const persisted = await page.evaluate(() => ({
    history: localStorage.getItem('medcalc-pro-calculation-history'),
    basket: localStorage.getItem('medcalc-pro-risk-basket'),
  }))
  expect(persisted).toEqual({ history: null, basket: null })

  await page.reload()
  await expect(page.locator('.result-panel')).toHaveCount(0)
  const afterReload = await page.evaluate(() => ({
    history: localStorage.getItem('medcalc-pro-calculation-history'),
    basket: localStorage.getItem('medcalc-pro-risk-basket'),
  }))
  expect(afterReload).toEqual({ history: null, basket: null })
})
