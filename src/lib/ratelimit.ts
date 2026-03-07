import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

/**
 * Creates a reusable Upstash rate limiter.
 *
 * Falls back to a no-op limiter if UPSTASH env vars are not set so the app
 * still works locally without Upstash configured.
 */
function createLimiter(requests: number, window: `${number} s` | `${number} m` | `${number} h`) {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    // No-op limiter — always passes (local dev without Upstash)
    return {
      limit: async (_id: string) => ({ success: true, limit: requests, remaining: requests, reset: 0 }),
    }
  }

  return new Ratelimit({
    redis: new Redis({
      url:   process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    }),
    limiter: Ratelimit.slidingWindow(requests, window),
    analytics: true,
  })
}

/**
 * Pre-built limiters per route type.
 *
 * Flag submit:   5  attempts per minute per user
 * Match queue:   10 joins per minute per user
 * Score update:  30 per minute per user (server-to-server usually, but guard anyway)
 * General API:   60 per minute per IP
 */
export const flagLimiter   = createLimiter(5,  '1 m')
export const queueLimiter  = createLimiter(10, '1 m')
export const scoreLimiter  = createLimiter(30, '1 m')
export const generalLimiter = createLimiter(60, '1 m')

/**
 * Helper — call inside any API route handler.
 *
 * @example
 * const limited = await rateLimit(flagLimiter, userId)
 * if (limited) return limited  // NextResponse with 429
 */
export async function rateLimit(
  limiter: ReturnType<typeof createLimiter>,
  identifier: string
): Promise<Response | null> {
  const { success, limit, remaining, reset } = await limiter.limit(identifier)
  if (!success) {
    return new Response(
      JSON.stringify({ error: 'Too many requests. Slow down, operator.' }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'X-RateLimit-Limit':     String(limit),
          'X-RateLimit-Remaining': String(remaining),
          'X-RateLimit-Reset':     String(reset),
          'Retry-After':           String(Math.ceil((reset - Date.now()) / 1000)),
        },
      }
    )
  }
  return null
}
