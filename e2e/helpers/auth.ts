import { Page } from '@playwright/test'

// Python 버전과 동일한 테스트 계정 (환경변수 우선, 없으면 기본값)
export const ACCOUNTS = {
  manager: {
    email: process.env.E2E_MANAGER_EMAIL ?? 'manager1234@naver.com',
    password: process.env.E2E_MANAGER_PASSWORD ?? 'manager1234!',
  },
  driver: {
    email: process.env.E2E_DRIVER_EMAIL ?? 'test@naver.com',
    password: process.env.E2E_DRIVER_PASSWORD ?? 'test1234!',
  },
  driver2: {
    email: process.env.E2E_DRIVER2_EMAIL ?? 'test2@naver.com',
    password: process.env.E2E_DRIVER2_PASSWORD ?? 'test1234!',
  },
  admin: {
    email: process.env.E2E_ADMIN_EMAIL ?? 'admin1234@naver.com',
    password: process.env.E2E_ADMIN_PASSWORD ?? 'admin1234!',
  },
}

export async function login(page: Page, role: keyof typeof ACCOUNTS) {
  const { email, password } = ACCOUNTS[role]
  await page.goto('/login')
  await page.waitForLoadState('networkidle')

  // 자동완성 오버라이드 방지: 클릭 후 전체 선택 → 직접 타이핑
  const emailInput = page.locator('input[type="email"]')
  await emailInput.click({ clickCount: 3 })
  await emailInput.pressSequentially(email, { delay: 30 })

  const passwordInput = page.locator('input[type="password"]')
  await passwordInput.click({ clickCount: 3 })
  await passwordInput.pressSequentially(password, { delay: 30 })

  await page.click('button:has-text("로그인")')

  // URL이 /login에서 벗어날 때까지 명시적으로 대기 (타이밍 버그 방지)
  try {
    await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 10_000 })
    return true
  } catch {
    return false
  }
}
