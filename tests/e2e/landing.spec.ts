import { test, expect } from '@playwright/test'

test.describe('Landing page', () => {
  test('loads with correct title', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/CYBERBATTLEGROUND/i)
  })

  test('shows hero section with glitch title', async ({ page }) => {
    await page.goto('/')
    const hero = page.locator('h1').first()
    await expect(hero).toBeVisible()
    await expect(hero).toContainText(/CYBERBATTLEGROUND/i)
  })

  test('pricing shows Coming Soon', async ({ page }) => {
    await page.goto('/#pricing')
    await expect(page.locator('text=COMING SOON').or(page.locator('text=MONETIZATION'))).toBeVisible()
  })

  test('navbar links are present', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('a[href="#pricing"]').or(page.locator('nav'))).toBeVisible()
  })
})

test.describe('Login page', () => {
  test('loads login page', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('text=AUTHENTICATION REQUIRED').or(page.locator('text=GitHub'))).toBeVisible()
  })

  test('has GitHub sign-in button', async ({ page }) => {
    await page.goto('/login')
    const btn = page.locator('button', { hasText: /github/i })
    await expect(btn).toBeVisible()
  })

  test('no Google button present', async ({ page }) => {
    await page.goto('/login')
    const googleBtn = page.locator('button', { hasText: /google/i })
    await expect(googleBtn).not.toBeVisible()
  })
})

test.describe('Protected routes redirect', () => {
  test('/admin redirects unauthenticated users', async ({ page }) => {
    await page.goto('/admin')
    // Should redirect to login or home (not show admin content)
    await expect(page).not.toHaveURL(/\/admin$/)
  })

  test('/arena/test redirects unauthenticated users', async ({ page }) => {
    await page.goto('/arena/test-match-id')
    await expect(page).not.toHaveURL(/\/arena\//)
  })
})

test.describe('Practice page', () => {
  test('loads practice page', async ({ page }) => {
    await page.goto('/practice')
    await expect(page.locator('text=SOLO SANDBOX').or(page.locator('text=PRACTICE MODE'))).toBeVisible()
  })

  test('shows all three environments', async ({ page }) => {
    await page.goto('/practice')
    await expect(page.locator('text=DVWA')).toBeVisible()
    await expect(page.locator('text=Juice Shop')).toBeVisible()
    await expect(page.locator('text=WebGoat')).toBeVisible()
  })

  test('environment switching works', async ({ page }) => {
    await page.goto('/practice')
    await page.locator('text=Juice Shop').click()
    await expect(page.locator('text=OWASP Top 10').or(page.locator('text=JWT attacks'))).toBeVisible()
    await page.locator('text=WebGoat').click()
    await expect(page.locator('text=Insecure Deserialization').or(page.locator('text=Broken Auth'))).toBeVisible()
  })
})
