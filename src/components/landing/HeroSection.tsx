'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'

const TICKER_ITEMS = [
  { text: 'GHOST_R00T captured ROOT FLAG', color: 'var(--neon-red)', red: true },
  { text: 'MATCH #4821 — RED WIN in 7 rounds', color: 'var(--neon-cyan)' },
  { text: 'NEW OPERATOR: NULLBYTE ranked up to SPECIALIST', color: 'var(--neon-green)', green: true },
  { text: 'LIVE MATCH ACTIVE: 6 operators connected', color: 'var(--neon-cyan)' },
  { text: 'CVE-2023-4911 DEPLOYED on MATCH #4824', color: 'var(--neon-orange)' },
  { text: 'BLUEGUARD patched SQL injection in 44s — NEW RECORD', color: 'var(--neon-cyan)' },
  { text: '365-DAY STREAK: PHANTOM unlocked Enterprise tier', color: 'var(--neon-green)', green: true },
]

export default function HeroSection() {
  const [stats, setStats] = useState({
    operators: '48+',
    matches: '12+',
    challenges: '4 Live',
    prizePool: '₹50K',
    uptime: '24/7',
  })

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        if (data?.stats) {
          setStats({
            operators: `${data.stats.operators}+`,
            matches: `${data.stats.matches}+`,
            challenges: `${data.stats.challenges} Active`,
            prizePool: '₹50K',
            uptime: '24/7',
          })
        }
      })
      .catch(() => {})
  }, [])
  return (
    <section id="hero" style={{
      position: 'relative', minHeight: '100vh',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden', paddingTop: 60,
    }}>
      {/* Grid background */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(0,212,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.04) 1px,transparent 1px)',
        backgroundSize: '60px 60px', animation: 'gridPulse 8s ease-in-out infinite',
      }} />

      {/* Radial glows */}
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 900, height: 600, background: 'radial-gradient(ellipse at center, rgba(0,102,255,0.12) 0%, rgba(0,212,255,0.06) 30%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: '30%', left: '20%', width: 400, height: 400, background: 'radial-gradient(ellipse, rgba(255,34,68,0.06) 0%, transparent 70%)', pointerEvents: 'none', animation: 'floatRed 6s ease-in-out infinite' }} />

      {/* Corner decorations */}
      {[
        { style: { top: 80, left: 0, borderTop: '1px solid rgba(0,212,255,0.3)', borderLeft: '1px solid rgba(0,212,255,0.3)' } },
        { style: { top: 80, right: 0, borderTop: '1px solid rgba(255,34,68,0.3)', borderRight: '1px solid rgba(255,34,68,0.3)' } },
        { style: { bottom: 0, left: 0, borderBottom: '1px solid rgba(0,212,255,0.2)', borderLeft: '1px solid rgba(0,212,255,0.2)' } },
        { style: { bottom: 0, right: 0, borderBottom: '1px solid rgba(255,34,68,0.2)', borderRight: '1px solid rgba(255,34,68,0.2)' } },
      ].map((c, i) => (
        <div key={i} style={{ position: 'absolute', width: 200, height: 200, pointerEvents: 'none', ...c.style }} />
      ))}

      {/* Status indicator */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.68rem', letterSpacing: '0.15em', color: 'var(--neon-green)', textTransform: 'uppercase', marginBottom: '2rem', animation: 'fadeInDown 0.8s ease both' }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--neon-green)', boxShadow: '0 0 8px var(--neon-green)', animation: 'blink 1.5s step-end infinite' }} />
        ARENA ONLINE — 2,847 OPERATORS ACTIVE — DAILY MATCH IN PROGRESS
      </div>

      {/* Main Title */}
      <div style={{ position: 'relative', textAlign: 'center', animation: 'fadeInUp 1s ease 0.2s both' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.4em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          // ENTER THE BATTLEGROUND //
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, lineHeight: 0.95, letterSpacing: '-0.01em', textTransform: 'uppercase', fontSize: 'clamp(2.8rem, 7vw, 6rem)' }}>
          <span className="animate-glitch animate-flicker" style={{ display: 'block', color: 'var(--neon-cyan)', textShadow: '0 0 30px rgba(0,212,255,0.9), 0 0 60px rgba(0,212,255,0.4), 0 0 120px rgba(0,212,255,0.2)' }}>CYBER</span>
          <span style={{ display: 'block', color: 'var(--neon-red)', textShadow: '0 0 30px rgba(255,34,68,0.9), 0 0 60px rgba(255,34,68,0.4)' }}>BATTLE</span>
          <span style={{ display: 'block', color: 'var(--text-primary)', WebkitTextStroke: '1px rgba(0,212,255,0.3)' }}>GROUND</span>
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.1rem', fontWeight: 300, letterSpacing: '0.15em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginTop: '1.5rem' }}>
          Real Vulnerabilities. Live Combat. No Mercy.
        </p>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: '3rem' }}>
          // 3v3 Red vs Blue · Daily Competitive Matches · 7-Round Format · Ranked Leagues //
        </p>
      </div>

      {/* CTA Buttons */}
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', animation: 'fadeInUp 1s ease 0.4s both' }}>
        <Link href="/login" style={{
          fontFamily: 'var(--font-display)', fontSize: '0.8rem', fontWeight: 700,
          letterSpacing: '0.2em', textTransform: 'uppercase',
          color: 'var(--bg-void)', background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-blue))',
          border: 'none', padding: '0.85rem 2.5rem', cursor: 'pointer', textDecoration: 'none',
          clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
          boxShadow: '0 0 30px rgba(0,212,255,0.5), 0 0 60px rgba(0,102,255,0.2)',
          transition: 'all 0.3s', display: 'inline-block',
        }}>⚡ ENTER THE ARENA</Link>
        <Link href="/challenges" style={{
          fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.15em',
          textTransform: 'uppercase', color: 'var(--neon-cyan)',
          background: 'transparent', border: '1px solid rgba(0,212,255,0.4)',
          padding: '0.85rem 2rem', cursor: 'pointer', textDecoration: 'none',
          clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
          transition: 'all 0.3s', display: 'inline-block',
        }}>▶ EXPLORE MISSIONS</Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: '3rem', marginTop: '5rem', paddingTop: '3rem', borderTop: '1px solid rgba(0,212,255,0.1)', animation: 'fadeInUp 1s ease 0.6s both' }}>
        {[
          { value: stats.operators, label: 'Operators' },
          { value: stats.matches, label: 'Matches Played' },
          { value: stats.challenges, label: 'Challenges' },
          { value: stats.prizePool, label: 'Prize Pool / Mo' },
          { value: stats.uptime, label: 'Live Arenas' },
        ].map(({ value, label }, i, arr) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900, color: 'var(--neon-cyan)', textShadow: '0 0 20px rgba(0,212,255,0.6)', lineHeight: 1 }}>{value}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: 4 }}>{label}</div>
            </div>
            {i < arr.length - 1 && <div style={{ width: 1, background: 'linear-gradient(to bottom, transparent, rgba(0,212,255,0.3), transparent)', alignSelf: 'stretch' }} />}
          </div>
        ))}
      </div>

      {/* Scrolling ticker */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,212,255,0.05)', borderTop: '1px solid rgba(0,212,255,0.1)', padding: '0.5rem 0', overflow: 'hidden' }}>
        <div style={{ display: 'flex', whiteSpace: 'nowrap', animation: 'ticker 40s linear infinite', fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.15em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} style={{ marginRight: '4rem' }}>
              ❯ <span style={{ color: item.color }}>{item.text}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
