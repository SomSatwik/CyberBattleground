import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getLabSession, stopLabSession } from '@/lib/lab'

/**
 * GET /api/lab/session?sessionId=...
 * Returns session details + tasks + objectives + completions.
 * SECURITY: Never expose containerId, objective.flagValue, question.answerHash, or locked hints.
 */
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const sessionId = new URL(req.url).searchParams.get('sessionId')
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  const labSession = await getLabSession(sessionId, session.user.id)
  if (!labSession) return NextResponse.json({ error: 'Session not found' }, { status: 404 })

  const unlockedHintTaskIds = new Set(labSession.taskHintUsages.map(h => h.taskId))

  const { containerId, ...safeSession } = labSession
  const safeChallenge = {
    ...labSession.challenge,
    objectives: labSession.challenge.objectives.map(({ flagValue: _fv, ...obj }) => obj),
    hints: labSession.challenge.hints.map(({ text: _t, ...h }) => h),
    tasks: labSession.challenge.tasks.map(({ hint, questions, ...task }) => ({
      ...task,
      hasHint: Boolean(hint),
      hint: unlockedHintTaskIds.has(task.id) ? hint : null,
      questions: questions.map(({ answerHash: _ah, ...q }) => q),
    })),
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
