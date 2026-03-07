import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { db } from '@/lib/db'

// GET /api/admin/stats — overview numbers for the admin dashboard
export async function GET() {
  const { error } = await requireAdmin()
  if (error) return error

  const [
    totalUsers,
    activeMatches,
    totalMatches,
    bannedUsers,
    proUsers,
    enterpriseUsers,
    totalFlags,
    recentScores,
  ] = await Promise.all([
    db.user.count(),
    db.match.count({ where: { status: 'ACTIVE' } }),
    db.match.count(),
    db.user.count({ where: { isBanned: true } }),
    db.user.count({ where: { subscriptionTier: 'PRO' } }),
    db.user.count({ where: { subscriptionTier: 'ENTERPRISE' } }),
    db.flag.count({ where: { capturedById: { not: null } } }),
    db.score.count({ where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }),
  ])

  return NextResponse.json({
    users:   { total: totalUsers, banned: bannedUsers, pro: proUsers, enterprise: enterpriseUsers },
    matches: { active: activeMatches, total: totalMatches },
    flags:   { captured: totalFlags },
    activity: { scoreActionsLast24h: recentScores },
  })
}
