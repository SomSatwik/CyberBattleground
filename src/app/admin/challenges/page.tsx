'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

interface ChallengeItem {
  id: string
  slug: string
  name: string
  tagline: string | null
  category: string
  difficulty: string
  points: number
  xpReward: number
  dockerImage: string
  internalPort: number
  status: string
  solveCount: number
  createdAt: string
  _count: {
    objectives: number
    hints: number
    sessions: number
  }
}

const DIFF_COLORS: Record<string, string> = {
  EASY: 'var(--neon-green)',
  MEDIUM: 'var(--neon-orange)',
  HARD: 'var(--neon-red)',
  INSANE: '#8800ff',
}

const STATUS_COLORS: Record<string, string> = {
  PUBLISHED: 'var(--neon-green)',
  DRAFT: 'var(--neon-orange)',
  ARCHIVED: 'var(--text-muted)',
}

export default function AdminChallengesPage() {
  const [challenges, setChallenges] = useState<ChallengeItem[]>([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/challenges')
      const data = await res.json()
      if (res.ok) {
        setChallenges(data.challenges ?? [])
      }
    } catch {
      setMsg({ text: 'Failed to load challenges', ok: false })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const toggleStatus = async (id: string) => {
    setActionId(id)
    setMsg(null)
    try {
      const res = await fetch('/api/admin/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'TOGGLE_STATUS' }),
      })
      const data = await res.json()
      if (res.ok) {
        setMsg({ text: `Challenge status updated to ${data.challenge.status}`, ok: true })
        setChallenges(prev =>
          prev.map(c => (c.id === id ? { ...c, status: data.challenge.status } : c))
        )
      } else {
        setMsg({ text: data.error ?? 'Action failed', ok: false })
      }
    } catch {
      setMsg({ text: 'Network error', ok: false })
    } finally {
      setActionId(null)
    }
  }

  const publishedCount = challenges.filter(c => c.status === 'PUBLISHED').length
  const draftCount = challenges.filter(c => c.status === 'DRAFT').length

  return (
    <div style={{ padding: '2rem', maxWidth: 1400, margin: '0 auto', fontFamily: 'var(--font-mono)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <div style={{ fontSize: '0.65rem', letterSpacing: '0.3em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            // OPERATIONS MANAGEMENT //
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--neon-cyan)', margin: '4px 0 0', textTransform: 'uppercase' }}>
            CHALLENGES REGISTRY
          </h1>
        </div>
        <button
          onClick={load}
          style={{
            background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.3)',
            color: 'var(--neon-cyan)', padding: '0.5rem 1.2rem', fontFamily: 'var(--font-mono)',
            fontSize: '0.68rem', cursor: 'pointer', letterSpacing: '0.1em',
          }}
        >
          REFRESH
        </button>
      </div>

      {/* Overview Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'TOTAL MISSIONS', val: challenges.length, color: 'var(--neon-cyan)' },
          { label: 'PUBLISHED', val: publishedCount, color: 'var(--neon-green)' },
          { label: 'DRAFTS', val: draftCount, color: 'var(--neon-orange)' },
          { label: 'SOLVES RECORDED', val: challenges.reduce((sum, c) => sum + c.solveCount, 0), color: '#fff' },
        ].map(({ label, val, color }) => (
          <div key={label} style={{ background: 'rgba(6,11,18,0.9)', border: '1px solid rgba(0,212,255,0.12)', padding: '1.25rem' }}>
            <div style={{ fontSize: '1.8rem', fontFamily: 'var(--font-display)', color, fontWeight: 900 }}>{val}</div>
            <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      {msg && (
        <div style={{
          padding: '0.75rem 1rem', marginBottom: '1.5rem',
          background: msg.ok ? 'rgba(0,255,136,0.06)' : 'rgba(255,34,68,0.06)',
          border: `1px solid ${msg.ok ? 'var(--neon-green)' : 'var(--neon-red)'}`,
          color: msg.ok ? 'var(--neon-green)' : 'var(--neon-red)',
          fontSize: '0.72rem',
        }}>
          {msg.ok ? '>> [+] ' : '>> [-] '}
          {msg.text}
        </div>
      )}

      {/* Challenges Table */}
      <div style={{ background: 'rgba(6,11,18,0.95)', border: '1px solid rgba(0,212,255,0.12)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.7rem' }}>
          <thead>
            <tr style={{ background: 'rgba(0,212,255,0.04)', borderBottom: '1px solid rgba(0,212,255,0.12)' }}>
              {['CHALLENGE', 'CATEGORY', 'DIFFICULTY', 'PTS / XP', 'OBJECTIVES', 'IMAGE', 'STATUS', 'ACTIONS'].map(h => (
                <th key={h} style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)', letterSpacing: '0.15em', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  SCANNING REGISTRY...
                </td>
              </tr>
            ) : challenges.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  NO CHALLENGES FOUND
                </td>
              </tr>
            ) : (
              challenges.map(c => {
                const diffColor = DIFF_COLORS[c.difficulty] ?? 'var(--text-secondary)'
                const statusColor = STATUS_COLORS[c.status] ?? 'var(--text-muted)'
                return (
                  <tr key={c.id} style={{ borderBottom: '1px solid rgba(0,212,255,0.05)', transition: 'background 0.2s' }}>
                    {/* Name + slug */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 700, color: '#fff' }}>{c.name}</div>
                      <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', marginTop: 2 }}>{c.slug}</div>
                    </td>

                    {/* Category */}
                    <td style={{ padding: '0.85rem 1rem', color: 'var(--neon-cyan)' }}>
                      {c.category}
                    </td>

                    {/* Difficulty */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{ color: diffColor, background: `${diffColor}15`, border: `1px solid ${diffColor}40`, padding: '2px 8px', fontSize: '0.62rem' }}>
                        {c.difficulty}
                      </span>
                    </td>

                    {/* PTS / XP */}
                    <td style={{ padding: '0.85rem 1rem', color: '#fff' }}>
                      {c.points} <span style={{ color: 'var(--text-muted)' }}>/</span> <span style={{ color: 'var(--neon-green)' }}>+{c.xpReward} XP</span>
                    </td>

                    {/* Objectives / hints */}
                    <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>
                      {c._count.objectives} objs · {c._count.hints} hints
                    </td>

                    {/* Docker Image */}
                    <td style={{ padding: '0.85rem 1rem', fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      {c.dockerImage}:{c.internalPort}
                    </td>

                    {/* Status */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{ color: statusColor, background: `${statusColor}15`, border: `1px solid ${statusColor}40`, padding: '2px 8px', fontSize: '0.62rem' }}>
                        {c.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '0.85rem 1rem', display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button
                        onClick={() => toggleStatus(c.id)}
                        disabled={actionId === c.id}
                        style={{
                          background: c.status === 'PUBLISHED' ? 'rgba(255,153,0,0.1)' : 'rgba(0,255,136,0.1)',
                          border: `1px solid ${c.status === 'PUBLISHED' ? 'var(--neon-orange)' : 'var(--neon-green)'}`,
                          color: c.status === 'PUBLISHED' ? 'var(--neon-orange)' : 'var(--neon-green)',
                          padding: '3px 8px', fontSize: '0.6rem', fontFamily: 'var(--font-mono)',
                          cursor: 'pointer',
                        }}
                      >
                        {actionId === c.id ? 'UPDATING...' : c.status === 'PUBLISHED' ? 'UNPUBLISH' : 'PUBLISH'}
                      </button>

                      <Link
                        href={`/challenges/${c.slug}`}
                        target="_blank"
                        style={{
                          background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.2)',
                          color: 'var(--neon-cyan)', padding: '3px 8px', fontSize: '0.6rem',
                          textDecoration: 'none',
                        }}
                      >
                        VIEW ↗
                      </Link>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
