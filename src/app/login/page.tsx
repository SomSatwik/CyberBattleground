'use client'

import { signIn } from 'next-auth/react'
import { useState } from 'react'

export default function LoginPage() {
  const [loading, setLoading] = useState<string | null>(null)

  const handleSignIn = async (provider: string) => {
    setLoading(provider)
    await signIn(provider, { callbackUrl: '/dashboard' })
  }

  const handleGuest = async () => {
    setLoading('guest')
    await signIn('guest', { callbackUrl: '/dashboard', redirect: true })
  }

  const btnBase: React.CSSProperties = {
    width: '100%',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    letterSpacing: '0.1em',
    padding: '0.9rem 1.5rem',
    cursor: 'pointer',
    textTransform: 'uppercase',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    transition: 'all 0.2s',
    clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)',
    border: 'none',
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-void)', position: 'relative',
    }}>
      {/* Grid background */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(0,212,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.04) 1px,transparent 1px)',
        backgroundSize: '60px 60px',
      }} />

      {/* Corner decorations */}
      {[{top:20,left:20},{top:20,right:20},{bottom:20,left:20},{bottom:20,right:20}].map((pos,i) => (
        <div key={i} style={{
          position: 'fixed', width: 40, height: 40, ...pos,
          borderTop: i < 2 ? '1px solid rgba(0,212,255,0.3)' : undefined,
          borderBottom: i >= 2 ? '1px solid rgba(0,212,255,0.3)' : undefined,
          borderLeft: i % 2 === 0 ? '1px solid rgba(0,212,255,0.3)' : undefined,
          borderRight: i % 2 === 1 ? '1px solid rgba(0,212,255,0.3)' : undefined,
        }} />
      ))}

      <div style={{
        width: 420, position: 'relative', zIndex: 1,
        border: '1px solid rgba(0,212,255,0.15)',
        background: 'rgba(10,18,32,0.95)',
        backdropFilter: 'blur(20px)',
        padding: '2.5rem',
      }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            fontFamily: 'var(--font-mono)', fontSize: '0.55rem', letterSpacing: '0.4em',
            color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12,
          }}>
            // AUTHENTICATION REQUIRED //
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 900, letterSpacing: '0.1em' }}>
            <span style={{ color: 'var(--neon-red)' }}>[</span>
            <span style={{ color: 'var(--neon-cyan)', textShadow: '0 0 20px rgba(0,212,255,0.6)' }}> CBG </span>
            <span style={{ color: 'var(--neon-red)' }}>]</span>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 8 }}>
            Identify yourself, Operator
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>

          {/* GitHub */}
          <button
            onClick={() => handleSignIn('github')}
            disabled={!!loading}
            style={{
              ...btnBase,
              color: 'var(--neon-cyan)',
              background: loading === 'github' ? 'rgba(0,212,255,0.1)' : 'rgba(0,0,0,0.4)',
              boxShadow: '0 0 20px rgba(0,212,255,0.15)',
              border: '1px solid rgba(0,212,255,0.3)',
              opacity: loading && loading !== 'github' ? 0.5 : 1,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
            </svg>
            {loading === 'github' ? 'Authenticating...' : 'Continue with GitHub'}
          </button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '0.25rem 0' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(0,212,255,0.08)' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--text-muted)', letterSpacing: '0.2em' }}>OR</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(0,212,255,0.08)' }} />
          </div>

          {/* Guest */}
          <button
            onClick={handleGuest}
            disabled={!!loading}
            style={{
              ...btnBase,
              color: 'var(--neon-orange)',
              background: loading === 'guest' ? 'rgba(255,153,0,0.08)' : 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,153,0,0.25)',
              boxShadow: '0 0 15px rgba(255,153,0,0.08)',
              opacity: loading && loading !== 'guest' ? 0.5 : 1,
            }}
          >
            <span style={{ fontSize: '1rem' }}>👤</span>
            {loading === 'guest' ? 'Deploying guest session...' : 'Play as Guest'}
          </button>
        </div>

        {/* Guest disclaimer */}
        <div style={{
          marginTop: '1.5rem', padding: '0.75rem',
          background: 'rgba(255,153,0,0.04)', border: '1px solid rgba(255,153,0,0.12)',
        }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'rgba(255,153,0,0.7)', lineHeight: 1.7 }}>
            ⚠ Guest sessions share a single account. Progress may not persist. Sign in with GitHub to save your rank, achievements, and stats.
          </div>
        </div>
      </div>
    </div>
  )
}
