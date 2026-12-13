import crypto from 'crypto'

// ─── XP Level Thresholds ──────────────────────────────────────────────────────
export const XP_LEVELS = [
  { level: 1,  minXp: 0,     label: 'Novice' },
  { level: 2,  minXp: 200,   label: 'Script Kiddie' },
  { level: 3,  minXp: 500,   label: 'Recruit' },
  { level: 4,  minXp: 1000,  label: 'Operative' },
  { level: 5,  minXp: 1800,  label: 'Hacker' },
  { level: 6,  minXp: 3000,  label: 'Elite' },
  { level: 7,  minXp: 5000,  label: 'Specialist' },
  { level: 8,  minXp: 8000,  label: 'Red Teamer' },
  { level: 9,  minXp: 12000, label: 'Cyber Warlord' },
  { level: 10, minXp: 18000, label: 'Ghost Operator' },
  { level: 15, minXp: 40000, label: 'Shadow Agent' },
  { level: 20, minXp: 80000, label: 'Zero Day Hunter' },
  { level: 30, minXp: 150000, label: 'Apex Predator' },
] as const

export function getLevelForXp(xp: number): typeof XP_LEVELS[number] {
  for (let i = XP_LEVELS.length - 1; i >= 0; i--) {
    if (xp >= XP_LEVELS[i].minXp) return XP_LEVELS[i]
  }
  return XP_LEVELS[0]
}

export function getXpProgress(xp: number): {
  current: typeof XP_LEVELS[number]
  next: typeof XP_LEVELS[number] | null
  progress: number
  xpToNext: number
} {
  const current = getLevelForXp(xp)
  const currentIdx = XP_LEVELS.findIndex(l => l.level === current.level)
  const next = XP_LEVELS[currentIdx + 1] ?? null

  if (!next) return { current, next: null, progress: 100, xpToNext: 0 }

  const range = next.minXp - current.minXp
  const earned = xp - current.minXp
  const progress = Math.min(100, Math.round((earned / range) * 100))
  const xpToNext = next.minXp - xp

  return { current, next, progress, xpToNext }
}

// ─── XP Rewards ──────────────────────────────────────────────────────────────
export const XP_REWARDS = {
  OBJECTIVE_COMPLETE:   25,
  FLAG_CAPTURED:        50,
  CHALLENGE_COMPLETE:   100,
  SPEED_BONUS:          50,   // complete under half the time limit
  FIRST_BLOOD:          75,   // first player ever to solve
  NO_HINT_BONUS:        25,   // completed without using any hints
  DAILY_CHALLENGE:      30,
  MATCH_WIN:            80,
  MATCH_PLAYED:         20,
} as const

// ─── Hash a flag for storage ─────────────────────────────────────────────────
export function hashFlag(flagValue: string): string {
  return crypto.createHash('sha256').update(flagValue.trim()).digest('hex')
}

// ─── Hash a task answer for server-side verification ─────────────────────────
export function hashTaskAnswer(answer: string, caseSensitive = false): string {
  const normalized = caseSensitive ? answer.trim() : answer.trim().toLowerCase()
  return crypto.createHash('sha256').update(normalized).digest('hex')
}
