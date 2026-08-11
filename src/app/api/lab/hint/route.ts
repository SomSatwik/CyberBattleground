import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { awardCredits } from '@/lib/credits'
import { CreditTransactionType } from '@prisma/client'
import { generalLimiter, rateLimit } from '@/lib/ratelimit'

/**
 * POST /api/lab/hint
 * Body: { sessionId, hintId }
 * Reveals a hint for a session. Deducts credits. Returns hint text.
 */
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const limited = await rateLimit(generalLimiter, `hint:${session.user.id}`)
  if (limited) return limited

  const { sessionId, hintId } = await req.json()
  if (!sessionId || !hintId) {
    return NextResponse.json({ error: 'sessionId and hintId required' }, { status: 400 })
  }

  // Verify session ownership
  const labSession = await db.challengeSession.findFirst({
    where: { id: sessionId, userId: session.user.id, status: 'ACTIVE' },
    select: { id: true },
  })
  if (!labSession) return NextResponse.json({ error: 'Session not found or not active' }, { status: 404 })

  // Check if already purchased
  const existing = await db.hintUsage.findUnique({
    where: { sessionId_hintId: { sessionId, hintId } },
    include: { hint: true },
  })
  if (existing) {
    // Already purchased — return it for free
    return NextResponse.json({ text: existing.hint.text, alreadyPurchased: true, creditCost: 0 })
  }

  // Get hint details
  const hint = await db.hint.findFirst({
    where: {
      id: hintId,
      challenge: { sessions: { some: { id: sessionId } } },
    },
  })
  if (!hint) return NextResponse.json({ error: 'Hint not found' }, { status: 404 })

  // Deduct credits
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { cyberCredits: true },
  })
  if (!user || user.cyberCredits < hint.creditCost) {
    return NextResponse.json({
      error: `Insufficient credits. Need ${hint.creditCost}, have ${user?.cyberCredits ?? 0}.`,
    }, { status: 402 })
  }

  // Atomic: deduct credits + record usage
  await Promise.all([
    db.user.update({
      where: { id: session.user.id },
      data: { cyberCredits: { decrement: hint.creditCost } },
    }),
    db.hintUsage.create({
      data: { sessionId, hintId, creditCost: hint.creditCost },
    }),
    db.challengeSession.update({
      where: { id: sessionId },
      data: { hintsUsedCount: { increment: 1 } },
    }),
  ])

  return NextResponse.json({ text: hint.text, creditCost: hint.creditCost, alreadyPurchased: false })
}
