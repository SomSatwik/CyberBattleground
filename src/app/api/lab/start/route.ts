import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { startLabSession } from '@/lib/lab'
import { generalLimiter, rateLimit } from '@/lib/ratelimit'

/**
 * POST /api/lab/start
 * Body: { challengeId }
 * Starts a solo lab session — spawns a Docker container for the challenge.
 */
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Rate limit: 5 lab starts per minute (containers are expensive)
  const limited = await rateLimit(generalLimiter, `lab:start:${session.user.id}`)
  if (limited) return limited

  const { challengeId } = await req.json()
  if (!challengeId) return NextResponse.json({ error: 'challengeId required' }, { status: 400 })

  try {
    const result = await startLabSession(session.user.id, challengeId)
    return NextResponse.json(result)
  } catch (err: any) {
    console.error('[lab/start]', err)
    return NextResponse.json({ error: err.message ?? 'Failed to start lab' }, { status: 500 })
  }
}
