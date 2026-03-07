import { db } from './db'
import { SubscriptionTier } from '@prisma/client'

const STREAK_MILESTONES: { streakCount: number; tier: SubscriptionTier; label: string }[] = [
  { streakCount: 100, tier: SubscriptionTier.PRO,        label: '100-Day Streak — Pro unlocked!' },
  { streakCount: 365, tier: SubscriptionTier.ENTERPRISE, label: '365-Day Streak — Enterprise unlocked!' },
]

const MONTH_MS = 30 * 24 * 60 * 60 * 1000

/**
 * Call this every time a user logs in and plays at least one match.
 * Increments streak if they were active yesterday, resets if they missed a day.
 */
export async function recordDailyActivity(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } })
  if (!user) return

  const now = new Date()
  const today = startOfDay(now)
  const lastActive = user.lastActiveDate ? startOfDay(user.lastActiveDate) : null

  let newStreak = 1

  if (lastActive) {
    const diffDays = Math.round((today.getTime() - lastActive.getTime()) / 86400000)
    if (diffDays === 0) {
      // Already updated today
      return
    } else if (diffDays === 1) {
      // Consecutive day ✓
      newStreak = user.currentStreak + 1
    }
    // else diffDays > 1: streak broken, reset to 1
  }

  const updatedUser = await db.user.update({
    where: { id: userId },
    data: {
      currentStreak:  newStreak,
      longestStreak:  Math.max(user.longestStreak, newStreak),
      lastActiveDate: now,
    },
  })

  await checkStreakMilestones(userId, newStreak, updatedUser.subscriptionTier)
}

export async function checkStreakMilestones(
  userId: string,
  currentStreak: number,
  currentTier: SubscriptionTier
) {
  for (const milestone of STREAK_MILESTONES) {
    if (currentStreak >= milestone.streakCount) {
      // Only upgrade if the milestone tier is higher than what they have
      if (shouldUpgrade(currentTier, milestone.tier)) {
        await grantStreakTier(userId, milestone.tier)
        break // grant highest eligible
      }
    }
  }
}

export async function grantStreakTier(userId: string, tier: SubscriptionTier) {
  const expiresAt = new Date(Date.now() + MONTH_MS)

  await Promise.all([
    db.user.update({
      where: { id: userId },
      data: { subscriptionTier: tier, subscriptionExpiresAt: expiresAt },
    }),
    db.streakMilestone.create({
      data: {
        userId,
        streakCount: tier === SubscriptionTier.ENTERPRISE ? 365 : 100,
        rewardTier: tier,
        expiresAt,
      },
    }),
  ])
}

/** Run nightly — expire tiers that were granted by streaks (not paid) */
export async function expireStreakTiers() {
  const expired = await db.user.findMany({
    where: {
      subscriptionTier: { in: [SubscriptionTier.PRO, SubscriptionTier.ENTERPRISE] },
      subscriptionExpiresAt: { lte: new Date() },
      stripeCustomerId: null, // not a paying subscriber
    },
  })

  for (const user of expired) {
    await db.user.update({
      where: { id: user.id },
      data: { subscriptionTier: SubscriptionTier.FREE, subscriptionExpiresAt: null },
    })
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

const TIER_ORDER: SubscriptionTier[] = [
  SubscriptionTier.FREE,
  SubscriptionTier.PRO,
  SubscriptionTier.ENTERPRISE,
]

function shouldUpgrade(current: SubscriptionTier, target: SubscriptionTier) {
  return TIER_ORDER.indexOf(target) > TIER_ORDER.indexOf(current)
}
