import { db } from './db'
import { ChallengeCategory, ChallengeDifficulty } from '@prisma/client'

export interface ChallengeFilters {
  category?: ChallengeCategory
  difficulty?: ChallengeDifficulty
  search?: string
}

// ─── Get all published challenges (rooms) ─────────────────────────────────────
export async function getChallenges(filters: ChallengeFilters = {}) {
  const where: any = { status: 'PUBLISHED' }

  if (filters.category)   where.category   = filters.category
  if (filters.difficulty) where.difficulty = filters.difficulty
  if (filters.search) {
    where.OR = [
      { name:        { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ]
  }

  return db.challenge.findMany({
    where,
    include: {
      objectives: { select: { id: true, title: true, points: true, order: true } },
      tasks: {
        orderBy: { order: 'asc' },
        select: {
          id: true,
          order: true,
          title: true,
          _count: { select: { questions: true } },
        },
      },
      _count: { select: { sessions: { where: { status: 'COMPLETED' } }, tasks: true } },
    },
    orderBy: [
      { difficulty: 'asc' },
      { createdAt: 'asc' },
    ],
  })
}

// ─── Get a single challenge (room) by slug — NEVER expose hashes/hints ────────
export async function getChallenge(slug: string) {
  return db.challenge.findUnique({
    where: { slug, status: 'PUBLISHED' },
    include: {
      objectives: {
        orderBy: { order: 'asc' },
        select: { id: true, title: true, description: true, points: true, order: true, type: true },
      },
      tasks: {
        orderBy: { order: 'asc' },
        select: {
          id: true,
          order: true,
          title: true,
          hintCreditCost: true,
          // Never send `hint` text unless unlocked; never send `answerHash`!
          questions: {
            orderBy: { order: 'asc' },
            select: {
              id: true,
              order: true,
              prompt: true,
              placeholder: true,
              answerFormatHint: true,
              caseSensitive: true,
              isReadOnly: true,
              points: true,
              xpReward: true,
            },
          },
        },
      },
      hints: {
        orderBy: { order: 'asc' },
        select: { id: true, order: true, creditCost: true, text: false },
      },
      pathEntries: {
        include: {
          path: { select: { slug: true, title: true, badgeIcon: true, accentColor: true } },
        },
      },
      _count: { select: { sessions: { where: { status: 'COMPLETED' } } } },
    },
  })
}

// ─── Get user's sessions for a challenge ─────────────────────────────────────
export async function getUserChallengeSession(userId: string, challengeId: string) {
  return db.challengeSession.findFirst({
    where: { userId, challengeId, status: { in: ['ACTIVE', 'COMPLETED'] } },
    include: {
      completions: { select: { objectiveId: true, completedAt: true } },
      hintUsages:  { select: { hintId: true } },
    },
    orderBy: { startedAt: 'desc' },
  })
}

// ─── Get all Learning Paths with per-user room completion progress ────────────
export async function getLearningPathsWithProgress(userId: string) {
  const [paths, completedSessions, activeSessions, completedQuestions, completedTasks] = await Promise.all([
    db.learningPath.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ difficulty: 'asc' }, { createdAt: 'asc' }],
      include: {
        rooms: {
          orderBy: { order: 'asc' },
          include: {
            challenge: {
              select: {
                id: true,
                slug: true,
                name: true,
                tagline: true,
                category: true,
                difficulty: true,
                points: true,
                xpReward: true,
                status: true,
                tasks: {
                  orderBy: { order: 'asc' },
                  select: {
                    id: true,
                    questions: { select: { id: true } },
                  },
                },
              },
            },
          },
        },
      },
    }),
    db.challengeSession.findMany({
      where: { userId, status: 'COMPLETED' },
      select: { challengeId: true },
    }),
    db.challengeSession.findMany({
      where: { userId, status: 'ACTIVE' },
      select: { id: true, challengeId: true },
    }),
    db.taskQuestionCompletion.findMany({
      where: { userId },
      select: { questionId: true },
    }),
    db.taskCompletion.findMany({
      where: { userId },
      select: { taskId: true },
    }),
  ])

  const completedChallengeIds = new Set(completedSessions.map(s => s.challengeId))
  const activeSessionByChallenge = new Map(activeSessions.map(s => [s.challengeId, s.id]))
  const solvedQuestionIds = new Set(completedQuestions.map(q => q.questionId))
  const solvedTaskIds = new Set(completedTasks.map(t => t.taskId))

  return paths.map(path => {
    const publishedRooms = path.rooms.filter(r => r.challenge.status === 'PUBLISHED')
    let completedRoomsCount = 0
    let totalPoints = 0
    let totalXp = 0

    const rooms = publishedRooms.map(room => {
      const ch = room.challenge
      totalPoints += ch.points
      totalXp += ch.xpReward

      const totalTasks = ch.tasks.length
      let solvedTasks = 0
      for (const task of ch.tasks) {
        const allQDone =
          task.questions.length === 0
            ? solvedTaskIds.has(task.id)
            : task.questions.every(q => solvedQuestionIds.has(q.id))
        if (allQDone || solvedTaskIds.has(task.id)) solvedTasks++
      }

      const isCompleted =
        completedChallengeIds.has(ch.id) || (totalTasks > 0 && solvedTasks === totalTasks)
      if (isCompleted) completedRoomsCount++

      return {
        id: room.id,
        order: room.order,
        note: room.note,
        challenge: {
          id: ch.id,
          slug: ch.slug,
          name: ch.name,
          tagline: ch.tagline,
          category: ch.category,
          difficulty: ch.difficulty,
          points: ch.points,
          xpReward: ch.xpReward,
          taskCount: totalTasks,
          solvedTasks,
        },
        isCompleted,
        activeSessionId: activeSessionByChallenge.get(ch.id) ?? null,
      }
    })

    const totalRooms = rooms.length
    const progressPercent = totalRooms > 0 ? Math.round((completedRoomsCount / totalRooms) * 100) : 0

    return {
      id: path.id,
      slug: path.slug,
      title: path.title,
      tagline: path.tagline,
      description: path.description,
      difficulty: path.difficulty,
      category: path.category,
      estimatedHours: path.estimatedHours,
      badgeIcon: path.badgeIcon,
      accentColor: path.accentColor,
      totalRooms,
      completedRoomsCount,
      progressPercent,
      totalPoints,
      totalXp,
      rooms,
    }
  })
}

// ─── Difficulty color/label helpers ──────────────────────────────────────────
export const DIFFICULTY_CONFIG = {
  EASY:   { label: 'EASY',   color: '#00ff88', bg: 'rgba(0,255,136,0.08)'  },
  MEDIUM: { label: 'MEDIUM', color: '#ff9900', bg: 'rgba(255,153,0,0.08)'  },
  HARD:   { label: 'HARD',   color: '#ff2244', bg: 'rgba(255,34,68,0.08)'  },
  INSANE: { label: 'INSANE', color: '#8800ff', bg: 'rgba(136,0,255,0.08)'  },
} as const

export const CATEGORY_CONFIG = {
  WEB:                 { label: 'Web',          icon: '🌐', color: '#00d4ff' },
  API:                 { label: 'API',          icon: '🔌', color: '#0066ff' },
  NETWORK:             { label: 'Network',      icon: '📡', color: '#00ff88' },
  CRYPTO:              { label: 'Crypto',       icon: '🔐', color: '#ff9900' },
  FORENSICS:           { label: 'Forensics',    icon: '🔍', color: '#ff2244' },
  REVERSE_ENGINEERING: { label: 'Reverse Eng.', icon: '⚙️', color: '#8800ff' },
  BINARY:              { label: 'Binary',       icon: '💀', color: '#ff2244' },
  OSINT:               { label: 'OSINT',        icon: '👁', color: '#00d4ff' },
} as const
