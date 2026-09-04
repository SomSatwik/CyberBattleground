import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

async function getStats() {
  const [totalUsers, activeMatches, totalMatches, bannedUsers, proUsers, enterpriseUsers, flagsCaptured, todayScores] = await Promise.all([
    db.user.count(),
    db.match.count({ where: { status: 'ACTIVE' } }),
    db.match.count(),
    db.user.count({ where: { isBanned: true } }),
    db.user.count({ where: { subscriptionTier: 'PRO' } }),
    db.user.count({ where: { subscriptionTier: 'ENTERPRISE' } }),
    db.flag.count({ where: { capturedById: { not: null } } }),
    db.score.count({ where: { createdAt: { gte: new Date(Date.now() - 86400000) } } }),
  ])
  return { totalUsers, activeMatches, totalMatches, bannedUsers, proUsers, enterpriseUsers, flagsCaptured, todayScores }
}

async function getRecentMatches() {
  return db.match.findMany({
    orderBy: { createdAt: 'desc' }, take: 5,
    include: {
      teams: { include: { _count: { select: { members: true } } } },
      _count: { select: { scores: true } },
    },
  })
}

const STAT_CARDS = [
  { key: 'totalUsers',    label: 'Total Operators', color: 'var(--neon-cyan)',   icon: '👥' },
  { key: 'activeMatches', label: 'Active Matches',  color: 'var(--neon-green)',  icon: '⚔' },
  { key: 'proUsers',      label: 'Pro Subscribers', color: 'var(--neon-cyan)',   icon: '💠' },
  { key: 'enterpriseUsers', label: 'Enterprise',    color: 'var(--neon-orange)', icon: '⚡' },
  { key: 'bannedUsers',   label: 'Banned',          color: 'var(--neon-red)',    icon: '🚫' },
  { key: 'flagsCaptured', label: 'Flags Captured',  color: 'var(--neon-green)',  icon: '🏴' },
  { key: 'todayScores',   label: 'Actions (24h)',   color: 'var(--neon-cyan)',   icon: '📈' },
  { key: 'totalMatches',  label: 'Total Matches',   color: 'var(--text-muted)',  icon: '🗂' },
]

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'var(--neon-green)', QUEUED: 'var(--neon-orange)',
  COMPLETED: 'var(--text-muted)', CANCELLED: 'var(--neon-red)',
}

export default async function AdminOverviewPage() {
  const [stats, matches] = await Promise.all([getStats(), getRecentMatches()])

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 900, letterSpacing: '0.15em', color: 'var(--text-primary)', textTransform: 'uppercase', marginBottom: '2rem' }}>
        Mission Control
      </h1>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.1)', marginBottom: '2rem' }}>
        {STAT_CARDS.map(({ key, label, color, icon }) => (
          <div key={key} style={{ background: 'var(--bg-deep)', padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', fontSize: '1.1rem', opacity: 0.3 }}>{icon}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 900, color, lineHeight: 1, marginBottom: 6 }}>
              {(stats as any)[key].toLocaleString()}
            </div>
            <div style={{ fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Recent Matches */}
      <div style={{ border: '1px solid rgba(0,212,255,0.1)', background: 'var(--bg-deep)' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(0,212,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Recent Matches</span>
          <a href="/admin/matches" style={{ fontSize: '0.6rem', color: 'var(--neon-cyan)', textDecoration: 'none' }}>View all →</a>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              {['ID', 'Status', 'Teams', 'Actions', 'Created'].map(h => (
                <th key={h} style={{ padding: '0.6rem 1rem', fontSize: '0.58rem', letterSpacing: '0.15em', color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'left' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matches.map(m => (
              <tr key={m.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                <td style={{ padding: '0.65rem 1rem', fontSize: '0.6rem', color: 'var(--neon-cyan)', fontFamily: 'var(--font-mono)' }}>
                  <a href={`/admin/matches?id=${m.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>{m.id.slice(0, 8)}</a>
                </td>
                <td style={{ padding: '0.65rem 1rem' }}>
                  <span style={{ fontSize: '0.58rem', color: STATUS_COLORS[m.status] || 'var(--text-muted)', padding: '0.1rem 0.5rem', border: `1px solid ${STATUS_COLORS[m.status] || 'rgba(255,255,255,0.1)'}33` }}>
                    {m.status}
                  </span>
                </td>
                <td style={{ padding: '0.65rem 1rem', fontSize: '0.6rem', color: 'var(--text-secondary)' }}>
                  {m.teams.map(t => `${t.side}(${t._count.members})`).join(' vs ')}
                </td>
                <td style={{ padding: '0.65rem 1rem', fontSize: '0.6rem', color: 'var(--text-muted)' }}>{m._count.scores}</td>
                <td style={{ padding: '0.65rem 1rem', fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                  {m.createdAt.toISOString().slice(0, 16).replace('T', ' ')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
