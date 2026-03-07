'use client'

import { RANK_TIERS } from '@/lib/ranks'

export default function RanksSection() {
  return (
    <section id="ranks" style={{ padding: '6rem 2rem', maxWidth: 1400, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.3em', color: 'var(--neon-cyan)', textTransform: 'uppercase', marginBottom: '1rem' }}>// Rank System //</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)' }}>CLIMB THE RANKS</h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--text-secondary)', maxWidth: 600, margin: '1rem auto 0', lineHeight: 1.8 }}>
          6 tiers of progression. Each match earns points. Each rank unlocks more prestige.
        </p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1, background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.1)' }}>
        {RANK_TIERS.map((tier, i) => (
          <div key={tier.id}
            style={{
              background: i === 4 ? 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(0,102,255,0.04))' : 'var(--bg-void)',
              padding: '2rem 1rem', textAlign: 'center', position: 'relative', overflow: 'hidden',
              transition: 'background 0.3s', cursor: 'pointer',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg-deep)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = i === 4 ? 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(0,102,255,0.04))' : 'var(--bg-void)' }}
          >
            {i === 4 && <div style={{ position: 'absolute', top: '0.4rem', right: 0, fontFamily: 'var(--font-mono)', fontSize: '0.48rem', letterSpacing: '0.15em', color: 'var(--neon-cyan)', background: 'rgba(0,212,255,0.15)', padding: '0.15rem 0.5rem' }}>FEATURED</div>}
            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.75rem' }}>{tier.badge}</span>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: tier.color, marginBottom: '0.5rem', textShadow: `0 0 10px ${tier.color}66` }}>
              {tier.label}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--text-muted)' }}>
              {tier.maxPoints ? `${(tier.minPoints / 1000).toFixed(0)}K – ${(tier.maxPoints / 1000).toFixed(0)}K pts` : `${(tier.minPoints / 1000).toFixed(0)}K+ pts`}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
