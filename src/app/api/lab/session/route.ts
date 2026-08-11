import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getLabSession } from '@/lib/lab'
import { stopLabSession } from '@/lib/lab'

/**
 * GET /api/lab/session?sessionId=...
 * Returns session details + objectives + completions (no flagValues).
 */
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const sessionId = new URL(req.url).searchParams.get('sessionId')
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  const labSession = await getLabSession(sessionId, session.user.id)
  if (!labSession) return NextResponse.json({ error: 'Session not found' }, { status: 404 })

  // SECURITY: Strip containerId and flagValues before sending to client
  const { containerId, ...safeSession } = labSession
  const safeChallenge = {
    ...labSession.challenge,
    objectives: labSession.challenge.objectives.map(({ flagValue: _fv, ...obj }) => obj),
  }

  return NextResponse.json({
    ...safeSession,
    challenge: safeChallenge,
    targetUrl: `${process.env.ENVIRONMENT_HOST || 'http://localhost'}:${labSession.containerPort}`,
  })
}

/**
 * DELETE /api/lab/session?sessionId=...
 * Stops and cleans up a lab session.
 */
export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const sessionId = new URL(req.url).searchParams.get('sessionId')
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  try {
    await stopLabSession(sessionId, session.user.id)
    return NextResponse.json({ stopped: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}
