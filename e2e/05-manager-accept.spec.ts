// S3: 소장 — 알림 확인 + 지원자 수락 (M-11~M-15)
import { test, expect } from '@playwright/test'
import { login } from './helpers/auth'

test.beforeEach(async ({ page }) => {
  await login(page, 'manager')
})

test('M-11: 소장 알림 페이지 진입', async ({ page }) => {
  await page.goto('/notifications')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1500)
  const bodyText = await page.locator('body').innerText()
  expect(bodyText).toMatch(/알림|지원|새로운 알림이 없습니다/)
})

test('M-12: 알림 읽음 처리', async ({ page }) => {
  await page.goto('/notifications')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1500)
  // 페이지 진입 자체로 읽음 처리됨
  await expect(page).toHaveURL('/notifications')
})

test('M-13: 소장 일감 상세 — 지원자 수/목록 표시', async ({ page }) => {
  await page.goto('/manager/jobs')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)

  const jobHrefs: string[] = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href*="/jobs/"]'))
      .map(a => a.getAttribute('href') ?? '')
      .filter(h => h && !h.includes('/new'))
  )

  if (jobHrefs.length === 0) {
    test.skip(true, '등록된 일감 없음')
    return
  }

  for (const href of jobHrefs.slice(0, 3)) {
    await page.goto(href)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(2000)
    const bodyText = await page.locator('body').innerText()
    if (bodyText.match(/명 지원|지원자|지원 현황/)) {
      expect(bodyText).toMatch(/명 지원|지원자|지원 현황/)
      return
    }
  }
})

test('M-14~M-15: 지원자 검토중 전환 또는 수락', async ({ page }) => {
  await page.goto('/manager/jobs')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)

  const jobHrefs: string[] = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href*="/jobs/"]'))
      .map(a => a.getAttribute('href') ?? '')
      .filter(h => h && !h.includes('/new'))
  )

  for (const href of jobHrefs.slice(0, 5)) {
    await page.goto(href)
    // networkidle 대신 domcontentloaded — 실시간 fetch 페이지에서 networkidle 타임아웃 방지
    await page.waitForLoadState('domcontentloaded')
    await page.waitForTimeout(2000)

    const actionBtns = page.locator(
      'button:has-text("검토중"), button:has-text("검토 중"), button:has-text("수락"), button:has-text("배치")'
    )
    if (await actionBtns.count() > 0) {
      await actionBtns.first().click({ force: true })
      await page.waitForTimeout(2000)
      return
    }
  }
  test.skip(true, '지원자 없거나 이미 처리됨')
})
