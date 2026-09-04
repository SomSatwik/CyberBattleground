'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  sessionId: string
  totalObjectives: number
  completedObjectives: number
}

interface UnlockedAchievement {
  slug: string
  name: string
  icon: string
  xpReward: number
}

const KNOWN_ACHIEVEMENTS: Record<string, { name: string; icon: string; xpReward: number }> = {
  'first-blood':       { name: 'First Blood', icon: '🩸', xpReward: 100 },
  'double-tap':        { name: 'Double Tap', icon: '🎯', xpReward: 150 },
  'chain-breaker':     { name: 'Chain Breaker', icon: '⛓', xpReward: 200 },
  'rooted':            { name: 'Rooted', icon: '🔓', xpReward: 200 },
  'data-exfil':        { name: 'Data Exfiltration', icon: '📤', xpReward: 150 },
  'scripted':          { name: 'Scripted', icon: '💻', xpReward: 150 },
  'ten-flags':         { name: 'Flag Collector', icon: '🏴', xpReward: 200 },
  'web-expert':        { name: 'Web Expert', icon: '🕸', xpReward: 300 },
  'all-categories':    { name: 'Purple Teamer', icon: '💜', xpReward: 300 },
  'century':           { name: 'The Century', icon: '💯', xpReward: 500 },
  'speed-demon':       { name: 'Speed Demon', icon: '⚡', xpReward: 150 },
  'lightning':         { name: 'Lightning', icon: '🌩', xpReward: 250 },
  'zero-day':          { name: 'Zero Day', icon: '0️⃣', xpReward: 175 },
  'hintless-hard':     { name: 'No Mercy', icon: '😤', xpReward: 300 },
  'seven-day':         { name: 'Weekly Warrior', icon: '🔥', xpReward: 200 },
  'thirty-day':        { name: 'Dedicated Operator', icon: '🔥🔥', xpReward: 400 },
  'night-owl':         { name: 'Night Owl', icon: '🦉', xpReward: 150 },
  'welcome-operator':  { name: 'Welcome, Operator', icon: '🎖', xpReward: 50 },
  'ranked-up':         { name: 'Ranked Up', icon: '⬆', xpReward: 100 },
}

export default function FlagSubmitter({ sessionId, totalObjectives, completedObjectives }: Props) {
  const [flagValue, setFlagValue] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [newUnlocks, setNewUnlocks] = useState<UnlockedAchievement[]>([])
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!flagValue.trim()) return

    setStatus('loading')
    setMessage('')

    try {
      const res = await fetch('/api/lab/flag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, flagValue: flagValue.trim() }),
      })

      const data = await res.json()

      if (res.ok && data.correct) {
        setStatus('success')
        setMessage(data.message ?? 'Flag accepted!')
        setFlagValue('')

        if (Array.isArray(data.newAchievements) && data.newAchievements.length > 0) {
          const mapped = data.newAchievements.map((slug: string) => {
            const meta = KNOWN_ACHIEVEMENTS[slug] ?? {
              name: slug.replace(/-/g, ' ').toUpperCase(),
              icon: '🏆',
              xpReward: 100,
            }
            return { slug, ...meta }
          })
          setNewUnlocks(prev => [...prev, ...mapped])
        }

        router.refresh()
      } else {
        setStatus('error')
        setMessage(data.message ?? data.error ?? 'Invalid flag. Keep hacking.')
      }
    } catch {
      setStatus('error')
      setMessage('Network error — try again.')
    }
  }

  const remaining = totalObjectives - completedObjectives

  const containerStyle: React.CSSProperties = {
    background: 'rgba(6,11,18,0.95)',
    border: '1px solid rgba(0,212,255,0.3)',
    padding: '1.25rem',
    position: 'relative',
  }

  return (
    <div style={containerStyle}>
      {/* Corner brackets */}
      {[{top:0,left:0,bt:'var(--neon-cyan)',bl:'var(--neon-cyan)'},{top:0,right:0,bt:'var(--neon-cyan)',br:'var(--neon-cyan)'},{bottom:0,left:0,bb:'var(--neon-cyan)',bl:'var(--neon-cyan)'},{bottom:0,right:0,bb:'var(--neon-cyan)',br:'var(--neon-cyan)'}].map((c, i) => (
        <div key={i} style={{ position: 'absolute', width: 10, height: 10, ...c, borderTop: (c as any).bt ? `2px solid ${(c as any).bt}` : undefined, borderLeft: (c as any).bl ? `2px solid ${(c as any).bl}` : undefined, borderRight: (c as any).br ? `2px solid ${(c as any).br}` : undefined, borderBottom: (c as any).bb ? `2px solid ${(c as any).bb}` : undefined }} />
      ))}

      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--neon-cyan)', marginBottom: 14 }}>
        // FLAG SUBMISSION // {completedObjectives}/{totalObjectives} OBJECTIVES
      </div>

      {/* Achievement Unlocked Popup Banner */}
      {newUnlocks.length > 0 && (
        <div style={{ marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {newUnlocks.map((ach, idx) => (
            <div
              key={`${ach.slug}-${idx}`}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0.75rem 1rem', background: 'rgba(255,153,0,0.1)',
                border: '1px solid rgba(255,153,0,0.4)',
                boxShadow: '0 0 20px rgba(255,153,0,0.2)',
                clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '1.4rem' }}>{ach.icon}</span>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', letterSpacing: '0.2em', color: 'var(--neon-orange)', textTransform: 'uppercase' }}>
                    🏆 ACHIEVEMENT UNLOCKED!
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem', color: '#fff', fontWeight: 700 }}>
                    {ach.name}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--neon-green)', fontWeight: 700 }}>
                  +{ach.xpReward} XP
                </span>
                <button
                  onClick={() => setNewUnlocks(prev => prev.filter((_, i) => i !== idx))}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {remaining === 0 ? (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--neon-green)', textAlign: 'center', padding: '1rem', border: '1px solid rgba(0,255,136,0.3)', background: 'rgba(0,255,136,0.05)' }}>
          ✓ ALL OBJECTIVES COMPLETE — Mission accomplished!
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            type="text"
            value={flagValue}
            onChange={e => setFlagValue(e.target.value)}
            placeholder="CBG{...}"
            style={{
              width: '100%', background: 'var(--bg-void)', border: '1px solid rgba(0,212,255,0.4)',
              color: 'var(--neon-cyan)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem',
              padding: '0.75rem 1rem', outline: 'none', letterSpacing: '0.05em',
              boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
            onFocus={e => { e.target.style.borderColor = 'var(--neon-cyan)'; e.target.style.boxShadow = '0 0 12px rgba(0,212,255,0.25)' }}
            onBlur={e => { e.target.style.borderColor = 'rgba(0,212,255,0.4)'; e.target.style.boxShadow = 'none' }}
            disabled={status === 'loading'}
          />
          <button
            type="submit"
            disabled={status === 'loading' || !flagValue.trim()}
            style={{
              fontFamily: 'var(--font-display)', fontSize: '0.78rem', fontWeight: 700,
              letterSpacing: '0.2em', textTransform: 'uppercase',
              color: 'var(--bg-void)', background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-blue))',
              border: 'none', padding: '0.85rem', cursor: status === 'loading' ? 'wait' : 'pointer',
              clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
              boxShadow: '0 0 20px rgba(0,212,255,0.4)', transition: 'all 0.2s',
              opacity: status === 'loading' || !flagValue.trim() ? 0.6 : 1,
            }}
          >
            {status === 'loading' ? '⟳ VERIFYING...' : '⚡ SUBMIT FLAG'}
          </button>
        </form>
      )}

      {message && (
        <div style={{
          marginTop: 12, fontFamily: 'var(--font-mono)', fontSize: '0.72rem',
          color: status === 'success' ? 'var(--neon-green)' : 'var(--neon-red)',
          background: status === 'success' ? 'rgba(0,255,136,0.05)' : 'rgba(255,34,68,0.05)',
          border: `1px solid ${status === 'success' ? 'rgba(0,255,136,0.2)' : 'rgba(255,34,68,0.2)'}`,
          padding: '0.6rem 0.8rem', letterSpacing: '0.03em',
        }}>
          {status === 'success' ? '>> [+] ' : '>> [-] '}{message}
        </div>
      )}
    </div>
  )
}
