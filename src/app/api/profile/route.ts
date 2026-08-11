import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { getXpProgress, getLevelForXp } from '@/lib/xp'
import { getProgressToNextRank } from '@/lib/ranks'
import { getUserAchievements } from '@/lib/achievements'

/**
 * GET /api/profile
 * Returns the authenticated user's full profile with stats.
 * 
 * GET /api/profile?userId=...
 * Returns a public-facing profile for another user (limited data).
 */
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const requestedUserId = new URL(req.url).searchParams.get('userId') ?? session.user.id
  const isOwnProfile = requestedUserId === session.user.id

  const user = await db.user.findUnique({
    where: { id: requestedUserId },
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      rankTier: true,
      totalPoints: true,
      xp: true,
      level: true,
      currentStreak: true,
      longestStreak: true,
      createdAt: true,
      // Private fields (own profile only)
      ...(isOwnProfile ? {
        cyberCredits: true,
        subscriptionTier: true,
        lastActiveDate: true,
        isBanned: true,
      } : {}),
      challengeSessions: {
        where: { status: 'COMPLETED' },
        include: {
          challenge: {
            select: { name: true, category: true, difficulty: true, slug: true },
          },
          completions: { select: { objectiveId: true } },
        },
        orderBy: { completedAt: 'desc' },
        take: 10,
      },
      capturedFlags: { select: { id: true } },
      _count: {
        select: {
          challengeSessions: { where: { status: 'COMPLETED' } },
          capturedFlags: true,
          teamMembers: true,
        },
      },
    },
  })

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const xpProgress = getXpProgress(user.xp)
  const rankProgress = getProgressToNextRank(user.totalPoints)
  const achievements = await getUserAchievements(requestedUserId)

  // Category stats
  const categoryStats: Record<string, number> = {}
  for (const s of user.challengeSessions) {
    const cat = s.challenge.category
    categoryStats[cat] = (categoryStats[cat] ?? 0) + 1
  }

  return NextResponse.json({
    user: {
      ...user,
      challengeSessions: undefined, // moved below
      capturedFlags: undefined,
    },
    stats: {
      challengesCompleted: user._count.challengeSessions,
      flagsCaptured:       user._count.capturedFlags,
      matchesPlayed:       user._count.teamMembers,
      categoryStats,
    },
    xpProgress,
    rankProgress,
    achievements,
    recentActivity: user.challengeSessions.map(s => ({
      slug:        s.challenge.slug,
      name:        s.challenge.name,
      category:    s.challenge.category,
      difficulty:  s.challenge.difficulty,
      completedAt: s.completedAt,
      objectives:  s.completions.length,
    })),
  })
}
