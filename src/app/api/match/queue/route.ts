import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { joinQueue, leaveQueue, getQueueSize, getQueuePosition, tryFormMatch } from '@/lib/matchmaker'
import { queueLimiter, rateLimit } from '@/lib/ratelimit'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Rate limit: 10 queue joins per minute
  const limited = await rateLimit(queueLimiter, `queue:${session.user.id}`)
  if (limited) return limited

  const { role, environment } = await req.json()

  await joinQueue({
    userId: session.user.id,
    role: role || session.user.role || 'AUTO',
    rankTier: session.user.rankTier || 'ROOKIE',
    environment: environment || 'RANDOM',
    queuedAt: Date.now(),
  })

  const queueSize = await getQueueSize()
  const position  = await getQueuePosition(session.user.id)

  // Attempt to form a match whenever someone joins
  let matchId: string | null = null
  if (queueSize >= 6) {
    matchId = await tryFormMatch()
  }

  return NextResponse.json({ queued: true, position, queueSize, matchId })
}

export async function DELETE() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await leaveQueue(session.user.id)
  return NextResponse.json({ left: true })
}

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [size, position] = await Promise.all([
    getQueueSize(),
    getQueuePosition(session.user.id),
  ])

  return NextResponse.json({
    inQueue: position > 0,
    position,
    queueSize: size,
    estimatedWaitSeconds: position * 30, // rough estimate
  })
}
