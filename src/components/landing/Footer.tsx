'use client'

import Link from 'next/link'

const FOOTER_LINKS = {
  Platform: ['Gameplay', 'Leaderboard', 'Ranks', 'Pricing', 'Roadmap'],
  Resources: ['Documentation', 'API Reference', 'CVE Database', 'Discord'],
  Legal: ['Privacy Policy', 'Terms of Service', 'Security', 'Contact'],
}

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid rgba(0,212,255,0.1)', background: 'var(--bg-deep)', padding: '4rem 2rem 2rem' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '3rem', marginBottom: '3rem' }}>
          {/* Brand */}
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 900, letterSpacing: '0.2em', color: 'var(--neon-cyan)', textShadow: '0 0 20px rgba(0,212,255,0.5)', marginBottom: '1rem' }}>
              [CYBERBATTLEGROUND]
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.8, maxWidth: 300 }}>
              The premier competitive cybersecurity arena. Real vulnerabilities. Real combat. Real operators.
            </p>
            <div style={{ marginTop: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)' }}>
              ⚡ Credits earned: 10/win · 5/match · Streaks unlock Pro & Enterprise
            </div>
          </div>
          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1.5rem' }}>{title}</div>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {links.map(l => (
                  <li key={l}>
                    <a href="#" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-muted)', textDecoration: 'none', letterSpacing: '0.05em', transition: 'color 0.2s' }}
                      onMouseEnter={e => { (e.target as HTMLElement).style.color = 'var(--neon-cyan)' }}
                      onMouseLeave={e => { (e.target as HTMLElement).style.color = 'var(--text-muted)' }}
                    >{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div style={{ paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
            © 2026 CYBERBATTLEGROUND. All rights reserved. Built with Next.js 14 + Socket.io.
          </span>
          <div style={{ display: 'flex', gap: '1rem' }}>
            {['𝕏', '⌬', '◈'].map(icon => (
              <button key={icon} style={{ width: 32, height: 32, border: '1px solid rgba(0,212,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', cursor: 'pointer', background: 'transparent', color: 'var(--text-muted)', transition: 'all 0.2s' }}
                onMouseEnter={e => { const el = e.currentTarget; el.style.borderColor = 'var(--neon-cyan)'; el.style.color = 'var(--neon-cyan)'; el.style.boxShadow = '0 0 12px rgba(0,212,255,0.2)' }}
                onMouseLeave={e => { const el = e.currentTarget; el.style.borderColor = 'rgba(0,212,255,0.15)'; el.style.color = 'var(--text-muted)'; el.style.boxShadow = 'none' }}
              >{icon}</button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
