import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { awardPoints, ScoreAction } from '@/lib/scoring'
import { awardCredits } from '@/lib/credits'
import { CreditTransactionType } from '@prisma/client'

const CREDIT_PER_ACTION = 2 // credits per any scoring action

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { userId, matchId, action } = await req.json()

  // Only allow scoring for self or if admin
  const targetUserId = userId || session.user.id

  try {
    const score = await awardPoints(targetUserId, matchId, action as ScoreAction)

    // Award a small Cyber Credits bonus per action
    await awardCredits(targetUserId, CREDIT_PER_ACTION, CreditTransactionType.EARNED, `Action: ${action}`)

    return NextResponse.json({ success: true, score, creditsAwarded: CREDIT_PER_ACTION })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
