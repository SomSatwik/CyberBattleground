import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { submitTaskAnswer } from '@/lib/lab'
import { checkAchievements, type AchievementSlug } from '@/lib/achievements'
import { flagLimiter, rateLimit } from '@/lib/ratelimit'

/**
 * POST /api/lab/task/answer
 * Body: { sessionId, taskId, questionId?, answer? }
 * Server-side SHA-256 verification for TryHackMe-style task questions.
 */
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const limited = await rateLimit(flagLimiter, `taskans:${session.user.id}`)
  if (limited) return limited

  const { sessionId, taskId, questionId, answer } = await req.json()
  if (!sessionId || !taskId) {
    return NextResponse.json({ error: 'sessionId and taskId required' }, { status: 400 })
  }

  try {
    const result = await submitTaskAnswer({
      sessionId,
      userId: session.user.id,
      taskId,
      questionId,
      answer,
    })

    if (result.correct && !result.alreadyCompleted) {
      const event = result.roomCompleted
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

      const newAchievements: AchievementSlug[] = await checkAchievements(event).catch(() => [])
      if (result.rankedUp) {
        const rankAch = await checkAchievements({
          type: 'RANK_UP',
          userId: session.user.id,
        }).catch(() => [] as AchievementSlug[])
        newAchievements.push(...rankAch)
      }

      return NextResponse.json({ ...result, newAchievements })
    }

    return NextResponse.json(result, { status: result.correct ? 200 : 400 })
  } catch (err: any) {
    console.error('[lab/task/answer]', err)
    return NextResponse.json({ error: err.message ?? 'Server error' }, { status: 500 })
  }
}
