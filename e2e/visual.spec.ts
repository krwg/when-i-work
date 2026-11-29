import { test, expect } from '@playwright/test'

test.describe('visual snapshots', () => {
  test('status card', async ({ page }) => {
    await page.goto('/?lang=en&date=2026-12-01')
    const card = page.locator('.status-card')
    await expect(card).toBeVisible()
    await expect(card).toHaveScreenshot('status-card.png', {
      animations: 'disabled',
      maxDiffPixelRatio: 0.02,
    })
  })

  test('december month grid', async ({ page }) => {
    await page.goto('/?lang=en&date=2026-12-01')
    await page.getByRole('tab', { name: 'Month' }).click()
    const grid = page.locator('.month-wrap')
    await expect(grid).toBeVisible()
    await expect(grid).toHaveScreenshot('december-grid.png', {
      animations: 'disabled',
      maxDiffPixelRatio: 0.03,
    })
  })
})
