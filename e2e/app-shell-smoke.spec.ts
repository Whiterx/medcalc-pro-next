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

test('result history and risk basket are opt-in and clear independently', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/curb-65')
  const fields = page.locator('.calculator-panel input[type="number"]')
  await fields.nth(0).fill('67')
  await fields.nth(1).fill('8.2')
  await fields.nth(2).fill('32')
  await fields.nth(3).fill('88')
  await fields.nth(4).fill('58')
  await page.getByRole('button', { name: 'Рассчитать CURB-65' }).click()
  await expect(page.locator('.result-panel')).toBeVisible()
  const beforeSave = await page.evaluate(() => ({
    history: localStorage.getItem('medcalc-pro-calculation-history'),
    basket: localStorage.getItem('medcalc-pro-risk-basket'),
  }))
  expect(beforeSave).toEqual({ history: null, basket: null })

  await expect(page.getByRole('button', { name: 'В историю (0)' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'В корзину (0)' })).toBeVisible()
  await page.getByRole('button', { name: 'В историю (0)' }).click()
  await expect(page.getByRole('button', { name: 'В историю (1)' })).toBeVisible()
  await page.getByRole('button', { name: 'В корзину (0)' }).click()
  await expect(page.getByRole('button', { name: 'В корзину (1)' })).toBeVisible()

  const saved = await page.evaluate(() => ({
    history: JSON.parse(localStorage.getItem('medcalc-pro-calculation-history') || '[]'),
    basket: JSON.parse(localStorage.getItem('medcalc-pro-risk-basket') || '[]'),
  }))
  expect(saved.history).toHaveLength(1)
  expect(saved.basket).toHaveLength(1)
  for (const entry of [...saved.history, ...saved.basket]) {
    expect(Object.keys(entry).sort()).toEqual(['createdAt', 'id', 'interpretation', 'name', 'path', 'riskLevel', 'score'])
    expect(entry).not.toHaveProperty('age')
    expect(entry).not.toHaveProperty('urea')
    expect(entry).not.toHaveProperty('respiratoryRate')
  }

  await page.getByRole('link', { name: /Каталог инструментов/ }).click()
  await expect(page.getByRole('region', { name: 'История расчётов' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Корзина риска' })).toBeVisible()

  await page.getByRole('region', { name: 'История расчётов' }).getByRole('button', { name: 'Очистить историю' }).click()
  await expect(page.getByRole('region', { name: 'История расчётов' })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Корзина риска' })).toBeVisible()

  await page.getByRole('button', { name: 'Очистить корзину' }).click()
  await expect(page.getByRole('region', { name: 'Корзина риска' })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Недавно открытые калькуляторы' })).toBeVisible()

  await page.getByRole('region', { name: 'Недавно открытые калькуляторы' }).getByRole('button', { name: 'Очистить историю' }).click()
  await expect(page.getByRole('region', { name: 'Недавно открытые калькуляторы' })).toHaveCount(0)
})
