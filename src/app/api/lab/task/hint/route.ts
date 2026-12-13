import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { revealTaskHint } from '@/lib/lab'
import { generalLimiter, rateLimit } from '@/lib/ratelimit'

/**
 * POST /api/lab/task/hint
 * Body: { sessionId, taskId }
 * Unlocks and returns the optional hint for a room task.
 */
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const limited = await rateLimit(generalLimiter, `taskhint:${session.user.id}`)
  if (limited) return limited

  const { sessionId, taskId } = await req.json()
  if (!sessionId || !taskId) {
    return NextResponse.json({ error: 'sessionId and taskId required' }, { status: 400 })
  }

  try {
    const result = await revealTaskHint(sessionId, session.user.id, taskId)
    return NextResponse.json(result)
  } catch (err: any) {
    const status = err.message?.includes('Insufficient credits') ? 402 : 400
    return NextResponse.json({ error: err.message ?? 'Failed to unlock hint' }, { status })
  }
}
