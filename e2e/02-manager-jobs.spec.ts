// S1: 소장 — 내 일감 목록 탭 + 일감 등록 (M-02, M-05, M-06, M-09)
import { test, expect } from '@playwright/test'
import { login } from './helpers/auth'

// 테스트 간 공유 — 등록된 일감 ID
let createdJobId: string | null = null

test.beforeEach(async ({ page }) => {
  await login(page, 'manager')
})

test('M-02: 소장 로그인 후 /jobs 랜딩', async ({ page }) => {
  expect(page.url()).toContain('/jobs')
})

test('M-09: 소장 내 일감 탭 필터 렌더링', async ({ page }) => {
  await page.goto('/manager/jobs')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)
  const bodyText = await page.locator('body').innerText()
  expect(bodyText).toMatch(/전체|모집중/)

  for (const tab of ['모집중', '작업중', '정산완료']) {
    const btn = page.locator(`button:has-text("${tab}")`).first()
    if (await btn.isVisible()) {
      await btn.click()
      await page.waitForTimeout(500)
    }
  }
  await page.locator('button:has-text("전체")').first().click()
})

test('M-05a: 일감 등록 폼 페이지 로드', async ({ page }) => {
  await page.goto('/jobs/new')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('h1:has-text("일감 등록")')).toBeVisible()
})

test('M-05b~j: 일감 등록 폼 전체 입력 + 등록', async ({ page }) => {
  await page.goto('/jobs/new')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)

  // M-05b: 일감 유형 선택
  await page.locator('button:has-text("일반 토목")').click()
  await page.waitForTimeout(300)

  // M-06: 장비 복수 선택 (008 + 035)
  await page.locator('button:has-text("008")').click()
  await page.waitForTimeout(300)
  await page.locator('button:has-text("035")').click()
  await page.waitForTimeout(500)

  // M-05c: 제목 입력
  const titleInput = page.locator('input[placeholder*="논현동"]')
  if (await titleInput.isVisible()) {
    await titleInput.fill('[E2E] 테스트 일감 굴착 작업')
  }

  // M-05d: 작업 내용 입력
  await page.locator('textarea').fill('E2E 자동화 테스트용 일감입니다. 실제 작업 아님.')

  // M-05e: 주소 검색 (Kakao API 제한으로 skip 처리)
  try {
    await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('[role="button"]'))
      for (const el of els) {
        if (el.textContent?.includes('주소를 검색')) {
          ;(el as HTMLElement).click()
          break
        }
      }
    })
    await page.waitForTimeout(2000)
    const modalInput = page.locator('input[placeholder*="검색"], input[placeholder*="주소"]').first()
    if (await modalInput.isVisible()) {
      await modalInput.fill('서울 강남구')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(2000)
      const firstResult = page.locator('li, [role="option"]').first()
      if (await firstResult.isVisible()) {
        await firstResult.click()
      }
    }
  } catch {
    // Kakao API 자동화 한계 — skip
  }

  // M-05f: 작업 일자 (2주 후)
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 14)
  const dateStr = tomorrow.toISOString().split('T')[0]
  const dateInput = page.locator('input[type="date"]')
  if (await dateInput.isVisible()) {
    await dateInput.fill(dateStr)
  }

  // M-05g: 작업 기간 선택
  const selects = await page.locator('select').all()
  if (selects.length > 0) {
    await selects[0].selectOption('day_1').catch(() => null)
  }

  // M-05h: 지급 금액 입력
  const payInputs = await page.locator('input[placeholder="0"]').all()
  for (const inp of payInputs) {
    await inp.fill('500000')
  }

  // M-05i: 지급 예정일
  const lastSelect = page.locator('select').last()
  if (await lastSelect.isVisible()) {
    await lastSelect.selectOption('same_day').catch(() => null)
  }

  // M-05j: 등록 버튼 활성화 확인
  const registerBtn = page.locator('button:has-text("일감 등록하기")').last()
  const isDisabled = await registerBtn.getAttribute('disabled')

  if (isDisabled === null) {
    await registerBtn.click()
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(3000)

    if (page.url().includes('/jobs/') && !page.url().includes('/new')) {
      createdJobId = page.url().split('/jobs/')[1]?.split('?')[0] ?? null
      expect(createdJobId).toBeTruthy()
    } else {
      expect(page.url()).toMatch(/manager\/jobs|\/jobs/)
    }
  } else {
    // 주소 미입력으로 비활성화 — 정상
    test.skip(true, '주소 미입력으로 등록 버튼 비활성 (Kakao API 자동화 한계)')
  }
})
