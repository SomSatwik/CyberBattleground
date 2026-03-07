'use client'

import { useEffect, useState, useCallback } from 'react'

interface Match {
  id: string; status: string; startedAt: string | null; endedAt: string | null
  winningSide: string | null; createdAt: string
  teams: Array<{ side: string; score: number; members: Array<{ user: { name: string; username: string; rankTier: string } }> }>
  rounds: Array<{ roundNumber: number; redScore: number; blueScore: number }>
  environments: Array<{ id: string; status: string; port: number | null; containerId: string | null }>
  _count: { scores: number }
}

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'var(--neon-green)', QUEUED: 'var(--neon-orange)',
  COMPLETED: 'var(--text-muted)', CANCELLED: 'var(--neon-red)',
}
const ENV_COLORS: Record<string, string> = {
  RUNNING: 'var(--neon-green)', STARTING: 'var(--neon-orange)',
  RESETTING: 'var(--neon-orange)', STOPPED: 'var(--neon-red)',
}

export default function AdminMatchesPage() {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Match | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/admin/matches')
    const data = await res.json()
    setMatches(data.matches ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const doAction = async (matchId: string, action: string, extra?: object) => {
    setActionLoading(true)
    setMsg(null)
    const res = await fetch('/api/admin/matches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matchId, action, ...extra }),
    })
    const data = await res.json()
    setMsg({ text: data.error ?? JSON.stringify(data), ok: res.ok })
    setActionLoading(false)
    await load()
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.5rem', alignItems: 'start' }}>
      {/* Match List */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 900, letterSpacing: '0.15em', color: 'var(--text-primary)', textTransform: 'uppercase' }}>
            Match Monitor
          </h1>
          <button onClick={load} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--neon-cyan)', background: 'transparent', border: '1px solid rgba(0,212,255,0.3)', padding: '0.3rem 0.75rem', cursor: 'pointer' }}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Loading matches...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.1)' }}>
            {matches.map(m => (
              <div
                key={m.id}
                onClick={() => setSelected(m)}
                style={{
                  background: selected?.id === m.id ? 'rgba(0,212,255,0.07)' : 'var(--bg-deep)',
                  padding: '1rem 1.25rem', cursor: 'pointer',
                  borderLeft: selected?.id === m.id ? '3px solid var(--neon-cyan)' : '3px solid transparent',
                  display: 'flex', alignItems: 'center', gap: '1rem', transition: 'all 0.15s',
                }}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--neon-cyan)', minWidth: 70 }}>
                  {m.id.slice(0, 8)}
                </div>
                <span style={{ fontSize: '0.58rem', color: STATUS_COLORS[m.status], padding: '0.1rem 0.4rem', border: `1px solid ${STATUS_COLORS[m.status]}44` }}>
                  {m.status}
                </span>
                <div style={{ flex: 1, fontSize: '0.62rem', color: 'var(--text-secondary)' }}>
                  {m.teams.map(t => `${t.side}(${t.members.length})`).join(' vs ')}
                </div>
                <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)' }}>
                  {m._count.scores} actions
                </div>
                <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>
                  {new Date(m.createdAt).toISOString().slice(11, 16)}
                </div>
              </div>
            ))}
            {matches.length === 0 && (
              <div style={{ padding: '2rem', color: 'var(--text-muted)', fontSize: '0.7rem', textAlign: 'center' }}>No matches found</div>
            )}
          </div>
        )}
      </div>

      {/* Detail / Action Panel */}
      <div style={{ border: '1px solid rgba(0,212,255,0.1)', background: 'var(--bg-deep)', position: 'sticky', top: '1rem' }}>
        {selected ? (
          <div>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(0,212,255,0.08)', fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--neon-cyan)' }}>
              MATCH {selected.id.slice(0, 12).toUpperCase()}
            </div>

            {/* Environments */}
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(0,212,255,0.06)' }}>
              <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Environments</div>
              {selected.environments.length === 0 ? (
                <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>None spawned</div>
              ) : selected.environments.map(env => (
                <div key={env.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>
                    {env.containerId?.slice(0, 12) ?? 'no container'}{env.port ? `:${env.port}` : ''}
                  </span>
                  <span style={{ fontSize: '0.55rem', color: ENV_COLORS[env.status] ?? 'var(--text-muted)' }}>{env.status}</span>
                </div>
              ))}
            </div>

            {/* Teams */}
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(0,212,255,0.06)' }}>
              <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Teams</div>
              {selected.teams.map(t => (
                <div key={t.side} style={{ marginBottom: '0.5rem' }}>
                  <div style={{ fontSize: '0.6rem', color: t.side === 'RED' ? 'var(--neon-red)' : 'var(--neon-cyan)', marginBottom: 3 }}>{t.side} — {t.score} pts</div>
                  {t.members.map(m => (
                    <div key={m.user.username} style={{ fontSize: '0.58rem', color: 'var(--text-muted)', paddingLeft: '0.5rem' }}>
                      {m.user.username ?? m.user.name}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Actions */}
            <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Admin Actions</div>

              {msg && (
                <div style={{ fontSize: '0.6rem', padding: '0.4rem 0.6rem', border: `1px solid ${msg.ok ? 'rgba(0,255,136,0.3)' : 'rgba(255,34,68,0.3)'}`, color: msg.ok ? 'var(--neon-green)' : 'var(--neon-red)', marginBottom: 4 }}>
                  {msg.text}
                </div>
              )}

              {[
                { label: 'Force End Match', action: 'force_end', color: 'var(--neon-red)', danger: true },
                { label: 'Reset Flags', action: 'reset_flags', color: 'var(--neon-orange)', danger: false },
                { label: 'Reset Environment', action: 'reset_environment', color: 'var(--neon-orange)', danger: false },
              ].map(({ label, action, color, danger }) => (
                <button
                  key={action}
                  onClick={() => doAction(selected.id, action)}
                  disabled={actionLoading || (danger && selected.status !== 'ACTIVE')}
                  style={{
                    fontFamily: 'var(--font-mono)', fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase',
                    color, background: 'rgba(0,0,0,0.4)', border: `1px solid ${color}33`,
                    padding: '0.6rem', cursor: 'pointer', opacity: actionLoading ? 0.5 : 1,
                    transition: 'all 0.2s',
                  }}
                >
                  {actionLoading ? '...' : label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ padding: '3rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.68rem', textAlign: 'center' }}>
            Select a match to view details and actions
          </div>
        )}
      </div>
    </div>
  )
}
