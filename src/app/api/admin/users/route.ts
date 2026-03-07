import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { db } from '@/lib/db'

// GET /api/admin/users — search/list users
export async function GET(req: NextRequest) {
  const { error } = await requireAdmin()
  if (error) return error

  const { searchParams } = new URL(req.url)
  const query  = searchParams.get('q') || ''
  const limit  = Math.min(parseInt(searchParams.get('limit') || '50'), 100)
  const filter = searchParams.get('filter') // 'banned' | 'admin' | null

  const where: Record<string, any> = {}
  if (query) {
    where.OR = [
      { email:    { contains: query, mode: 'insensitive' } },
      { username: { contains: query, mode: 'insensitive' } },
      { name:     { contains: query, mode: 'insensitive' } },
    ]
  }
  if (filter === 'banned') where.isBanned = true
  if (filter === 'admin')  where.isAdmin  = true

  const users = await db.user.findMany({
    where,
    take: limit,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, name: true, email: true, username: true, image: true,
      rankTier: true, totalPoints: true, subscriptionTier: true,
      currentStreak: true, cyberCredits: true,
      isAdmin: true, isBanned: true, bannedAt: true, banReason: true,
      createdAt: true, lastActiveDate: true,
      _count: { select: { scores: true, teamMembers: true } },
    },
  })

  return NextResponse.json({ users, total: users.length })
}

// POST /api/admin/users — user management actions
export async function POST(req: NextRequest) {
  const { error } = await requireAdmin()
  if (error) return error

  const { userId, action, reason, tier, role } = await req.json()
  if (!userId || !action) return NextResponse.json({ error: 'userId and action required' }, { status: 400 })

  switch (action) {
    case 'ban': {
      const user = await db.user.update({
        where: { id: userId },
        data:  { isBanned: true, bannedAt: new Date(), banReason: reason || 'Banned by admin' },
      })
      return NextResponse.json({ success: true, user: { id: user.id, isBanned: user.isBanned } })
    }

    case 'unban': {
      const user = await db.user.update({
        where: { id: userId },
        data:  { isBanned: false, bannedAt: null, banReason: null },
      })
      return NextResponse.json({ success: true, user: { id: user.id, isBanned: user.isBanned } })
    }

    case 'set_tier': {
      const allowed = ['FREE', 'PRO', 'ENTERPRISE']
      if (!allowed.includes(tier)) return NextResponse.json({ error: 'Invalid tier' }, { status: 400 })
      const user = await db.user.update({
        where: { id: userId },
        data: {
          subscriptionTier: tier,
          subscriptionExpiresAt: tier === 'FREE' ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      })
      return NextResponse.json({ success: true, subscriptionTier: user.subscriptionTier })
    }

    case 'set_role': {
      const allowed = ['RED', 'BLUE', 'AUTO']
      if (!allowed.includes(role)) return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
      const user = await db.user.update({ where: { id: userId }, data: { role } })
      return NextResponse.json({ success: true, role: user.role })
    }

    case 'make_admin': {
      const user = await db.user.update({ where: { id: userId }, data: { isAdmin: true } })
      return NextResponse.json({ success: true, isAdmin: user.isAdmin })
    }

    case 'revoke_admin': {
      const user = await db.user.update({ where: { id: userId }, data: { isAdmin: false } })
      return NextResponse.json({ success: true, isAdmin: user.isAdmin })
    }

    default:
      return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
  }
}
