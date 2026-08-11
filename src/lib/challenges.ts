import { db } from './db'
import { ChallengeCategory, ChallengeDifficulty, ChallengeStatus } from '@prisma/client'

export interface ChallengeFilters {
  category?: ChallengeCategory
  difficulty?: ChallengeDifficulty
  search?: string
}

// ─── Get all published challenges ─────────────────────────────────────────────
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
      _count:     { select: { sessions: { where: { status: 'COMPLETED' } } } },
    },
    orderBy: [
      { difficulty: 'asc' },
      { createdAt: 'asc' },
    ],
  })
}

// ─── Get a single challenge by slug ──────────────────────────────────────────
export async function getChallenge(slug: string) {
  return db.challenge.findUnique({
    where: { slug, status: 'PUBLISHED' },
    include: {
      objectives: {
        orderBy: { order: 'asc' },
        // Never expose raw flagValue to client — strip it
        select: { id: true, title: true, description: true, points: true, order: true, type: true },
      },
      hints: {
        orderBy: { order: 'asc' },
        select: { id: true, order: true, creditCost: true, text: false }, // text hidden until purchased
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

// ─── Difficulty color/label helpers ──────────────────────────────────────────
export const DIFFICULTY_CONFIG = {
  EASY:   { label: 'EASY',   color: '#00ff88', bg: 'rgba(0,255,136,0.08)'  },
  MEDIUM: { label: 'MEDIUM', color: '#ff9900', bg: 'rgba(255,153,0,0.08)'  },
  HARD:   { label: 'HARD',   color: '#ff2244', bg: 'rgba(255,34,68,0.08)'  },
  INSANE: { label: 'INSANE', color: '#8800ff', bg: 'rgba(136,0,255,0.08)'  },
} as const

export const CATEGORY_CONFIG = {
  WEB:                { label: 'Web',               icon: '🌐', color: '#00d4ff' },
  API:                { label: 'API',               icon: '🔌', color: '#0066ff' },
  NETWORK:            { label: 'Network',           icon: '📡', color: '#00ff88' },
  CRYPTO:             { label: 'Crypto',            icon: '🔐', color: '#ff9900' },
  FORENSICS:          { label: 'Forensics',         icon: '🔍', color: '#ff2244' },
  REVERSE_ENGINEERING:{ label: 'Reverse Eng.',      icon: '⚙️',  color: '#8800ff' },
  BINARY:             { label: 'Binary',            icon: '💀', color: '#ff2244' },
  OSINT:              { label: 'OSINT',             icon: '👁',  color: '#00d4ff' },
} as const
