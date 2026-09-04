import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import LeaderboardClient from '@/components/leaderboard/LeaderboardClient'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Global Leaderboard — CyberBattleground' }

const RANK_COLORS: Record<string, string> = {
  ROOKIE: '#6a9ab0', SCOUT: '#00ff88', OPERATOR: '#00d4ff',
  SPECIALIST: '#0066ff', ELITE: '#8800ff', CYBER_WARLORD: '#ff2244',
}

export default async function LeaderboardPage() {
  const [session, users] = await Promise.all([
    auth(),
    db.user.findMany({
      orderBy: { totalPoints: 'desc' },
      take: 100,
      select: {
        id: true, username: true, name: true, image: true,
        rankTier: true, totalPoints: true, xp: true, level: true,
        currentStreak: true,
        _count: { select: { capturedFlags: true } },
      },
    }),
  ])

  const initialData = users.map((u, i) => ({
    rank:       i + 1,
    id:         u.id,
    username:   u.username ?? u.name ?? 'Unknown',
    image:      u.image,
    rankTier:   u.rankTier,
    rankColor:  RANK_COLORS[u.rankTier] ?? '#6a9ab0',
    totalPoints: u.totalPoints,
    level:      u.level,
    flags:      u._count.capturedFlags,
    streak:     u.currentStreak,
  }))

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', padding: '2rem' }}>
      <LeaderboardClient initialData={initialData} currentUserId={session?.user?.id} />
    </div>
  )
}
