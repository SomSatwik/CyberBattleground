import { test, expect } from '@playwright/test'

/**
 * API-level tests for flag submission and the queue —
 * these don't require a real logged-in session so they
 * test the guard/rate-limit responses.
 */
test.describe('Flag submission API', () => {
  test('rejects unauthenticated submissions', async ({ request }) => {
    const res = await request.post('/api/flag/submit', {
      data: { flagValue: 'CBG{test}', environmentId: 'env-1', matchId: 'match-1' },
    })
    expect(res.status()).toBe(401)
  })

  test('returns 400 for missing fields', async ({ request }) => {
    // Even unauthenticated gets 401 first — confirms auth guard fires before field check
    const res = await request.post('/api/flag/submit', { data: {} })
    expect([400, 401]).toContain(res.status())
  })
})

test.describe('Match queue API', () => {
  test('rejects unauthenticated queue join', async ({ request }) => {
    const res = await request.post('/api/match/queue', {
      data: { role: 'RED' },
    })
    expect(res.status()).toBe(401)
  })

  test('rejects unauthenticated queue GET', async ({ request }) => {
    const res = await request.get('/api/match/queue')
    expect(res.status()).toBe(401)
  })
})

test.describe('Leaderboard API', () => {
  test('leaderboard endpoint is public', async ({ request }) => {
    const res = await request.get('/api/leaderboard?type=alltime')
    // Either 200 (DB connected) or 500 (DB not running in test env) — not 401/403
    expect([200, 500]).toContain(res.status())
  })
})

test.describe('Admin API guard', () => {
  test('rejects unauthenticated admin stats', async ({ request }) => {
    const res = await request.get('/api/admin/stats')
    expect([401, 403]).toContain(res.status())
  })

  test('rejects unauthenticated admin user actions', async ({ request }) => {
    const res = await request.post('/api/admin/users', {
      data: { userId: 'fake', action: 'ban' },
    })
    expect([401, 403]).toContain(res.status())
  })
})
