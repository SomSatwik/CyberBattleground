import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { awardPoints } from '@/lib/scoring'
import { awardCredits } from '@/lib/credits'
import { CreditTransactionType } from '@prisma/client'
import { flagLimiter, rateLimit } from '@/lib/ratelimit'
import crypto from 'crypto'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Rate limit: 5 flag submissions per minute per user
  const limited = await rateLimit(flagLimiter, `flag:${session.user.id}`)
  if (limited) return limited

  const { flagValue, environmentId, matchId } = await req.json()
  if (!flagValue || !environmentId || !matchId) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const hashedValue = crypto.createHash('sha256').update(flagValue).digest('hex')

  const flag = await db.flag.findFirst({
    where: { environmentId, value: hashedValue, capturedById: null },
  })

  if (!flag) {
    return NextResponse.json({ error: 'Invalid or already captured flag' }, { status: 400 })
  }

  // Mark as captured
  await db.flag.update({
    where: { id: flag.id },
    data: { capturedById: session.user.id, capturedAt: new Date() },
  })

  // Award game points
  const score = await awardPoints(session.user.id, matchId, 'capture_flag')

  // Award cyber credits for flag capture
  await awardCredits(
    session.user.id,
    8,
    CreditTransactionType.EARNED,
    `Flag captured: ${flag.displayName}`
  )

  return NextResponse.json({
    success: true,
    flagName: flag.displayName,
    points: score.points,
    creditsAwarded: 8,
  })
}
