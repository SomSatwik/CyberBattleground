import { db } from './db'
import { docker } from './docker'
import { hashFlag } from './xp'
import { ChallengeSessionStatus, MatchEventType } from '@prisma/client'

// ─── Allowed challenge images ─────────────────────────────────────────────────
// SECURITY: Only these images may be used for challenge containers.
// Players can NEVER specify their own image.
export const ALLOWED_CHALLENGE_IMAGES: Record<string, { image: string; internalPort: number }> = {
  'vulnerables/web-dvwa:latest':    { image: 'vulnerables/web-dvwa:latest',    internalPort: 80   },
  'bkimminich/juice-shop:latest':   { image: 'bkimminich/juice-shop:latest',   internalPort: 3000 },
  'webgoat/webgoat:latest':         { image: 'webgoat/webgoat:latest',         internalPort: 8080 },
}

const LAB_SESSION_TTL_MIN = 120 // Sessions expire after 2 hours if not completed

// ─── Start a solo lab session ──────────────────────────────────────────────────

export async function startLabSession(userId: string, challengeId: string): Promise<{
  sessionId: string
  targetUrl: string
  expiresAt: Date
}> {
  const challenge = await db.challenge.findUnique({
    where: { id: challengeId, status: 'PUBLISHED' },
    include: { objectives: { orderBy: { order: 'asc' } } },
  })
  if (!challenge) throw new Error('Challenge not found or not published')

  // Check for an existing ACTIVE session for this user + challenge
  const existingSession = await db.challengeSession.findFirst({
    where: { userId, challengeId, status: 'ACTIVE' },
  })
  if (existingSession) {
    // Reuse existing session
    const targetUrl = `${process.env.ENVIRONMENT_HOST || 'http://localhost'}:${existingSession.containerPort}`
    return {
      sessionId: existingSession.id,
      targetUrl,
      expiresAt: existingSession.expiresAt!,
    }
  }

  // Validate the docker image is on the allowlist
  const imageConfig = ALLOWED_CHALLENGE_IMAGES[challenge.dockerImage]
  if (!imageConfig) throw new Error(`Image not allowed: ${challenge.dockerImage}`)

  // Pick a random host port (30000–39999 — separate range from match containers)
  const hostPort = 30000 + Math.floor(Math.random() * 9999)
  const expiresAt = new Date(Date.now() + LAB_SESSION_TTL_MIN * 60 * 1000)

  // Create the session record first (we need the ID for the container label)
  const session = await db.challengeSession.create({
    data: {
      userId,
      challengeId,
      status: 'ACTIVE',
      containerPort: hostPort,
      expiresAt,
    },
  })

  // Spawn the container
  const container = await docker.createContainer({
    Image: imageConfig.image,
    name: `cbg-lab-${session.id}-${Date.now()}`,
    ExposedPorts: { [`${imageConfig.internalPort}/tcp`]: {} },
    HostConfig: {
      PortBindings: {
        [`${imageConfig.internalPort}/tcp`]: [{ HostPort: String(hostPort) }],
      },
      // Same resource limits as match containers
      Memory:     512 * 1024 * 1024,
      CpuQuota:   50000,
      PidsLimit:  200,
      RestartPolicy: { Name: 'no' },
      // SECURITY: No network access to host services
      NetworkMode: 'bridge',
    },
    Labels: {
      'cbg.managed':   'true',
      'cbg.type':      'lab',
      'cbg.sessionId': session.id,
      'cbg.userId':    userId,
    },
  })

  await container.start()

  // Update session with containerId
  await db.challengeSession.update({
    where: { id: session.id },
    data: { containerId: container.id },
  })

  // Record event
  await logSessionEvent(session.id, null, 'TARGET_DEPLOYED', `Lab environment deployed for: ${challenge.name}`)

  const targetUrl = `${process.env.ENVIRONMENT_HOST || 'http://localhost'}:${hostPort}`
  return { sessionId: session.id, targetUrl, expiresAt }
}

// ─── Stop / cleanup a lab session ─────────────────────────────────────────────

export async function stopLabSession(sessionId: string, userId: string): Promise<void> {
  const session = await db.challengeSession.findFirst({
    where: { id: sessionId, userId }, // ownership check
    select: { id: true, containerId: true, status: true },
  })
  if (!session) throw new Error('Session not found or access denied')

  // Stop and remove the container
  if (session.containerId) {
    try {
      const container = docker.getContainer(session.containerId)
      await container.stop({ t: 5 }).catch(() => {})
      await container.remove().catch(() => {})
    } catch { /* already stopped */ }
  }

  await db.challengeSession.update({
    where: { id: sessionId },
    data: { status: 'ABANDONED', completedAt: new Date() },
  })
}

// ─── Get session with challenge details ───────────────────────────────────────

export async function getLabSession(sessionId: string, userId: string) {
  const session = await db.challengeSession.findFirst({
    where: { id: sessionId, userId }, // ownership enforced
    include: {
      challenge: {
        include: {
          objectives: { orderBy: { order: 'asc' } },
          hints: { orderBy: { order: 'asc' } },
        },
      },
      completions: { include: { objective: true } },
      hintUsages: { include: { hint: true } },
      events: { orderBy: { timestamp: 'asc' } },
    },
  })
  return session
}

// ─── Submit a flag for a session objective ────────────────────────────────────

export async function submitLabFlag(
  sessionId: string,
  userId: string,
  flagValue: string,
): Promise<{
  correct: boolean
  objectiveId?: string
  objectiveTitle?: string
  points?: number
  allComplete?: boolean
  message: string
}> {
  const session = await db.challengeSession.findFirst({
    where: { id: sessionId, userId, status: 'ACTIVE' },
    include: {
      challenge: { include: { objectives: true } },
      completions: { select: { objectiveId: true } },
    },
  })
  if (!session) return { correct: false, message: 'Session not found or not active' }

  // Check expiry
  if (session.expiresAt && new Date() > session.expiresAt) {
    await db.challengeSession.update({ where: { id: sessionId }, data: { status: 'EXPIRED' } })
    return { correct: false, message: 'Session has expired. Start a new lab.' }
  }

  const hashedInput = hashFlag(flagValue)
  const completedObjectiveIds = new Set(session.completions.map(c => c.objectiveId))

  // Find the matching objective (FLAG type, not yet completed)
  const matchingObjective = session.challenge.objectives.find(
    obj => obj.type === 'FLAG'
      && obj.flagValue === hashedInput
      && !completedObjectiveIds.has(obj.id)
  )

  if (!matchingObjective) {
    return { correct: false, message: 'Incorrect flag. Keep hacking.' }
  }

  // Record objective completion
  await db.objectiveCompletion.create({
    data: { sessionId, objectiveId: matchingObjective.id },
  })

  // Log event
  await logSessionEvent(
    sessionId, null,
    'FLAG_CAPTURED',
    `Flag captured: ${matchingObjective.title}`,
    { objectiveId: matchingObjective.id, points: matchingObjective.points },
  )

  // Award points to user
  const newCompletedCount = completedObjectiveIds.size + 1
  const allObjectivesComplete = newCompletedCount >= session.challenge.objectives.length

  await db.user.update({
    where: { id: userId },
    data: {
      totalPoints: { increment: matchingObjective.points },
      xp:          { increment: 50 },
    },
  })

  await db.challengeSession.update({
    where: { id: sessionId },
    data: { pointsEarned: { increment: matchingObjective.points }, xpEarned: { increment: 50 } },
  })

  // Auto-complete session if all objectives done
  if (allObjectivesComplete) {
    const timeTakenSec = Math.round((Date.now() - session.startedAt.getTime()) / 1000)
    await db.challengeSession.update({
      where: { id: sessionId },
      data: { status: 'COMPLETED', completedAt: new Date(), timeTakenSec },
    })
    await db.challenge.update({
      where: { id: session.challengeId },
      data: { solveCount: { increment: 1 } },
    })
    await logSessionEvent(sessionId, null, 'CHALLENGE_COMPLETE', `Challenge completed in ${Math.floor(timeTakenSec / 60)}m ${timeTakenSec % 60}s`)
  }

  return {
    correct: true,
    objectiveId:    matchingObjective.id,
    objectiveTitle: matchingObjective.title,
    points:         matchingObjective.points,
    allComplete:    allObjectivesComplete,
    message: allObjectivesComplete
      ? '🎯 All objectives complete! Mission accomplished.'
      : `✅ ${matchingObjective.title} — +${matchingObjective.points} pts`,
  }
}

// ─── Record a session event (SOC timeline) ────────────────────────────────────

export async function logSessionEvent(
  sessionId: string | null,
  matchId: string | null,
  eventType: MatchEventType,
  description: string,
  metadata?: Record<string, unknown>,
): Promise<void> {
  await db.matchEvent.create({
    data: {
      challengeSessionId: sessionId,
      matchId,
      eventType,
      description,
      metadata: metadata ? (metadata as any) : undefined,
    },
  }).catch(console.error) // Non-fatal
}

// ─── Cleanup expired sessions (run as cron/background job) ───────────────────

export async function cleanupExpiredSessions(): Promise<number> {
  const expired = await db.challengeSession.findMany({
    where: { status: 'ACTIVE', expiresAt: { lte: new Date() } },
    select: { id: true, containerId: true },
  })

  for (const session of expired) {
    if (session.containerId) {
      try {
        const c = docker.getContainer(session.containerId)
        await c.stop({ t: 3 }).catch(() => {})
        await c.remove().catch(() => {})
      } catch { /* already removed */ }
    }
    await db.challengeSession.update({
      where: { id: session.id },
      data: { status: 'EXPIRED' },
    })
  }

  return expired.length
}
