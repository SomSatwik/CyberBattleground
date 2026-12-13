import { db } from './db'
import { AchievementCategory } from '@prisma/client'
import { XP_REWARDS } from './xp'

// ─── Achievement Definitions ─────────────────────────────────────────────────
// These are seeded to the DB. This file is the canonical list.
export const ACHIEVEMENTS = [
  // Combat
  { slug: 'first-blood',       name: 'First Blood',       icon: '🩸', category: 'COMBAT',  description: 'Capture your first flag.',                   xpReward: 100 },
  { slug: 'double-tap',        name: 'Double Tap',         icon: '🎯', category: 'COMBAT',  description: 'Capture 2 flags in a single session.',        xpReward: 150 },
  { slug: 'chain-breaker',     name: 'Chain Breaker',      icon: '⛓',  category: 'COMBAT',  description: 'Complete a full attack chain in one session.', xpReward: 200 },
  { slug: 'rooted',            name: 'Rooted',             icon: '🔓', category: 'COMBAT',  description: 'Complete a privilege escalation challenge.',   xpReward: 200 },
  { slug: 'data-exfil',        name: 'Data Exfiltration',  icon: '📤', category: 'COMBAT',  description: 'Complete a data exfiltration objective.',      xpReward: 150 },

  // Mastery
  { slug: 'scripted',          name: 'Scripted',           icon: '💻', category: 'MASTERY', description: 'Complete 5 challenges.',                       xpReward: 150 },
  { slug: 'ten-flags',         name: 'Flag Collector',     icon: '🏴', category: 'MASTERY', description: 'Capture 10 flags total.',                      xpReward: 200 },
  { slug: 'web-expert',        name: 'Web Expert',         icon: '🕸', category: 'MASTERY', description: 'Complete all web category challenges.',         xpReward: 300 },
  { slug: 'all-categories',    name: 'Purple Teamer',       icon: '💜', category: 'MASTERY', description: 'Complete challenges in 3 different categories.',xpReward: 300 },
  { slug: 'century',           name: 'The Century',        icon: '💯', category: 'MASTERY', description: 'Reach 10,000 total points.',                   xpReward: 500 },

  // Speed
  { slug: 'speed-demon',       name: 'Speed Demon',        icon: '⚡', category: 'SPEED',   description: 'Complete a challenge in under 5 minutes.',     xpReward: 150 },
  { slug: 'lightning',         name: 'Lightning',          icon: '🌩', category: 'SPEED',   description: 'Complete a challenge in under 2 minutes.',     xpReward: 250 },

  // Mastery
  { slug: 'zero-day',          name: 'Zero Day',           icon: '0️⃣', category: 'MASTERY', description: 'Complete a challenge without using any hints.', xpReward: 175 },
  { slug: 'hintless-hard',     name: 'No Mercy',           icon: '😤', category: 'MASTERY', description: 'Complete a HARD challenge without hints.',      xpReward: 300 },

  // Streak
  { slug: 'seven-day',         name: 'Weekly Warrior',     icon: '🔥', category: 'STREAK',  description: 'Maintain a 7-day activity streak.',            xpReward: 200 },
  { slug: 'thirty-day',        name: 'Dedicated Operator', icon: '🔥🔥', category: 'STREAK', description: 'Maintain a 30-day activity streak.',           xpReward: 400 },
  { slug: 'night-owl',         name: 'Night Owl',          icon: '🦉', category: 'STREAK',  description: 'Complete 10 challenges between midnight and 4 AM.', xpReward: 150 },

  // Social/Meta
  { slug: 'welcome-operator',  name: 'Welcome, Operator',  icon: '🎖', category: 'SOCIAL',  description: 'Create your account and complete setup.',      xpReward: 50  },
  { slug: 'ranked-up',         name: 'Ranked Up',          icon: '⬆',  category: 'SOCIAL',  description: 'Reach a new rank tier for the first time.',    xpReward: 100 },
] as const

export type AchievementSlug = typeof ACHIEVEMENTS[number]['slug']

// ─── Achievement Check Engine ─────────────────────────────────────────────────

export interface AchievementEvent {
  type: 'FLAG_CAPTURED' | 'CHALLENGE_COMPLETE' | 'OBJECTIVE_COMPLETE' | 'RANK_UP' | 'STREAK_MILESTONE' | 'ACCOUNT_CREATED'
  userId: string
  metadata?: Record<string, unknown>
}

/**
 * Check and unlock achievements after a game event.
 * Returns list of newly unlocked achievement slugs.
 */
export async function checkAchievements(event: AchievementEvent): Promise<AchievementSlug[]> {
  const { userId } = event
  const unlocked: AchievementSlug[] = []

  // Get current user stats + existing achievements
  const [user, existingAchievements, soloQuestionCount] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: {
        totalPoints: true,
        currentStreak: true,
        xp: true,
        level: true,
        challengeSessions: {
          where: { status: 'COMPLETED' },
          include: {
            completions: true,
            hintUsages: true,
            taskHintUsages: true,
            challenge: { select: { category: true, difficulty: true } },
          },
        },
        capturedFlags: { select: { id: true } },
      },
    }),
    db.userAchievement.findMany({
      where: { userId },
      select: { achievement: { select: { slug: true } } },
    }),
    db.taskQuestionCompletion.count({ where: { userId } }),
  ])

  if (!user) return []

  const alreadyUnlocked = new Set(existingAchievements.map(a => a.achievement.slug))
  const completedSessions = user.challengeSessions

  // Helper to check and unlock
  const tryUnlock = async (slug: AchievementSlug) => {
    if (alreadyUnlocked.has(slug)) return
    const achievement = await db.achievement.findUnique({ where: { slug } })
    if (!achievement) return

    await Promise.all([
      db.userAchievement.create({
        data: { userId, achievementId: achievement.id },
      }),
      db.user.update({
        where: { id: userId },
        data: { xp: { increment: achievement.xpReward } },
      }),
    ])

    unlocked.push(slug)
    alreadyUnlocked.add(slug)
  }

  // ── Combat achievements ──
  const totalFlags = user.capturedFlags.length + soloQuestionCount
  if (totalFlags >= 1) await tryUnlock('first-blood')
  if (totalFlags >= 10) await tryUnlock('ten-flags')

  // Check for 2 flags in a single session
  if (event.type === 'FLAG_CAPTURED' && event.metadata?.sessionId) {
    const sessionCompletions = completedSessions
      .find(s => s.id === event.metadata!.sessionId)?.completions.length ?? 0
    if (sessionCompletions >= 2) await tryUnlock('double-tap')
  }

  // ── Mastery achievements ──
  const completedCount = completedSessions.length
  if (completedCount >= 1) await tryUnlock('welcome-operator')
  if (completedCount >= 5) await tryUnlock('scripted')
  if (user.totalPoints >= 10000) await tryUnlock('century')

  // Zero day (no hints used)
  if (event.type === 'CHALLENGE_COMPLETE' && event.metadata?.sessionId) {
    const session = completedSessions.find(s => s.id === event.metadata!.sessionId)
    if (session && session.hintUsages.length === 0 && session.taskHintUsages.length === 0) {
      await tryUnlock('zero-day')
      if (session.challenge.difficulty === 'HARD' || session.challenge.difficulty === 'INSANE') {
        await tryUnlock('hintless-hard')
      }
    }
    // All categories
    const categories = new Set(completedSessions.map(s => s.challenge.category))
    if (categories.size >= 3) await tryUnlock('all-categories')
  }

  // ── Speed achievements ──
  if (event.type === 'CHALLENGE_COMPLETE' && event.metadata?.timeTakenSec) {
    const secs = event.metadata.timeTakenSec as number
    if (secs < 300) await tryUnlock('speed-demon')  // 5 min
    if (secs < 120) await tryUnlock('lightning')     // 2 min
  }

  // ── Streak achievements ──
  if (user.currentStreak >= 7)  await tryUnlock('seven-day')
  if (user.currentStreak >= 30) await tryUnlock('thirty-day')

  // ── Rank up ──
  if (event.type === 'RANK_UP') await tryUnlock('ranked-up')

  // ── Account created ──
  if (event.type === 'ACCOUNT_CREATED') await tryUnlock('welcome-operator')

  return unlocked
}

/**
 * Get a user's unlocked achievements with metadata.
 */
export async function getUserAchievements(userId: string) {
  return db.userAchievement.findMany({
    where: { userId },
    include: { achievement: true },
    orderBy: { unlockedAt: 'desc' },
  })
}
