import { db } from '@/lib/db'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

const ENV_STATUS_COLORS: Record<string, string> = {
  RUNNING: 'var(--neon-green)', STARTING: 'var(--neon-orange)',
  RESETTING: 'var(--neon-orange)', STOPPED: 'var(--neon-red)', ERROR: 'var(--neon-red)',
}

async function getEnvironments() {
  return db.environment.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      match: { select: { id: true, status: true } },
      flags: { select: { id: true, capturedById: true } },
    },
  })
}

export default async function AdminEnvironmentsPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const envs = await getEnvironments()

  const statusCounts = envs.reduce<Record<string, number>>((acc, e) => {
    acc[e.status] = (acc[e.status] || 0) + 1; return acc
  }, {})

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 900, letterSpacing: '0.15em', color: 'var(--text-primary)', textTransform: 'uppercase', marginBottom: '1.5rem' }}>
        Environment Health
      </h1>

      {/* Status overview */}
      <div style={{ display: 'flex', gap: 1, background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.1)', marginBottom: '2rem' }}>
        {Object.entries(statusCounts).map(([status, count]) => (
          <div key={status} style={{ flex: 1, padding: '1rem', background: 'var(--bg-deep)', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900, color: ENV_STATUS_COLORS[status] ?? 'var(--text-muted)' }}>
              {count}
            </div>
            <div style={{ fontSize: '0.58rem', letterSpacing: '0.15em', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: 4 }}>{status}</div>
          </div>
        ))}
        {Object.keys(statusCounts).length === 0 && (
          <div style={{ flex: 1, padding: '1.5rem', background: 'var(--bg-deep)', textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            No environments spawned yet
          </div>
        )}
      </div>

      {/* Environment table */}
      <div style={{ border: '1px solid rgba(0,212,255,0.1)', background: 'var(--bg-deep)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              {['Container ID', 'Match', 'Port', 'Image', 'Flags', 'Resets', 'Status', 'Created'].map(h => (
                <th key={h} style={{ padding: '0.6rem 0.8rem', fontSize: '0.55rem', letterSpacing: '0.15em', color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'left' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {envs.map(e => {
              const flagsCaptured = e.flags.filter(f => f.capturedById).length
              return (
                <tr key={e.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '0.55rem 0.8rem', fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--neon-cyan)' }}>
                    {e.containerId?.slice(0, 12) ?? '—'}
                  </td>
                  <td style={{ padding: '0.55rem 0.8rem', fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--text-muted)' }}>
                    <a href={`/admin/matches?id=${e.matchId}`} style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                      {e.matchId.slice(0, 8)}
                    </a>
                  </td>
                  <td style={{ padding: '0.55rem 0.8rem', fontSize: '0.6rem', color: 'var(--text-secondary)' }}>{e.port ?? '—'}</td>
                  <td style={{ padding: '0.55rem 0.8rem', fontSize: '0.58rem', color: 'var(--text-muted)' }}>{e.imageUrl ?? '—'}</td>
                  <td style={{ padding: '0.55rem 0.8rem', fontSize: '0.6rem', color: flagsCaptured > 0 ? 'var(--neon-red)' : 'var(--text-muted)' }}>
                    {flagsCaptured}/{e.flags.length}
                  </td>
                  <td style={{ padding: '0.55rem 0.8rem', fontSize: '0.6rem', color: 'var(--text-muted)' }}>{e.resetCount}</td>
                  <td style={{ padding: '0.55rem 0.8rem' }}>
                    <span style={{ fontSize: '0.55rem', color: ENV_STATUS_COLORS[e.status] ?? 'var(--text-muted)', border: `1px solid ${ENV_STATUS_COLORS[e.status] ?? 'rgba(255,255,255,0.1)'}44`, padding: '0.1rem 0.35rem' }}>
                      {e.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.55rem 0.8rem', fontSize: '0.55rem', color: 'var(--text-muted)' }}>
                    {new Date(e.createdAt).toISOString().slice(11, 16)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {envs.length === 0 && (
          <div style={{ padding: '2rem', color: 'var(--text-muted)', fontSize: '0.7rem', textAlign: 'center' }}>No environments tracked yet</div>
        )}
      </div>
    </div>
  )
}
