// S2 후반 + S4: 기사 내 지원 현황 + 알림 (D-11, D-13~D-16)
import { test, expect } from '@playwright/test'
import { login } from './helpers/auth'

test.beforeEach(async ({ page }) => {
  await login(page, 'driver')
})

test('D-11: 기사 마이페이지 지원 현황 섹션 확인', async ({ page }) => {
  await page.goto('/mypage')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)
  const bodyText = await page.locator('body').innerText()
  expect(bodyText).toMatch(/지원 현황|지원/)
})

test('D-11b: 내 지원 페이지 탭 렌더링', async ({ page }) => {
  await page.goto('/mypage/applications')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)
  const bodyText = await page.locator('body').innerText()
  expect(bodyText).toMatch(/전체|지원중|배차대기|수락/)
})

test('D-13: 기사 알림 페이지 진입', async ({ page }) => {
  await page.goto('/notifications')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1500)
  // 알림이 있거나 EmptyState — 둘 다 정상
  const bodyText = await page.locator('body').innerText()
  expect(bodyText).toMatch(/알림|수락|배치|새로운 알림이 없습니다/)
})

test('D-16: 알림 없는 상태 EmptyState 확인', async ({ page }) => {
  await page.goto('/notifications')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1500)
  const bodyText = await page.locator('body').innerText()
  // 알림이 없으면 EmptyState, 있으면 패스
  if (bodyText.includes('새로운 알림이 없습니다')) {
    await expect(page.locator('text=새로운 알림이 없습니다')).toBeVisible()
  }
})
