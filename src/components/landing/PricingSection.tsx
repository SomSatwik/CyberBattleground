import Link from 'next/link'

const PLANS = [
  {
    tier: 'FREE', label: 'Recruit', priceInr: 0, priceUsd: 0,
    desc: 'Get started. Learn the battlefield.',
    features: ['3 matches/day', 'Public leaderboard', 'Basic rank tracking', 'Community access'],
    locked: ['Priority queue', 'Private lobbies', 'Pro badge', 'Cyber Credits bonus'],
    cta: 'Join Free', ctaStyle: 'ghost',
  },
  {
    tier: 'PRO', label: 'Operator', priceInr: 430, priceUsd: 5,
    desc: 'Unlimited combat. Priority access. Ranked competitions.',
    features: ['Unlimited matches', 'Priority queue', 'Pro operator badge', 'Full match history', 'Advanced stats', '50⚡ Credits/mo bonus'],
    locked: ['Private lobbies', 'API access'],
    cta: 'Go Pro', ctaStyle: 'featured', featured: true,
  },
  {
    tier: 'ENTERPRISE', label: 'Cyber Warlord', priceInr: 4300, priceUsd: 50,
    desc: 'For elite operators who demand total dominance.',
    features: ['All Pro features', 'Private lobbies', 'Custom environments', 'API access', 'Dedicated support', '200⚡ Credits/mo bonus'],
    locked: [],
    cta: 'Go Enterprise', ctaStyle: 'red',
  },
]

const STREAK_MILESTONES = [
  { days: 100, reward: 'Pro for 1 month', icon: '🔥' },
  { days: 365, reward: 'Enterprise for 1 month', icon: '⚡' },
]

const CREDIT_PACKS = [
  { credits: 500,  priceInr: 99,  label: 'Starter' },
  { credits: 1500, priceInr: 249, label: 'Plus', popular: true },
  { credits: 5000, priceInr: 699, label: 'Mega' },
]

export default function PricingSection() {
  return (
    <section id="pricing" style={{ padding: '6rem 2rem', maxWidth: 1400, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.3em', color: 'var(--neon-cyan)', textTransform: 'uppercase', marginBottom: '1rem' }}>// Access Tiers //</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)' }}>CHOOSE YOUR PATH</h2>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--text-secondary)', maxWidth: 600, margin: '1rem auto 0', lineHeight: 1.8 }}>
          Pay to play, grind your way up, or earn Cyber Credits. Every path leads to the arena.
        </p>
      </div>

      {/* ─── Subscription Plans ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '3rem' }}>
        {PLANS.map(plan => (
          <div key={plan.tier} style={{
            background: plan.featured ? 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(0,102,255,0.04))' : 'var(--bg-deep)',
            border: plan.featured ? '1px solid rgba(0,212,255,0.2)' : 'none',
            padding: '3rem 2rem', position: 'relative', overflow: 'hidden',
            zIndex: plan.featured ? 1 : 0,
            margin: plan.featured ? '-1px' : 0,
          }}>
            {plan.featured && (
              <div style={{ position: 'absolute', top: 12, right: 12, fontFamily: 'var(--font-mono)', fontSize: '0.55rem', letterSpacing: '0.2em', color: 'var(--neon-cyan)', background: 'rgba(0,212,255,0.15)', padding: '0.2rem 0.6rem' }}>MOST POPULAR</div>
            )}
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--neon-cyan)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {plan.label}
              <div style={{ flex: 1, height: 1, background: 'rgba(0,212,255,0.2)' }} />
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{plan.label.toUpperCase()}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.3rem', marginBottom: '0.25rem' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 900, color: plan.priceInr === 0 ? 'var(--text-secondary)' : 'var(--neon-cyan)', textShadow: plan.priceInr === 0 ? 'none' : '0 0 20px rgba(0,212,255,0.4)' }}>
                {plan.priceInr === 0 ? 'Free' : `₹${plan.priceInr.toLocaleString('en-IN')}`}
              </span>
              {plan.priceInr > 0 && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)' }}>/mo</span>}
            </div>
            {plan.priceUsd > 0 && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--neon-green)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
                ≈ ${plan.priceUsd} USD / mo
              </div>
            )}
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.6 }}>{plan.desc}</p>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '2rem' }}>
              {plan.features.map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'var(--neon-cyan)' }}>▸</span>{f}
                </li>
              ))}
              {plan.locked.map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)', opacity: 0.4 }}>
                  <span>▸</span>{f}
                </li>
              ))}
            </ul>
            <Link href="/login" style={{
              display: 'block', width: '100%', textAlign: 'center',
              fontFamily: 'var(--font-display)', fontSize: '0.75rem', fontWeight: 700,
              letterSpacing: '0.15em', textTransform: 'uppercase', padding: '0.85rem',
              border: plan.ctaStyle === 'featured' ? 'none' : '1px solid rgba(0,212,255,0.3)',
              background: plan.ctaStyle === 'featured' ? 'var(--neon-cyan)' : plan.ctaStyle === 'red' ? 'rgba(255,34,68,0.1)' : 'transparent',
              color: plan.ctaStyle === 'featured' ? 'var(--bg-void)' : plan.ctaStyle === 'red' ? 'var(--neon-red)' : 'var(--neon-cyan)',
              cursor: 'pointer', textDecoration: 'none',
              clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
              boxShadow: plan.ctaStyle === 'featured' ? '0 0 30px rgba(0,212,255,0.4)' : 'none',
              transition: 'all 0.3s',
            }}>{plan.cta}</Link>
          </div>
        ))}
      </div>

      {/* ─── Streak Unlock Path ─── */}
      <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(0,212,255,0.1)', padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.25em', color: 'var(--neon-green)', textTransform: 'uppercase', marginBottom: '1.5rem' }}>
          🔥 The Grind Path — Earn Premium For Free
        </div>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          {STREAK_MILESTONES.map(m => (
            <div key={m.days} style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: 260, background: 'rgba(0,255,136,0.04)', border: '1px solid rgba(0,255,136,0.1)', padding: '1rem 1.5rem' }}>
              <div style={{ fontSize: '2rem' }}>{m.icon}</div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: 'var(--neon-green)', letterSpacing: '0.1em' }}>{m.days}-Day Streak</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: 4 }}>Unlocks {m.reward}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--text-muted)', marginTop: 2 }}>Expires after 30 days — grind again to renew</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── Cyber Credits Shop ─── */}
      <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,102,0,0.1)', padding: '2rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.25em', color: 'var(--neon-orange)', textTransform: 'uppercase', marginBottom: '1.5rem' }}>
          ⚡ Cyber Credits Shop — Buy cosmetics, skins & upgrades
        </div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {CREDIT_PACKS.map(pack => (
            <div key={pack.credits} style={{ flex: 1, minWidth: 160, border: `1px solid ${pack.popular ? 'rgba(255,102,0,0.4)' : 'rgba(255,255,255,0.06)'}`, background: pack.popular ? 'rgba(255,102,0,0.06)' : 'rgba(0,0,0,0.2)', padding: '1.5rem', textAlign: 'center', position: 'relative' }}>
              {pack.popular && <div style={{ position: 'absolute', top: -1, right: 12, fontFamily: 'var(--font-mono)', fontSize: '0.5rem', letterSpacing: '0.15em', color: 'var(--neon-orange)', background: 'rgba(255,102,0,0.2)', padding: '0.15rem 0.5rem' }}>BEST VALUE</div>}
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 900, color: 'var(--neon-orange)', textShadow: '0 0 15px rgba(255,102,0,0.4)' }}>⚡{pack.credits.toLocaleString()}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>{pack.label} Pack</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>₹{pack.priceInr}</div>
            </div>
          ))}
        </div>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
          Credits earned free: +10⚡ per match win · +5⚡ per match played · +25⚡ streak bonus
        </p>
      </div>
    </section>
  )
}
