import { expect, test } from '@playwright/test'

test('NEWS2: blank start, complete zero score, incomplete-data handling and red-parameter trigger', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/news2')
  await expect(page.getByRole('heading', { name: 'NEWS2', exact: true })).toBeVisible()

  const panel = page.locator('.calculator-panel')
  const numbers = panel.locator('input[type="number"]')
  const selects = panel.locator('select')
  await expect(numbers).toHaveCount(5)
  // Three core selectors plus the initially visible missing-data reason selector.
  await expect(selects).toHaveCount(4)
  for (let i = 0; i < 5; i += 1) await expect(numbers.nth(i)).toHaveValue('')
  for (let i = 0; i < 4; i += 1) await expect(selects.nth(i)).toHaveValue('')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  // Complete normal observations: all seven NEWS2 criteria score zero.
  await numbers.nth(0).fill('12')
  await numbers.nth(1).fill('98')
  await numbers.nth(2).fill('120')
  await numbers.nth(3).fill('80')
  await numbers.nth(4).fill('37.0')
  await selects.nth(0).selectOption('1')
  await selects.nth(1).selectOption('no')
  await selects.nth(2).selectOption('alert')
  await page.getByRole('button', { name: 'Рассчитать NEWS2' }).click()
  await expect(page.locator('.result-panel')).toBeVisible()
  await expect(page.locator('.score-display strong')).toHaveText('0')
  await expect(page.locator('.result-panel')).toContainText('0 баллов · рутинный мониторинг')

  // A single red parameter is a trigger even when the total remains below 5.
  await numbers.nth(0).fill('8')
  await expect(page.locator('.result-panel')).toHaveCount(0)
  await page.getByRole('button', { name: 'Рассчитать NEWS2' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('3')
  await expect(page.locator('.result-panel')).toContainText('Есть критическое отклонение по одному параметру')

  // Missing observations must be explicitly classified; the partial score is not treated as complete.
  await numbers.nth(0).fill('12')
  await numbers.nth(4).fill('')
  const missingReason = panel.locator('select').nth(3)
  await expect(missingReason).toBeVisible()
  await missingReason.selectOption('equipment-unavailable')
  await page.getByRole('button', { name: 'Рассчитать NEWS2' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('0')
  await expect(page.locator('.result-panel')).toContainText('Неполный NEWS2')
  await expect(page.locator('.result-panel')).toContainText('Температура')

  await page.getByRole('button', { name: 'Сбросить' }).click()
  for (let i = 0; i < 5; i += 1) await expect(numbers.nth(i)).toHaveValue('')
  for (let i = 0; i < 4; i += 1) await expect(selects.nth(i)).toHaveValue('')
  await expect(page.locator('.result-panel')).toHaveCount(0)
})

test('SOFA-1: blank start, complete normal score, platelet threshold and reset', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/sofa')
  await expect(page.getByRole('heading', { name: 'SOFA', exact: true })).toBeVisible()

  const panel = page.locator('.calculator-panel')
  const numbers = panel.locator('input[type="number"]')
  const selects = panel.locator('select')
  await expect(numbers).toHaveCount(8)
  await expect(selects).toHaveCount(3)
  for (let i = 0; i < 8; i += 1) await expect(numbers.nth(i)).toHaveValue('')
  for (let i = 0; i < 3; i += 1) await expect(selects.nth(i)).toHaveValue('')
  await expect(panel.locator('input[type="checkbox"]')).toHaveCount(0)
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await numbers.nth(0).fill('400') // PaO2
  await numbers.nth(1).fill('21') // FiO2 (%)
  await numbers.nth(2).fill('150') // Platelets
  await numbers.nth(3).fill('19') // Bilirubin
  await numbers.nth(4).fill('70') // MAP
  await selects.nth(0).selectOption('no') // Respiratory support
  await selects.nth(1).selectOption('none') // Vasoactive drugs
  await selects.nth(2).selectOption('15') // GCS
  await numbers.nth(5).fill('100') // Creatinine; urine output is optional

  await page.getByRole('button', { name: 'Рассчитать SOFA' }).click()
  await expect(page.locator('.result-panel')).toBeVisible()
  await expect(page.locator('.score-display strong')).toHaveText('0')
  await expect(page.locator('.result-panel')).toContainText('Все компоненты оценены')

  // Platelets <150 ×10⁹/L score one point; changing an input invalidates the displayed result.
  await numbers.nth(2).fill('149')
  await expect(page.locator('.result-panel')).toHaveCount(0)
  await page.getByRole('button', { name: 'Рассчитать SOFA' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('1')
  await expect(page.locator('.result-panel')).toContainText('Тромбоциты: 149')

  await page.getByRole('button', { name: 'Сбросить' }).click()
  for (let i = 0; i < 8; i += 1) await expect(numbers.nth(i)).toHaveValue('')
  for (let i = 0; i < 3; i += 1) await expect(selects.nth(i)).toHaveValue('')
  await expect(page.locator('.result-panel')).toHaveCount(0)
})

test('GCS: blank start, full score, NT component and reset', async ({ page }) => {
  await page.goto('/medcalc-pro-next/calculators/gcs')
  await expect(page.getByRole('heading', { name: 'GCS', exact: true })).toBeVisible()

  const selects = page.locator('.calculator-panel select')
  await expect(selects).toHaveCount(3)
  for (let i = 0; i < 3; i += 1) await expect(selects.nth(i)).toHaveValue('')
  await expect(page.locator('.result-panel')).toHaveCount(0)

  await selects.nth(0).selectOption('4')
  await selects.nth(1).selectOption('5')
  await selects.nth(2).selectOption('6')
  await page.getByRole('button', { name: 'Рассчитать GCS' }).click()
  await expect(page.locator('.result-panel')).toBeVisible()
  await expect(page.locator('.score-display strong')).toHaveText('15')
  await expect(page.locator('.result-panel')).toContainText('E4 V5 M6')

  // An untestable component must not be substituted with a numeric score or included in a total.
  await selects.nth(1).selectOption('NT')
  await expect(page.locator('.result-panel')).toHaveCount(0)
  await page.getByRole('button', { name: 'Рассчитать GCS' }).click()
  await expect(page.locator('.score-display strong')).toHaveText('NT')
  await expect(page.locator('.result-panel')).toContainText('общий балл не рассчитывается')
  await expect(page.locator('.result-panel')).toContainText('VNT')

  await page.getByRole('button', { name: 'Сбросить' }).click()
  for (let i = 0; i < 3; i += 1) await expect(selects.nth(i)).toHaveValue('')
  await expect(page.locator('.result-panel')).toHaveCount(0)
})