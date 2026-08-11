'use client'

export default function PricingSection() {
  return (
    <section id="pricing" style={{ padding: '6rem 2rem', maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.3em', color: 'var(--neon-cyan)', textTransform: 'uppercase', marginBottom: '1rem' }}>// Access Tiers //</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)', marginBottom: '1rem' }}>
        CHOOSE YOUR PATH
      </h2>

      {/* Coming Soon panel */}
      <div style={{
        margin: '3rem auto', maxWidth: 600, padding: '3rem 2.5rem',
        border: '1px solid rgba(0,212,255,0.15)',
        background: 'linear-gradient(135deg,rgba(0,212,255,0.04),rgba(0,102,255,0.02))',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Scan‑line decoration */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,212,255,0.02) 2px,rgba(0,212,255,0.02) 4px)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--neon-orange)', textTransform: 'uppercase', marginBottom: '1.5rem' }}>
            ⚡ STATUS: COMING SOON
          </div>

          <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem,6vw,4rem)', fontWeight: 900, letterSpacing: '0.1em', color: 'var(--neon-cyan)', textShadow: '0 0 40px rgba(0,212,255,0.4)', lineHeight: 1, marginBottom: '1.5rem' }}>
            MONETIZATION<br />
            <span style={{ color: 'var(--text-muted)', fontSize: '50%' }}>INCOMING</span>
          </div>

          <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.8, maxWidth: 440, margin: '0 auto 2rem' }}>
            Subscription tiers, Cyber Credits, and streak rewards are under construction.
            For now, the arena is <strong style={{ color: 'var(--neon-green)' }}>free for all operators</strong>.
          </p>

          {/* Planned tiers teaser */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2rem' }}>
            {[
              { label: 'Recruit',      price: 'Free',  color: 'var(--text-muted)' },
              { label: 'Operator Pro', price: '₹430/mo ≈ $5', color: 'var(--neon-cyan)', featured: true },
              { label: 'Cyber Warlord',price: '₹4300/mo ≈ $50', color: 'var(--neon-orange)' },
            ].map(t => (
              <div key={t.label} style={{
                padding: '0.75rem 1.25rem', border: `1px solid ${t.color}${t.featured ? '55' : '22'}`,
                background: t.featured ? `${t.color}0a` : 'transparent', flex: '1', minWidth: 130,
              }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: t.color, textTransform: 'uppercase' }}>{t.label}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 4 }}>{t.price}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.5rem', color: 'var(--text-muted)', marginTop: 6, opacity: 0.6 }}>LOCKED</div>
              </div>
            ))}
          </div>

          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--neon-green)', letterSpacing: '0.1em' }}>
            100-day streak → Pro free · 365-day streak → Warlord free (coming soon)
          </div>
        </div>
      </div>
    </section>
  )
}
