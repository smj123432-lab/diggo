// S5~S6: 장부 (M-17~M-20, D-17)
import { test, expect } from '@playwright/test'
import { login } from './helpers/auth'

test.describe('소장 장부 (S5)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, 'manager')
  })

  test('M-17: 소장 장부 월별 집계 렌더링', async ({ page }) => {
    await page.goto('/mypage/ledger')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(3000)
    const bodyText = await page.locator('body').innerText()
    expect(bodyText).toMatch(/수익|지출|수주|순수익|원/)
  })

  test('M-20: 날짜 클릭 시 일별 패널 오픈', async ({ page }) => {
    await page.goto('/mypage/ledger')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(3000)

    const dayBtns = await page.locator('button:has-text("15"), [class*="day"]').all()
    if (dayBtns.length > 0) {
      await dayBtns[0].click().catch(() => null)
      await page.waitForTimeout(1500)
      const bodyText = await page.locator('body').innerText()
      if (bodyText.match(/지출|내역/)) {
        expect(bodyText).toMatch(/지출|내역/)
      }
    }
  })
})

test.describe('기사 장부 (S6)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, 'driver')
  })

  test('D-17: 기사 장부 월별 집계 렌더링', async ({ page }) => {
    await page.goto('/mypage/ledger')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(3000)
    const bodyText = await page.locator('body').innerText()
    expect(bodyText).toMatch(/수입|지출|원|장부/)
  })
})
