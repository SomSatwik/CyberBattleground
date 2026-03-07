'use client'

import { useEffect, useState, useCallback } from 'react'

interface User {
  id: string; name: string | null; email: string; username: string | null
  rankTier: string; totalPoints: number; subscriptionTier: string
  currentStreak: number; cyberCredits: number; isAdmin: boolean
  isBanned: boolean; bannedAt: string | null; banReason: string | null
  createdAt: string; lastActiveDate: string | null
  _count: { scores: number; teamMembers: number }
}

const TIER_COLOR: Record<string, string> = {
  FREE: 'var(--text-muted)', PRO: 'var(--neon-cyan)', ENTERPRISE: 'var(--neon-orange)',
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading]   = useState(true)
  const [q, setQ]               = useState('')
  const [filter, setFilter]     = useState('')
  const [selected, setSelected] = useState<User | null>(null)
  const [banReason, setBanReason] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (q)      params.set('q', q)
    if (filter) params.set('filter', filter)
    const res  = await fetch(`/api/admin/users?${params}`)
    const data = await res.json()
    setUsers(data.users ?? [])
    if (selected) {
      const refreshed = (data.users ?? []).find((u: User) => u.id === selected.id)
      if (refreshed) setSelected(refreshed)
    }
    setLoading(false)
  }, [q, filter])

  useEffect(() => { load() }, [load])

  const doAction = async (userId: string, action: string, extra?: object) => {
    setActionLoading(true); setMsg(null)
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action, ...extra }),
    })
    const data = await res.json()
    setMsg({ text: data.error ?? '✓ ' + JSON.stringify(data), ok: res.ok })
    setActionLoading(false)
    await load()
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.5rem', alignItems: 'start' }}>
      {/* User List */}
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 900, letterSpacing: '0.15em', color: 'var(--text-primary)', textTransform: 'uppercase', marginBottom: '1.5rem' }}>
          User Management
        </h1>

        {/* Search + Filter row */}
        <div style={{ display: 'flex', gap: 8, marginBottom: '1rem' }}>
          <input
            value={q} onChange={e => setQ(e.target.value)}
            placeholder="Search email, username, name..."
            style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.65rem', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,212,255,0.2)', color: 'var(--text-primary)', padding: '0.5rem 0.75rem', outline: 'none' }}
          />
          {['', 'banned', 'admin'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                fontFamily: 'var(--font-mono)', fontSize: '0.58rem', textTransform: 'uppercase', letterSpacing: '0.1em',
                padding: '0.4rem 0.75rem', cursor: 'pointer',
                background: filter === f ? 'rgba(0,212,255,0.1)' : 'transparent',
                border: `1px solid ${filter === f ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.08)'}`,
                color: filter === f ? 'var(--neon-cyan)' : 'var(--text-muted)',
              }}
            >
              {f || 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Loading...</div>
        ) : (
          <div style={{ border: '1px solid rgba(0,212,255,0.1)', background: 'var(--bg-deep)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  {['Operator', 'Tier', 'Points', 'Streak', 'Credits', 'Status'].map(h => (
                    <th key={h} style={{ padding: '0.6rem 0.8rem', fontSize: '0.55rem', letterSpacing: '0.15em', color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'left' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr
                    key={u.id}
                    onClick={() => setSelected(u)}
                    style={{
                      borderBottom: '1px solid rgba(255,255,255,0.03)',
                      background: selected?.id === u.id ? 'rgba(0,212,255,0.06)' : 'transparent',
                      cursor: 'pointer', transition: 'background 0.1s',
                    }}
                  >
                    <td style={{ padding: '0.55rem 0.8rem' }}>
                      <div style={{ fontSize: '0.62rem', color: 'var(--text-primary)' }}>{u.username ?? u.name ?? '—'}</div>
                      <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>{u.email}</div>
                    </td>
                    <td style={{ padding: '0.55rem 0.8rem', fontSize: '0.62rem', color: TIER_COLOR[u.subscriptionTier] }}>{u.subscriptionTier}</td>
                    <td style={{ padding: '0.55rem 0.8rem', fontSize: '0.62rem', color: 'var(--neon-cyan)' }}>{u.totalPoints.toLocaleString()}</td>
                    <td style={{ padding: '0.55rem 0.8rem', fontSize: '0.62rem', color: 'var(--neon-green)' }}>{u.currentStreak}🔥</td>
                    <td style={{ padding: '0.55rem 0.8rem', fontSize: '0.62rem', color: 'var(--neon-orange)' }}>⚡{u.cyberCredits}</td>
                    <td style={{ padding: '0.55rem 0.8rem' }}>
                      {u.isBanned && <span style={{ fontSize: '0.52rem', color: 'var(--neon-red)', border: '1px solid rgba(255,34,68,0.3)', padding: '0.1rem 0.3rem' }}>BANNED</span>}
                      {u.isAdmin && <span style={{ fontSize: '0.52rem', color: 'var(--neon-orange)', border: '1px solid rgba(255,102,0,0.3)', padding: '0.1rem 0.3rem', marginLeft: 4 }}>ADMIN</span>}
                      {!u.isBanned && !u.isAdmin && <span style={{ fontSize: '0.52rem', color: 'var(--neon-green)' }}>ACTIVE</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div style={{ padding: '2rem', color: 'var(--text-muted)', fontSize: '0.7rem', textAlign: 'center' }}>No users found</div>}
          </div>
        )}
      </div>

      {/* Action Panel */}
      <div style={{ border: '1px solid rgba(0,212,255,0.1)', background: 'var(--bg-deep)', position: 'sticky', top: '1rem' }}>
        {selected ? (
          <div>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(0,212,255,0.08)' }}>
              <div style={{ fontSize: '0.65rem', color: 'var(--neon-cyan)', fontFamily: 'var(--font-mono)' }}>{selected.username ?? selected.name}</div>
              <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>{selected.email}</div>
            </div>

            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(0,212,255,0.06)', display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: '0.6rem', color: 'var(--text-secondary)' }}>
              <span><b style={{ color: 'var(--neon-cyan)' }}>{selected.totalPoints.toLocaleString()}</b> pts</span>
              <span><b style={{ color: 'var(--neon-green)' }}>{selected.currentStreak}</b>🔥 streak</span>
              <span><b style={{ color: 'var(--neon-orange)' }}>⚡{selected.cyberCredits}</b> credits</span>
              <span>{selected._count.scores} actions, {selected._count.teamMembers} matches</span>
            </div>

            {msg && (
              <div style={{ margin: '0.75rem 1.25rem', fontSize: '0.6rem', padding: '0.4rem 0.6rem', border: `1px solid ${msg.ok ? 'rgba(0,255,136,0.3)' : 'rgba(255,34,68,0.3)'}`, color: msg.ok ? 'var(--neon-green)' : 'var(--neon-red)' }}>
                {msg.text}
              </div>
            )}

            <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {/* Ban / unban */}
              {!selected.isBanned ? (
                <>
                  <input value={banReason} onChange={e => setBanReason(e.target.value)} placeholder="Ban reason..." style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,34,68,0.2)', color: 'var(--text-primary)', padding: '0.4rem 0.5rem', outline: 'none' }} />
                  <AdminBtn label="Ban User" color="var(--neon-red)" loading={actionLoading} onClick={() => doAction(selected.id, 'ban', { reason: banReason })} />
                </>
              ) : (
                <AdminBtn label="Unban User" color="var(--neon-green)" loading={actionLoading} onClick={() => doAction(selected.id, 'unban')} />
              )}

              {/* Tier override */}
              <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 8 }}>Set Tier</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {['FREE', 'PRO', 'ENTERPRISE'].map(t => (
                  <button key={t} onClick={() => doAction(selected.id, 'set_tier', { tier: t })} disabled={actionLoading}
                    style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: TIER_COLOR[t], background: selected.subscriptionTier === t ? `${TIER_COLOR[t]}22` : 'transparent', border: `1px solid ${TIER_COLOR[t]}55`, padding: '0.35rem', cursor: 'pointer' }}>
                    {t}
                  </button>
                ))}
              </div>

              {/* Admin toggle */}
              <div style={{ marginTop: 8 }}>
                {!selected.isAdmin
                  ? <AdminBtn label="Grant Admin" color="var(--neon-orange)" loading={actionLoading} onClick={() => doAction(selected.id, 'make_admin')} />
                  : <AdminBtn label="Revoke Admin" color="var(--neon-red)" loading={actionLoading} onClick={() => doAction(selected.id, 'revoke_admin')} />
                }
              </div>
            </div>
          </div>
        ) : (
          <div style={{ padding: '3rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.68rem', textAlign: 'center' }}>Select a user to manage</div>
        )}
      </div>
    </div>
  )
}

function AdminBtn({ label, color, loading, onClick }: { label: string; color: string; loading: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} disabled={loading} style={{
      width: '100%', fontFamily: 'var(--font-mono)', fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.1em',
      color, background: 'rgba(0,0,0,0.4)', border: `1px solid ${color}44`,
      padding: '0.6rem', cursor: 'pointer', opacity: loading ? 0.5 : 1, transition: 'all 0.2s',
    }}>
      {loading ? '...' : label}
    </button>
  )
}
