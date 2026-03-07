'use client'

const MOCK_PLAYERS = [
  { rank: 1,  name: 'Ghost_R00t',   username: 'ghost_r00t',  rankTier: 'CYBER_WARLORD', role: 'RED',  score: 142800, badge: '⚡', wins: 89 },
  { rank: 2,  name: 'NullByte_X',   username: 'nullbyte_x',  rankTier: 'ELITE',         role: 'BLUE', score: 118400, badge: '💠', wins: 74 },
  { rank: 3,  name: 'BlueSentinel', username: 'bluesentinel',rankTier: 'ELITE',         role: 'BLUE', score: 98200,  badge: '💠', wins: 61 },
  { rank: 4,  name: 'PhantomOps',   username: 'phantomops',  rankTier: 'SPECIALIST',    role: 'RED',  score: 67400,  badge: '🔷', wins: 48 },
  { rank: 5,  name: 'CipherKnight', username: 'cipherknight',rankTier: 'SPECIALIST',    role: 'RED',  score: 52100,  badge: '🔷', wins: 39 },
]

const RANK_STYLES: Record<number, { cls: string; color: string }> = {
  1: { cls: 'gold',   color: '#ffd700' },
  2: { cls: 'silver', color: '#c0c0c0' },
  3: { cls: 'bronze', color: '#cd7f32' },
}
const ROLE_BADGE_COLORS: Record<string, string> = { RED: 'var(--neon-red)', BLUE: 'var(--neon-cyan)' }

export default function LeaderboardSection() {
  return (
    <section id="leaderboard" style={{ padding: '6rem 2rem', maxWidth: 1400, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.3em', color: 'var(--neon-cyan)', textTransform: 'uppercase', marginBottom: '1rem' }}>// Live Rankings //</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)' }}>TOP OPERATORS</h2>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid rgba(0,212,255,0.1)' }}>
        <thead>
          <tr style={{ background: 'rgba(0,212,255,0.05)', borderBottom: '1px solid rgba(0,212,255,0.15)' }}>
            {['#', 'Operator', 'Role', 'Rank', 'Score', 'Wins'].map(h => (
              <th key={h} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase', padding: '0.75rem 1rem', textAlign: 'left' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MOCK_PLAYERS.map(p => {
            const rankStyle = RANK_STYLES[p.rank]
            const maxScore = MOCK_PLAYERS[0].score
            return (
              <tr key={p.username} style={{
                borderBottom: '1px solid rgba(255,255,255,0.04)',
                background: p.rank === 1 ? 'rgba(255,215,0,0.04)' : p.rank === 2 ? 'rgba(192,192,192,0.03)' : p.rank === 3 ? 'rgba(205,127,50,0.03)' : 'transparent',
                transition: 'background 0.2s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,212,255,0.03)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = p.rank <= 3 ? (p.rank === 1 ? 'rgba(255,215,0,0.04)' : p.rank === 2 ? 'rgba(192,192,192,0.03)' : 'rgba(205,127,50,0.03)') : 'transparent' }}
              >
                <td style={{ padding: '0.75rem 1rem' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, color: rankStyle?.color ?? 'var(--text-muted)' }}>{p.rank}</span>
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 28, height: 28, border: '1px solid rgba(0,212,255,0.2)', background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(0,102,255,0.15))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', color: 'var(--neon-cyan)', fontFamily: 'var(--font-display)' }}>
                      {p.name.slice(0,2).toUpperCase()}
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-primary)' }}>{p.name}</span>
                  </div>
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', padding: '0.1rem 0.4rem', border: `1px solid ${ROLE_BADGE_COLORS[p.role]}44`, color: ROLE_BADGE_COLORS[p.role] }}>{p.role}</span>
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>{p.badge} {p.rankTier.replace('_', ' ')}</span>
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', color: 'var(--neon-cyan)', textShadow: '0 0 10px rgba(0,212,255,0.3)' }}>{p.score.toLocaleString()}</span>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', flex: 1 }}>
                        <div style={{ height: '100%', width: `${(p.score / maxScore) * 100}%`, background: 'linear-gradient(to right, rgba(0,212,255,0.3), var(--neon-cyan))' }} />
                      </div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem 1rem', fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-secondary)' }}>{p.wins}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
