'use client'

import { signIn } from 'next-auth/react'
import { useState } from 'react'

export default function LoginPage() {
  const [loading, setLoading] = useState<string | null>(null)

  const handleSignIn = async (provider: string) => {
    setLoading(provider)
    await signIn(provider, { callbackUrl: '/dashboard' })
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-void)', position: 'relative' }}>
      {/* Grid background */}
      <div style={{
        position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,212,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.04) 1px,transparent 1px)',
        backgroundSize: '60px 60px', animation: 'gridPulse 8s ease-in-out infinite',
      }} />

      <div style={{
        width: 420, position: 'relative', zIndex: 1,
        border: '1px solid rgba(0,212,255,0.15)', background: 'rgba(10,18,32,0.9)',
        backdropFilter: 'blur(20px)', padding: '2.5rem',
      }}>
        {/* Logo */}
        <div className="text-center mb-8">
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.3em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
            // AUTHENTICATION REQUIRED //
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 900, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            <span style={{ color: 'var(--neon-red)' }}>[</span>
            <span style={{ color: 'var(--neon-cyan)', textShadow: '0 0 20px rgba(0,212,255,0.6)' }}> CYBERBATTLEGROUND </span>
            <span style={{ color: 'var(--neon-red)' }}>]</span>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 8 }}>
            Identify yourself, Operator
          </div>
        </div>

        {/* Sign-in buttons */}
        <div className="flex flex-col gap-3">
          {[
            { provider: 'github', label: 'Continue with GitHub', icon: '⌥', color: 'var(--neon-cyan)' },
            { provider: 'google', label: 'Continue with Google', icon: '◈', color: 'var(--neon-red)' },
          ].map(({ provider, label, icon, color }) => (
            <button
              key={provider}
              onClick={() => handleSignIn(provider)}
              disabled={!!loading}
              style={{
                width: '100%', fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
                letterSpacing: '0.1em', color,
                background: 'rgba(0,0,0,0.4)',
                border: `1px solid ${color}55`,
                padding: '0.85rem 1.5rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                textTransform: 'uppercase',
                display: 'flex', alignItems: 'center', gap: 12,
                transition: 'all 0.2s',
                opacity: loading && loading !== provider ? 0.5 : 1,
              }}
              onMouseEnter={e => { if (!loading) (e.currentTarget.style.background = `${color}11`) }}
              onMouseLeave={e => { (e.currentTarget.style.background = 'rgba(0,0,0,0.4)') }}
            >
              <span style={{ fontSize: '1rem' }}>{icon}</span>
              {loading === provider ? 'Authenticating...' : label}
            </button>
          ))}
        </div>

        <div style={{ marginTop: '2rem', padding: '0.75rem', border: '1px solid rgba(255,34,68,0.15)', background: 'rgba(255,34,68,0.04)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--neon-orange)', letterSpacing: '0.1em' }}>
            ⚠ CLASSIFIED ACCESS — Unauthorized entry is logged and prosecuted.
          </div>
        </div>
      </div>
    </div>
  )
}
