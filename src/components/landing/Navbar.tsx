'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: 60,
      background: 'rgba(6,11,18,0.92)', backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(0,212,255,0.15)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 2rem', zIndex: 1000,
    }}>
      {/* Logo */}
      <Link href="/" style={{ textDecoration: 'none' }}>
        <div style={{
          fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 900,
          letterSpacing: '0.2em', color: 'var(--neon-cyan)',
          textShadow: '0 0 20px rgba(0,212,255,0.8)',
          display: 'flex', alignItems: 'center', gap: '0.4rem',
        }}>
          <span style={{ color: 'var(--neon-red)', textShadow: '0 0 12px rgba(255,34,68,0.8)' }}>[</span>
          CYBERBATTLEGROUND
          <span style={{ color: 'var(--neon-red)', textShadow: '0 0 12px rgba(255,34,68,0.8)' }}>]</span>
        </div>
      </Link>

      {/* Nav Links */}
      <ul style={{ display: 'flex', gap: '2rem', listStyle: 'none', margin: 0, padding: 0 }}>
        {[
          { href: '#gameplay', label: 'Gameplay' },
          { href: '#ranks',    label: 'Ranks' },
          { href: '#pricing',  label: 'Pricing' },
          { href: '#leaderboard', label: 'Leaderboard' },
        ].map(({ href, label }) => (
          <li key={href}>
            <a href={href} style={{
              fontFamily: 'var(--font-mono)', fontSize: '0.72rem',
              letterSpacing: '0.15em', color: 'var(--text-secondary)',
              textDecoration: 'none', textTransform: 'uppercase',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => { (e.target as HTMLElement).style.color = 'var(--neon-cyan)' }}
            onMouseLeave={e => { (e.target as HTMLElement).style.color = 'var(--text-secondary)' }}
            >{label}</a>
          </li>
        ))}
      </ul>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <Link href="/login" className="btn-ghost" style={{ fontSize: '0.7rem' }}>Sign In</Link>
        <Link href="/login" className="btn-primary" style={{ fontSize: '0.7rem', padding: '0.45rem 1.2rem' }}>Enter Arena</Link>
      </div>
    </nav>
  )
}
