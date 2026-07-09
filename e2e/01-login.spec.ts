// S0: 로그인 플로우
import { test, expect } from '@playwright/test'
import { login } from './helpers/auth'

test('소장 로그인 후 /jobs 랜딩', async ({ page }) => {
  const success = await login(page, 'manager')
  expect(success).toBe(true)
  expect(page.url()).toContain('/jobs')
})

test('기사 로그인 후 /jobs 랜딩', async ({ page }) => {
  const success = await login(page, 'driver')
  expect(success).toBe(true)
  expect(page.url()).toContain('/jobs')
})

test('어드민 로그인 후 /jobs 랜딩', async ({ page }) => {
  const success = await login(page, 'admin')
  expect(success).toBe(true)
  expect(page.url()).toContain('/jobs')
})

test('잘못된 비밀번호 입력 시 에러 메시지 표시', async ({ page }) => {
  await page.goto('/login')
  await page.fill('input[type="email"]', 'wrong@example.com')
  await page.fill('input[type="password"]', 'wrongpassword')
  await page.click('button:has-text("로그인")')
  await expect(page.locator('text=이메일 또는 비밀번호가 올바르지 않습니다')).toBeVisible({ timeout: 5000 })
})
