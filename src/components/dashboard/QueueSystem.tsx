'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

type Role = 'AUTO' | 'RED' | 'BLUE'
type Env = 'RANDOM' | 'DVWA' | 'JUICE_SHOP' | 'WEBGOAT'

const MATCH_NEEDED = 2 // 1v1 practice matches kick off at 2 players

export default function QueueSystem({ rank, matchCount }: { rank: string, matchCount: number }) {
  const router = useRouter()
  const [rolePref, setRolePref] = useState<Role>('AUTO')
  const [envPref, setEnvPref] = useState<Env>('RANDOM')
  const [inQueue, setInQueue] = useState(false)
  const [status, setStatus] = useState<string>('IDLE')
  const [queueData, setQueueData] = useState<{ position: number, size: number, matchId?: string | null } | null>(null)
  const [activeTab, setActiveTab] = useState<'SOLO' | 'ARENA'>('SOLO')

  // Poll queue every 3s
  useEffect(() => {
    if (!inQueue) return
    const interval = setInterval(async () => {
      const res = await fetch('/api/match/queue')
      const data = await res.json()
      if (res.ok) {
        setQueueData({ position: data.position, size: data.queueSize })
        if (data.matchId) {
          setStatus('MATCH FOUND!')
          clearInterval(interval)
          setTimeout(() => router.push(`/arena/${data.matchId}`), 1800)
        } else if (data.position === 0 && inQueue) {
          setStatus('MATCH FOUND!')
          clearInterval(interval)
          setTimeout(() => router.push('/arena'), 2500)
        }
      }
    }, 3000)
    return () => clearInterval(interval)
  }, [inQueue, router])

  const handleQueueToggle = async () => {
    if (inQueue) {
      setStatus('LEAVING...')
      await fetch('/api/match/queue', { method: 'DELETE' })
      setInQueue(false)
      setQueueData(null)
      setStatus('IDLE')
      return
    }
    setStatus('CONNECTING...')
    const res = await fetch('/api/match/queue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: rolePref, environment: envPref }),
    })
    const data = await res.json()
    if (res.ok) {
      setInQueue(true)
      setQueueData({ position: data.position, size: data.queueSize, matchId: data.matchId })
      setStatus(data.matchId ? 'MATCH FOUND!' : 'SEARCHING...')
      if (data.matchId) setTimeout(() => router.push(`/arena/${data.matchId}`), 1800)
    } else {
      setStatus(`ERROR: ${data.error}`)
      setTimeout(() => setStatus('IDLE'), 3000)
    }
  }

  const tabStyle = (active: boolean): React.CSSProperties => ({
    flex: 1, padding: '0.7rem', fontFamily: 'var(--font-mono)', fontSize: '0.65rem',
    letterSpacing: '0.15em', textTransform: 'uppercase',
    background: active ? 'rgba(0,212,255,0.08)' : 'transparent',
    color: active ? 'var(--neon-cyan)' : 'var(--text-muted)',
    border: 'none', borderBottom: active ? '2px solid var(--neon-cyan)' : '2px solid transparent',
    cursor: 'pointer', transition: 'all 0.2s',
  })

  return (
    <div style={{ border: '1px solid rgba(0,212,255,0.2)', background: 'linear-gradient(180deg, rgba(0,212,255,0.03) 0%, rgba(0,0,0,0.4) 100%)', position: 'relative', overflow: 'hidden' }}>
      {inQueue && <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,212,255,0.02) 10px, rgba(0,212,255,0.02) 20px)', animation: 'scrollBg 20s linear infinite', pointerEvents: 'none' }} />}

      {/* Tab switcher */}
      <div style={{ display: 'flex', borderBottom: '1px solid rgba(0,212,255,0.08)' }}>
        <button onClick={() => setActiveTab('SOLO')} style={tabStyle(activeTab === 'SOLO')}>⚡ SOLO CHALLENGE</button>
        <button onClick={() => setActiveTab('ARENA')} style={tabStyle(activeTab === 'ARENA')}>🎮 ARENA MATCH</button>
      </div>

      <div style={{ padding: '1.75rem', position: 'relative' }}>

        {/* ── SOLO TAB ── */}
        {activeTab === 'SOLO' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--text-muted)', marginBottom: 10 }}>
                // SOLO OPERATIONS — NO WAITING //
              </div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Hack real vulnerable environments. Capture flags. Earn XP and rank up — solo, no teammates needed.
              </div>
            </div>

            {/* Featured challenge cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { slug: 'sql-injection-101', name: 'SQL Injection 101', cat: 'WEB', diff: 'EASY', color: '#00ff88', pts: 300 },
                { slug: 'broken-authentication', name: 'Broken Auth', cat: 'WEB', diff: 'EASY', color: '#00ff88', pts: 350 },
                { slug: 'idor-access-control', name: 'IDOR: Access Control', cat: 'WEB', diff: 'MEDIUM', color: '#ff9900', pts: 400 },
                { slug: 'jwt-misconfiguration', name: 'JWT: Weak Signing', cat: 'API', diff: 'MEDIUM', color: '#ff9900', pts: 500 },
              ].map(c => (
                <Link key={c.slug} href={`/challenges/${c.slug}`} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.65rem 0.9rem', textDecoration: 'none',
                  background: 'rgba(0,0,0,0.3)', border: `1px solid ${c.color}20`,
                  borderLeft: `3px solid ${c.color}`,
                  transition: 'all 0.2s',
                }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-primary)', marginBottom: 2 }}>{c.name}</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--neon-cyan)' }}>{c.cat}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: c.color }}>{c.diff}</span>
                    </div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.7rem', fontWeight: 700, color: 'var(--neon-cyan)' }}>
                    {c.pts} PTS →
                  </div>
                </Link>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Link href="/paths" style={{
                display: 'block', textAlign: 'center',
                fontFamily: 'var(--font-display)', fontSize: '0.78rem', fontWeight: 900,
                letterSpacing: '0.15em', textTransform: 'uppercase',
                color: 'var(--bg-void)', textDecoration: 'none',
                background: 'linear-gradient(135deg, var(--neon-green), #00cc66)',
                padding: '1rem', clipPath: 'polygon(10px 0%,100% 0%,calc(100% - 10px) 100%,0% 100%)',
                boxShadow: '0 0 20px rgba(0,255,136,0.3)',
              }}>
                🛤 LEARNING PATHS
              </Link>
              <Link href="/challenges" style={{
                display: 'block', textAlign: 'center',
                fontFamily: 'var(--font-display)', fontSize: '0.78rem', fontWeight: 900,
                letterSpacing: '0.15em', textTransform: 'uppercase',
                color: 'var(--bg-void)', textDecoration: 'none',
                background: 'linear-gradient(135deg, var(--neon-cyan), #0066ff)',
                padding: '1rem', clipPath: 'polygon(10px 0%,100% 0%,calc(100% - 10px) 100%,0% 100%)',
                boxShadow: '0 0 25px rgba(0,212,255,0.4)',
              }}>
                ⚡ ALL ROOMS
              </Link>
            </div>
          </div>
        )}

        {/* ── ARENA TAB ── */}
        {activeTab === 'ARENA' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--text-muted)' }}>
              // ARENA MATCHFINDER — 1v1 OR 3v3 //
            </div>

            {/* Config */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', opacity: inQueue ? 0.3 : 1, pointerEvents: inQueue ? 'none' : 'auto' }}>
              <div>
                <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Role</label>
                <div style={{ display: 'flex', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.3)' }}>
                  {(['AUTO', 'RED', 'BLUE'] as Role[]).map(r => (
                    <button key={r} onClick={() => setRolePref(r)} style={{
                      flex: 1, padding: '0.5rem 0', fontFamily: 'var(--font-mono)', fontSize: '0.62rem',
                      textTransform: 'uppercase', border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                      background: rolePref === r ? (r === 'RED' ? 'rgba(255,34,68,0.15)' : r === 'BLUE' ? 'rgba(0,102,255,0.15)' : 'rgba(0,212,255,0.08)') : 'transparent',
                      color: rolePref === r ? (r === 'RED' ? 'var(--neon-red)' : r === 'BLUE' ? '#4488ff' : 'var(--neon-cyan)') : 'var(--text-muted)',
                    }}>{r}</button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Environment</label>
                <select value={envPref} onChange={e => setEnvPref(e.target.value as Env)} style={{
                  width: '100%', padding: '0.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.65rem',
                  color: 'var(--text-primary)', background: 'rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255,255,255,0.08)', outline: 'none', cursor: 'pointer',
                }}>
                  <option value="RANDOM">🎲 Random</option>
                  <option value="DVWA">🦠 DVWA</option>
                  <option value="JUICE_SHOP">🧃 Juice Shop</option>
                  <option value="WEBGOAT">🐐 WebGoat</option>
                </select>
              </div>
            </div>

            {/* Queue button */}
            <button onClick={handleQueueToggle} style={{
              width: '100%', height: 72,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              background: inQueue ? 'rgba(255,34,68,0.05)' : 'rgba(0,212,255,0.07)',
              border: `1px solid ${inQueue ? 'rgba(255,34,68,0.4)' : 'var(--neon-cyan)'}`,
              boxShadow: inQueue ? 'inset 0 0 20px rgba(255,34,68,0.08)' : '0 0 20px rgba(0,212,255,0.12)',
              cursor: 'pointer', transition: 'all 0.3s',
              clipPath: 'polygon(12px 0%,100% 0%,calc(100% - 12px) 100%,0% 100%)',
            }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 900, letterSpacing: '0.2em', textTransform: 'uppercase', color: inQueue ? 'var(--neon-red)' : 'var(--neon-cyan)', marginBottom: 3 }}>
                {inQueue ? '✕ ABORT MATCHMAKING' : '⚡ FIND MATCH'}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
                {status === 'IDLE' ? `STARTS WITH 2 PLAYERS` : status}
              </div>
            </button>

            {/* Queue status */}
            {inQueue && queueData && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.65rem', padding: '0.75rem', background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.1)' }}>
                <span style={{ color: 'var(--neon-cyan)' }}>POSITION <strong style={{ color: '#fff' }}>#{queueData.position}</strong></span>
                <span style={{ color: 'var(--text-muted)' }}>QUEUE <strong style={{ color: '#fff' }}>{queueData.size} / {MATCH_NEEDED}</strong></span>
                <span style={{ color: 'var(--text-muted)' }}>MATCH READY AT {MATCH_NEEDED}</span>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
