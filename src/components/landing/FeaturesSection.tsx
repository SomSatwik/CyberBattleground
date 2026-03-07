'use client'

import { RANK_TIERS } from '@/lib/ranks'

const FEATURES = [
  { icon: '🧬', num: '01', title: 'LIVE ENVIRONMENTS', desc: 'Real Docker containers with DVWA, VulnHub-style apps. Actual CVEs, actual exploits — not simulations.' },
  { icon: '⚡', num: '02', title: 'REAL-TIME COMBAT', desc: 'WebSocket-powered live scoreboard, event log, and network topology map. Watch the battle unfold in real time.' },
  { icon: '🎯', num: '03', title: 'RANKED MATCHMAKING', desc: 'Redis-backed queue with rank-balanced 3v3 team formation. Role preferences respected. No random lobbies.' },
  { icon: '🔥', num: '04', title: 'STREAK REWARDS', desc: '100-day streak earns you Pro. 365-day streak earns Enterprise. The grind is the game.' },
  { icon: '💠', num: '05', title: 'CYBER CREDITS ⚡', desc: 'Earn credits per match. Spend on skins, badges, and XP boosts. Buy packs for ₹99–699.' },
  { icon: '🏆', num: '06', title: 'GLOBAL LEADERBOARDS', desc: 'Daily, weekly, and all-time rankings. 6 rank tiers from Rookie to Cyber Warlord.' },
]

export default function FeaturesSection() {
  return (
    <section id="features" style={{ padding: '6rem 2rem', maxWidth: 1400, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.3em', color: 'var(--neon-cyan)', textTransform: 'uppercase', marginBottom: '1rem' }}>// Platform Features //</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)' }}>BATTLE-READY FEATURES</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.1)' }}>
        {FEATURES.map(f => (
          <div key={f.num} style={{ background: 'var(--bg-void)', padding: '2.5rem 2rem', position: 'relative', overflow: 'hidden', transition: 'background 0.3s', cursor: 'default' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg-deep)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg-void)' }}
          >
            <div style={{ position: 'absolute', top: '1rem', right: '1.5rem', fontFamily: 'var(--font-display)', fontSize: '3rem', fontWeight: 900, color: 'rgba(0,212,255,0.06)', lineHeight: 1 }}>{f.num}</div>
            <div style={{ width: 44, height: 44, border: '1px solid rgba(0,212,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', fontSize: '1.2rem', position: 'relative' }}>
              <div style={{ position: 'absolute', inset: -1, background: 'linear-gradient(135deg, rgba(0,212,255,0.3), transparent)', clipPath: 'polygon(0 0, 30% 0, 0 30%)' }} />
              {f.icon}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, letterSpacing: '0.12em', color: 'var(--text-primary)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>{f.title}</div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{f.desc}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
