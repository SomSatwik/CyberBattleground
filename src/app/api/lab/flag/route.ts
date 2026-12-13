import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { submitLabFlag } from '@/lib/lab'
import { checkAchievements } from '@/lib/achievements'
import { flagLimiter, rateLimit } from '@/lib/ratelimit'

/**
 * POST /api/lab/flag
 * Body: { sessionId, flagValue }
 * Validates a flag submission for a solo lab session (legacy objective mode).
 * All validation is server-side. Client never sees real flag values.
 */
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Rate limit: same strict limit as match flag submission
  const limited = await rateLimit(flagLimiter, `labflag:${session.user.id}`)
  if (limited) return limited

  const { sessionId, flagValue } = await req.json()
  if (!sessionId || !flagValue) {
    return NextResponse.json({ error: 'sessionId and flagValue required' }, { status: 400 })
  }

  try {
    const result = await submitLabFlag(sessionId, session.user.id, flagValue)

    // Check achievements after a successful flag/completion
    if (result.correct) {
      const achievementEvent = result.allComplete
        ? {
            type: 'CHALLENGE_COMPLETE' as const,
            userId: session.user.id,
            metadata: { sessionId, timeTakenSec: result.timeTakenSec },
          }
        : {
            type: 'FLAG_CAPTURED' as const,
            userId: session.user.id,
            metadata: { sessionId },
          }

      const newAchievements = await checkAchievements(achievementEvent).catch(() => [])
      return NextResponse.json({ ...result, newAchievements })
    }

    return NextResponse.json(result)
  } catch (err: any) {
    console.error('[lab/flag]', err)
    return NextResponse.json({ error: err.message ?? 'Server error' }, { status: 500 })
  }
}
