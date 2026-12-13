import crypto from 'crypto'
import { db } from './db'
import { docker, isContainerRunning } from './docker'
import { hashFlag, hashTaskAnswer, getLevelForXp, XP_REWARDS } from './xp'
import { getRankForPoints } from './ranks'
import { awardCredits } from './credits'
import { CreditTransactionType, MatchEventType } from '@prisma/client'

// ─── Allowed challenge images ─────────────────────────────────────────────────
// SECURITY: Only these images may be used for challenge containers.
// Players can NEVER specify their own image.
export const ALLOWED_CHALLENGE_IMAGES: Record<string, { image: string; internalPort: number }> = {
  'vulnerables/web-dvwa:latest':    { image: 'vulnerables/web-dvwa:latest',    internalPort: 80   },
  'bkimminich/juice-shop:latest':   { image: 'bkimminich/juice-shop:latest',   internalPort: 3000 },
  'webgoat/webgoat:latest':         { image: 'webgoat/webgoat:latest',         internalPort: 8080 },
}

const LAB_SESSION_TTL_MIN = 120 // Sessions expire after 2 hours if not completed

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'))
}

/**
 * Recompute and persist User.level and User.rankTier after XP / point changes.
 */
export async function syncUserLevelAndRank(userId: string): Promise<{
  leveledUp: boolean
  rankedUp: boolean
  newLevel: number
  newRank: string
}> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { xp: true, level: true, totalPoints: true, rankTier: true },
  })
  if (!user) return { leveledUp: false, rankedUp: false, newLevel: 1, newRank: 'ROOKIE' }

  const targetLevel = getLevelForXp(user.xp).level
  const targetRank = getRankForPoints(user.totalPoints).id
  const leveledUp = targetLevel > user.level
  const rankedUp = targetRank !== user.rankTier

  if (leveledUp || rankedUp) {
    await db.user.update({
      where: { id: userId },
      data: {
        level: targetLevel,
        rankTier: targetRank,
      },
    })
  }

  return { leveledUp, rankedUp, newLevel: targetLevel, newRank: targetRank }
}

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
    orderBy: { startedAt: 'desc' },
  })
  if (existingSession) {
    const alive =
      existingSession.containerId &&
      (!existingSession.expiresAt || new Date() < existingSession.expiresAt) &&
      (await isContainerRunning(existingSession.containerId))

    if (alive) {
      const targetUrl = `${process.env.ENVIRONMENT_HOST || 'http://localhost'}:${existingSession.containerPort}`
      return {
        sessionId: existingSession.id,
        targetUrl,
        expiresAt: existingSession.expiresAt!,
      }
    }

    // Stale or dead container session — clean up before starting a new one
    await db.challengeSession.update({
      where: { id: existingSession.id },
      data: { status: 'ABANDONED', completedAt: new Date() },
    })
  }

  // Validate the docker image is on the allowlist
  const imageConfig = ALLOWED_CHALLENGE_IMAGES[challenge.dockerImage]
  if (!imageConfig) throw new Error(`Image not allowed: ${challenge.dockerImage}`)

  // Verify the Docker image exists locally before creating a session row
  try {
    await docker.getImage(imageConfig.image).inspect()
  } catch {
    throw new Error(
      `Target Docker image "${imageConfig.image}" is not available locally. Run: docker pull ${imageConfig.image}`
    )
  }

  // Pick a random host port (30000–39999 — separate range from match containers)
  const hostPort = 30000 + Math.floor(Math.random() * 9999)
  const expiresAt = new Date(Date.now() + LAB_SESSION_TTL_MIN * 60 * 1000)

  const session = await db.challengeSession.create({
    data: {
      userId,
      challengeId,
      status: 'ACTIVE',
      containerPort: hostPort,
      expiresAt,
    },
  })

  try {
    const container = await docker.createContainer({
      Image: imageConfig.image,
      name: `cbg-lab-${session.id}-${Date.now()}`,
      ExposedPorts: { [`${imageConfig.internalPort}/tcp`]: {} },
      HostConfig: {
        PortBindings: {
          [`${imageConfig.internalPort}/tcp`]: [{ HostPort: String(hostPort) }],
        },
        // Same resource limits as match containers
        Memory: 512 * 1024 * 1024,
        CpuQuota: 50000,
        PidsLimit: 200,
        RestartPolicy: { Name: 'no' },
        // SECURITY: No network access to host services
        NetworkMode: 'bridge',
      },
      Labels: {
        'cbg.managed': 'true',
        'cbg.type': 'lab',
        'cbg.sessionId': session.id,
        'cbg.userId': userId,
      },
    })

    await container.start()

    await db.challengeSession.update({
      where: { id: session.id },
      data: { containerId: container.id },
    })
  } catch (err) {
    // Roll back session so user isn't stuck with a broken ACTIVE session
    await db.challengeSession.delete({ where: { id: session.id } }).catch(() => {})
    throw err
  }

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

  if (session.containerId) {
    try {
      const container = docker.getContainer(session.containerId)
      await container.stop({ t: 5 }).catch(() => {})
      await container.remove().catch(() => {})
    } catch { /* already stopped */ }
  }

  await logSessionEvent(sessionId, null, 'SESSION_END', 'Operator terminated lab session')

  await db.challengeSession.update({
    where: { id: sessionId },
    data: { status: 'ABANDONED', completedAt: new Date() },
  })
}

// ─── Get session with challenge, tasks, objectives, and user progress ──────────

export async function getLabSession(sessionId: string, userId: string) {
  const session = await db.challengeSession.findFirst({
    where: { id: sessionId, userId }, // ownership enforced
    include: {
      challenge: {
        include: {
          objectives: { orderBy: { order: 'asc' } },
          hints: { orderBy: { order: 'asc' } },
          tasks: {
            orderBy: { order: 'asc' },
            include: {
              questions: { orderBy: { order: 'asc' } },
            },
          },
        },
      },
      completions: { include: { objective: true } },
      hintUsages: { include: { hint: true } },
      events: { orderBy: { timestamp: 'asc' } },
    },
  })

  if (!session) return null

  const taskIds = session.challenge.tasks.map(t => t.id)
  const questionIds = session.challenge.tasks.flatMap(t => t.questions.map(q => q.id))

  const [taskCompletions, taskQuestionCompletions, taskHintUsages] = await Promise.all([
    db.taskCompletion.findMany({
      where: { userId, taskId: { in: taskIds } },
      select: { taskId: true, completedAt: true },
    }),
    db.taskQuestionCompletion.findMany({
      where: { userId, questionId: { in: questionIds } },
      select: { questionId: true, completedAt: true },
    }),
    db.taskHintUsage.findMany({
      where: { userId, taskId: { in: taskIds } },
      select: { taskId: true, usedAt: true },
    }),
  ])

  return {
    ...session,
    taskCompletions,
    taskQuestionCompletions,
    taskHintUsages,
  }
}

// ─── Submit a TryHackMe-style task question answer (or complete 0-Q task) ─────

export async function submitTaskAnswer(params: {
  sessionId: string
  userId: string
  taskId: string
  questionId?: string
  answer?: string
}): Promise<{
  correct: boolean
  alreadyCompleted?: boolean
  taskCompleted?: boolean
  roomCompleted?: boolean
  pointsAwarded?: number
  xpAwarded?: number
  creditsAwarded?: number
  leveledUp?: boolean
  rankedUp?: boolean
  newLevel?: number
  newRank?: string
  nextTaskId?: string | null
  timeTakenSec?: number
  message: string
}> {
  const { sessionId, userId, taskId, questionId, answer } = params

  const session = await db.challengeSession.findFirst({
    where: { id: sessionId, userId, status: 'ACTIVE' },
    include: {
      challenge: {
        include: {
          tasks: {
            orderBy: { order: 'asc' },
            include: { questions: { orderBy: { order: 'asc' } } },
          },
        },
      },
    },
  })

  if (!session) return { correct: false, message: 'Session not found or not active' }

  if (session.expiresAt && new Date() > session.expiresAt) {
    await db.challengeSession.update({ where: { id: sessionId }, data: { status: 'EXPIRED' } })
    return { correct: false, message: 'Session has expired. Start a new lab.' }
  }

  const task = session.challenge.tasks.find(t => t.id === taskId)
  if (!task) return { correct: false, message: 'Task does not belong to this room' }

  let pointsAwarded = 0
  let xpAwarded = 0
  let creditsAwarded = 0

  if (task.questions.length === 0) {
    // 0-question theory task completion
    const existing = await db.taskCompletion.findUnique({
      where: { userId_taskId: { userId, taskId } },
    })
    if (existing) {
      return { correct: true, alreadyCompleted: true, taskCompleted: true, message: 'Task already completed' }
    }

    xpAwarded = XP_REWARDS.OBJECTIVE_COMPLETE
    await Promise.all([
      db.taskCompletion.create({ data: { userId, taskId, sessionId } }),
      db.user.update({ where: { id: userId }, data: { xp: { increment: xpAwarded } } }),
      db.challengeSession.update({ where: { id: sessionId }, data: { xpEarned: { increment: xpAwarded } } }),
    ])

    await logSessionEvent(sessionId, null, 'OBJECTIVE_COMPLETE', `Task completed: ${task.title}`, { taskId })
  } else {
    if (!questionId) {
      return { correct: false, message: 'questionId required for this task' }
    }

    const question = task.questions.find(q => q.id === questionId)
    if (!question) return { correct: false, message: 'Question not found in this task' }

    const existingQ = await db.taskQuestionCompletion.findUnique({
      where: { userId_questionId: { userId, questionId } },
    })
    if (existingQ) {
      return { correct: true, alreadyCompleted: true, message: 'Question already answered' }
    }

    if (!question.isReadOnly) {
      if (!answer || !answer.trim()) {
        return { correct: false, message: 'Please enter an answer' }
      }
      if (!question.answerHash) {
        return { correct: false, message: 'Question answer configuration missing' }
      }
      const hashedInput = hashTaskAnswer(answer, question.caseSensitive)
      if (!timingSafeHexEqual(hashedInput, question.answerHash)) {
        return { correct: false, message: 'Incorrect answer. Inspect the target and check the task notes.' }
      }
    }

    pointsAwarded = question.points
    xpAwarded = question.xpReward

    await Promise.all([
      db.taskQuestionCompletion.create({
        data: { userId, questionId, sessionId },
      }),
      db.user.update({
        where: { id: userId },
        data: {
          totalPoints: { increment: pointsAwarded },
          xp: { increment: xpAwarded },
        },
      }),
      db.challengeSession.update({
        where: { id: sessionId },
        data: {
          pointsEarned: { increment: pointsAwarded },
          xpEarned: { increment: xpAwarded },
        },
      }),
    ])

    const isFlagAnswer = Boolean(answer && answer.trim().toUpperCase().startsWith('CBG{'))
    await logSessionEvent(
      sessionId,
      null,
      isFlagAnswer ? 'FLAG_CAPTURED' : 'OBJECTIVE_COMPLETE',
      `Task ${task.order} Q${question.order} solved: ${task.title}`,
      { taskId, questionId, points: pointsAwarded },
    )
  }

  // Re-evaluate all tasks/questions completion for this user in this room
  const allTaskIds = session.challenge.tasks.map(t => t.id)
  const allQuestionIds = session.challenge.tasks.flatMap(t => t.questions.map(q => q.id))

  const [solvedQs, solvedTs, previousCompletion] = await Promise.all([
    db.taskQuestionCompletion.findMany({
      where: { userId, questionId: { in: allQuestionIds } },
      select: { questionId: true },
    }),
    db.taskCompletion.findMany({
      where: { userId, taskId: { in: allTaskIds } },
      select: { taskId: true },
    }),
    db.challengeSession.findFirst({
      where: { userId, challengeId: session.challengeId, status: 'COMPLETED', id: { not: sessionId } },
      select: { id: true },
    }),
  ])

  const solvedQSet = new Set(solvedQs.map(q => q.questionId))
  const solvedTSet = new Set(solvedTs.map(t => t.taskId))

  const taskCompleted =
    task.questions.length === 0
      ? solvedTSet.has(task.id)
      : task.questions.every(q => solvedQSet.has(q.id))

  if (taskCompleted && !solvedTSet.has(task.id)) {
    await db.taskCompletion.upsert({
      where: { userId_taskId: { userId, taskId: task.id } },
      create: { userId, taskId: task.id, sessionId },
      update: {},
    })
    solvedTSet.add(task.id)
  }

  const roomCompleted = session.challenge.tasks.every(t =>
    t.questions.length === 0
      ? solvedTSet.has(t.id)
      : t.questions.every(q => solvedQSet.has(q.id))
  )

  // Find next incomplete task for auto-advancing the UI
  const nextTask = session.challenge.tasks.find(t =>
    t.questions.length === 0
      ? !solvedTSet.has(t.id)
      : !t.questions.every(q => solvedQSet.has(q.id))
  )

  let timeTakenSec: number | undefined
  if (roomCompleted) {
    timeTakenSec = Math.round((Date.now() - session.startedAt.getTime()) / 1000)
    const bonusXp = previousCompletion ? 0 : session.challenge.xpReward
    creditsAwarded = previousCompletion ? 5 : 25

    await db.challengeSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        timeTakenSec,
        xpEarned: { increment: bonusXp },
      },
    })

    if (bonusXp > 0) {
      xpAwarded += bonusXp
      await db.user.update({
        where: { id: userId },
        data: { xp: { increment: bonusXp } },
      })
    }

    if (!previousCompletion) {
      await db.challenge.update({
        where: { id: session.challengeId },
        data: { solveCount: { increment: 1 } },
      })
    }

    await awardCredits(
      userId,
      creditsAwarded,
      CreditTransactionType.EARNED,
      `Completed room: ${session.challenge.name}`,
    ).catch(console.error)

    await logSessionEvent(
      sessionId,
      null,
      'CHALLENGE_COMPLETE',
      `Room completed in ${Math.floor(timeTakenSec / 60)}m ${timeTakenSec % 60}s`,
    )
  }

  const progression = await syncUserLevelAndRank(userId)

  return {
    correct: true,
    taskCompleted,
    roomCompleted,
    pointsAwarded,
    xpAwarded,
    creditsAwarded,
    ...progression,
    nextTaskId: nextTask?.id ?? null,
    timeTakenSec,
    message: roomCompleted
      ? `🎯 Room complete! +${pointsAwarded} pts · +${xpAwarded} XP · +${creditsAwarded} credits`
      : taskCompleted
      ? `✅ Task ${task.order} complete! Advancing to next task.`
      : `✅ Correct! +${pointsAwarded} pts · +${xpAwarded} XP`,
  }
}

// ─── Reveal a task hint ───────────────────────────────────────────────────────

export async function revealTaskHint(
  sessionId: string,
  userId: string,
  taskId: string,
): Promise<{ hint: string; creditCost: number; alreadyUnlocked: boolean }> {
  const session = await db.challengeSession.findFirst({
    where: { id: sessionId, userId, status: { in: ['ACTIVE', 'COMPLETED'] } },
    select: { id: true, challengeId: true },
  })
  if (!session) throw new Error('Session not found')

  const task = await db.roomTask.findFirst({
    where: { id: taskId, challengeId: session.challengeId },
    select: { id: true, title: true, hint: true, hintCreditCost: true },
  })
  if (!task || !task.hint) throw new Error('No hint available for this task')

  const existing = await db.taskHintUsage.findUnique({
    where: { userId_taskId: { userId, taskId } },
  })
  if (existing) {
    return { hint: task.hint, creditCost: 0, alreadyUnlocked: true }
  }

  if (task.hintCreditCost > 0) {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { cyberCredits: true },
    })
    if (!user || user.cyberCredits < task.hintCreditCost) {
      throw new Error(`Insufficient credits. Need ${task.hintCreditCost}, have ${user?.cyberCredits ?? 0}.`)
    }
    await db.user.update({
      where: { id: userId },
      data: { cyberCredits: { decrement: task.hintCreditCost } },
    })
  }

  await Promise.all([
    db.taskHintUsage.create({
      data: { userId, taskId, sessionId, creditCost: task.hintCreditCost },
    }),
    db.challengeSession.update({
      where: { id: sessionId },
      data: { hintsUsedCount: { increment: 1 } },
    }),
  ])

  await logSessionEvent(sessionId, null, 'HINT_USED', `Hint unlocked for task: ${task.title}`)

  return { hint: task.hint, creditCost: task.hintCreditCost, alreadyUnlocked: false }
}

// ─── Legacy Objective flag submission (backward compatibility) ────────────────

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
  timeTakenSec?: number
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

  if (session.expiresAt && new Date() > session.expiresAt) {
    await db.challengeSession.update({ where: { id: sessionId }, data: { status: 'EXPIRED' } })
    return { correct: false, message: 'Session has expired. Start a new lab.' }
  }

  const hashedInput = hashFlag(flagValue)
  const completedObjectiveIds = new Set(session.completions.map(c => c.objectiveId))

  const matchingObjective = session.challenge.objectives.find(
    obj => obj.type === 'FLAG'
      && obj.flagValue
      && timingSafeHexEqual(obj.flagValue, hashedInput)
      && !completedObjectiveIds.has(obj.id)
  )

  if (!matchingObjective) {
    return { correct: false, message: 'Incorrect flag. Keep hacking.' }
  }

  await db.objectiveCompletion.create({
    data: { sessionId, objectiveId: matchingObjective.id },
  })

  await logSessionEvent(
    sessionId, null,
    'FLAG_CAPTURED',
    `Flag captured: ${matchingObjective.title}`,
    { objectiveId: matchingObjective.id, points: matchingObjective.points },
  )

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

  let timeTakenSec: number | undefined
  if (allObjectivesComplete) {
    timeTakenSec = Math.round((Date.now() - session.startedAt.getTime()) / 1000)
    await db.challengeSession.update({
      where: { id: sessionId },
      data: { status: 'COMPLETED', completedAt: new Date(), timeTakenSec },
    })
    await db.challenge.update({
      where: { id: session.challengeId },
      data: { solveCount: { increment: 1 } },
    })
    await awardCredits(userId, 20, CreditTransactionType.EARNED, `Completed challenge: ${session.challenge.name}`).catch(console.error)
    await logSessionEvent(sessionId, null, 'CHALLENGE_COMPLETE', `Challenge completed in ${Math.floor(timeTakenSec / 60)}m ${timeTakenSec % 60}s`)
  }

  await syncUserLevelAndRank(userId)

  return {
    correct: true,
    objectiveId:    matchingObjective.id,
    objectiveTitle: matchingObjective.title,
    points:         matchingObjective.points,
    allComplete:    allObjectivesComplete,
    timeTakenSec,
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
  }).catch(console.error)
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
