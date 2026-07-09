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
  await page.fill('input[type="email"]', email)
  await page.fill('input[type="password"]', password)
  await page.click('button:has-text("로그인")')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2000)
  return !page.url().includes('/login')
}
