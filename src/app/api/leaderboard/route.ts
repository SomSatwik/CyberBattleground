import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { redis } from '@/lib/redis'

const CACHE_TTL = 300 // 5 minutes

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const period = searchParams.get('period') || 'alltime'
  const limit  = Math.min(parseInt(searchParams.get('limit') || '50'), 100)

  const cacheKey = `leaderboard:${period}:${limit}`
  const cached = await redis.get(cacheKey).catch(() => null)
  if (cached) {
    return NextResponse.json(JSON.parse(cached), {
      headers: { 'X-Cache': 'HIT' },
    })
  }

  let dateFilter: Date | undefined
  const now = new Date()
  if (period === 'daily') {
    dateFilter = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  } else if (period === 'weekly') {
    dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  }

  let players

  if (dateFilter) {
    // Period-based: aggregate scores after dateFilter
    const scores = await db.score.groupBy({
      by: ['userId'],
      _sum: { points: true },
      where: { createdAt: { gte: dateFilter } },
      orderBy: { _sum: { points: 'desc' } },
      take: limit,
    })

    const userIds = scores.map(s => s.userId)
    const users = await db.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, username: true, image: true, rankTier: true, role: true },
    })

    const userMap = new Map(users.map(u => [u.id, u]))
    players = scores.map((s, i) => ({
      rank: i + 1,
      user: userMap.get(s.userId),
      points: s._sum.points ?? 0,
    })).filter(p => p.user)
  } else {
    // All-time: use User.totalPoints
    const users = await db.user.findMany({
      orderBy: { totalPoints: 'desc' },
      take: limit,
      select: {
        id: true, name: true, username: true, image: true,
        rankTier: true, role: true, totalPoints: true,
        _count: { select: { scores: true } },
      },
    })
    players = users.map((u, i) => ({
      rank: i + 1,
      user: { id: u.id, name: u.name, username: u.username, image: u.image, rankTier: u.rankTier, role: u.role },
      points: u.totalPoints,
      actions: u._count.scores,
    }))
  }

  const result = { period, players, updatedAt: new Date().toISOString() }
  await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(result)).catch(() => {})

  return NextResponse.json(result)
}
