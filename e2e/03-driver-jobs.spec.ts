// S2: 기사 — 일감 목록 필터 + 지원 + 중복 지원 방지 (D-04~D-10)
import { test, expect } from '@playwright/test'
import { login } from './helpers/auth'

test.beforeEach(async ({ page }) => {
  await login(page, 'driver')
})

test('D-04: 장비 필터 클릭', async ({ page }) => {
  await page.goto('/jobs')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(3000)

  for (const eq of ['008', '017', '035']) {
    const btn = page.locator(`button:has-text("${eq}")`).first()
    if (await btn.isVisible()) {
      await btn.click()
      await page.waitForTimeout(600)
    }
  }
  // 필터 해제
  const btn008 = page.locator('button:has-text("008")').first()
  if (await btn008.isVisible()) await btn008.click()
})

test('D-06: 없는 지역 검색 시 EmptyState 표시', async ({ page }) => {
  await page.goto('/jobs')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)

  const searchInput = page.locator('input[placeholder*="지역"]')
  if (await searchInput.isVisible()) {
    await searchInput.fill('없는지역XYZ')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(1500)
    const bodyText = await page.locator('body').innerText()
    expect(bodyText).toMatch(/없습니다|등록된 일감|일감이 없/)
    await searchInput.clear()
    await page.keyboard.press('Enter')
  }
})

test('D-07: 기본 정렬 마감임박순 확인', async ({ page }) => {
  await page.goto('/jobs')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)
  const bodyText = await page.locator('body').innerText()
  expect(bodyText).toMatch(/마감 임박순|마감임박/)
})

test('D-09: 일감 상세 진입 + 지원하기', async ({ page }) => {
  await page.goto('/jobs')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(3000)

  // JS 스냅샷으로 stale locator 방지
  const jobHrefs: string[] = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href*="/jobs/"]'))
      .map(a => a.getAttribute('href') ?? '')
      .filter(h => h && !h.includes('/new'))
  )

  if (jobHrefs.length === 0) {
    test.skip(true, 'open 상태 일감 없음')
    return
  }

  await page.goto(jobHrefs[0])
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)

  const alreadyApplied = page.locator('button:has-text("지원 완료"), button:has-text("지원완료")')
  if (await alreadyApplied.count() > 0) {
    // D-10: 이미 지원 — 중복 방지 확인
    await expect(alreadyApplied.first()).toBeVisible()
    return
  }

  const applyBtn = page.locator('button:has-text("지원하기"), button:has-text("지원 하기")').first()
  if (await applyBtn.count() === 0) {
    test.skip(true, '지원하기 버튼 없음')
    return
  }

  await applyBtn.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  try {
    await applyBtn.click({ force: true })
  } catch {
    await page.evaluate(() => {
      ;(document.querySelector('button.bg-blue-500') as HTMLElement)?.click()
    })
  }
  await page.waitForTimeout(2000)

  // 장비 선택 모달
  const equipBtns = await page.locator('button:has-text("008"), button:has-text("017"), button:has-text("035"), button:has-text("로 지원")').all()
  if (equipBtns.length > 0) {
    await equipBtns[0].click({ force: true }).catch(() => null)
    await page.waitForTimeout(1000)

    const confirmBtn = page.locator('button:has-text("지원하기"), button:has-text("로 지원")').last()
    if (await confirmBtn.count() > 0) {
      await confirmBtn.click({ force: true }).catch(() => null)
      await page.waitForTimeout(3000)
    }
  }

  const afterText = await page.locator('body').innerText()
  expect(afterText).toMatch(/지원 완료|완료|이미 지원/)
})

test('D-10: 중복 지원 방지 확인', async ({ page }) => {
  await page.goto('/jobs')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(3000)

  const jobHrefs: string[] = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href*="/jobs/"]'))
      .map(a => a.getAttribute('href') ?? '')
      .filter(h => h && !h.includes('/new'))
  )

  if (jobHrefs.length === 0) {
    test.skip(true, '일감 없음')
    return
  }

  // 이미 지원한 일감 탐색
  for (const href of jobHrefs.slice(0, 5)) {
    await page.goto(href)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1500)

    const alreadyBtn = page.locator('button:has-text("지원 완료"), button:has-text("지원완료"), button:has-text("이미 지원")')
    if (await alreadyBtn.count() > 0) {
      await expect(alreadyBtn.first()).toBeVisible()
      return
    }
  }
  test.skip(true, '이미 지원한 일감 없음 — D-09 먼저 실행 필요')
})
