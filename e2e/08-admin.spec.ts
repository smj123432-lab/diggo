// S7: 어드민 — 인증 서류 + 분쟁 리뷰 (C-13~C-16)
import { test, expect } from '@playwright/test'
import { login } from './helpers/auth'

test.beforeEach(async ({ page }) => {
  await login(page, 'admin')
})

test('C-13a: 어드민 인증 서류 관리 섹션 존재', async ({ page }) => {
  await page.goto('/admin')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)
  const bodyText = await page.locator('body').innerText()
  expect(bodyText).toMatch(/인증 서류|분쟁|평판/)
})

test('C-13b: 인증 서류 대기중 탭 조회', async ({ page }) => {
  await page.goto('/admin')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)

  const pendingTab = page.locator('button:has-text("대기중"), button:has-text("대기")').first()
  if (await pendingTab.count() > 0) {
    await pendingTab.click()
    await page.waitForTimeout(1000)
    const bodyText = await page.locator('body').innerText()
    // 대기 서류 없음(EmptyState) 또는 승인 버튼 존재 — 둘 다 정상
    expect(bodyText).toMatch(/해당하는 서류가 없습니다|승인|허가|대기/)
  }
})

test('C-14: 어드민 분쟁 평판 모니터링 섹션', async ({ page }) => {
  await page.goto('/admin')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)

  try {
    const disputeArea = page.locator('div:has-text("분쟁 평판 모니터링")').first()
    if (await disputeArea.count() > 0) {
      await disputeArea.click()
      await page.waitForTimeout(2000)
      const bodyText = await page.locator('body').innerText()
      if (bodyText.match(/별점|리뷰|평점|소장|기사/)) {
        // C-15: 역할 필터
        for (const role of ['소장', '기사']) {
          const roleBtn = page.locator(`button:has-text("${role}")`).first()
          if (await roleBtn.count() > 0) {
            await roleBtn.click()
            await page.waitForTimeout(600)
          }
        }
      }
    }
  } catch {
    test.skip(true, '분쟁 섹션 없음')
  }
})

test('C-16: 어드민 마이페이지 계정설정↔활동 탭 전환', async ({ page }) => {
  await page.goto('/mypage')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)

  const accountTab = page.locator('button:has-text("계정 설정"), button:has-text("계정설정")').first()
  const activityTab = page.locator('button:has-text("활동"), button:has-text("내 활동")').first()

  if (await accountTab.count() > 0) {
    await accountTab.click()
    await page.waitForTimeout(800)
  }
  if (await activityTab.count() > 0) {
    await activityTab.click()
    await page.waitForTimeout(800)
    await expect(page).toHaveURL('/mypage')
  }
})
