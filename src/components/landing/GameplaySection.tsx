const RED_ACTIONS = [
  { pts: '+150', name: 'exploit_vulnerability', tag: 'RCE' },
  { pts: '+200', name: 'capture_flag',          tag: 'CTF' },
  { pts: '+300', name: 'privilege_escalation',  tag: 'PRIVESC' },
  { pts: '+100', name: 'lateral_movement',      tag: 'PIVOT' },
  { pts: '+250', name: 'data_exfiltration',     tag: 'EXFIL' },
]
const BLUE_ACTIONS = [
  { pts: '+120', name: 'patch_vulnerability',   tag: 'PATCH' },
  { pts: '+80',  name: 'detect_attack',         tag: 'DETECT' },
  { pts: '+180', name: 'restore_service',       tag: 'RESTORE' },
  { pts: '+100', name: 'isolate_node',          tag: 'ISOLATE' },
  { pts: '+130', name: 'revoke_access',         tag: 'REVOKE' },
]

export default function GameplaySection() {
  return (
    <section id="gameplay" style={{ background: 'linear-gradient(to bottom, var(--bg-void), var(--bg-deep), var(--bg-void))', maxWidth: '100%', padding: '6rem 0' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.3em', color: 'var(--neon-cyan)', textTransform: 'uppercase', marginBottom: '1rem' }}>// Game Mechanics //</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)' }}>HOW THE BATTLE WORKS</h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--text-secondary)', maxWidth: 600, margin: '1rem auto 0', lineHeight: 1.8 }}>
            6 operators. 2 teams. 7 rounds. First to capture flags, exploit vulnerabilities, and dominate the network wins.
          </p>
        </div>
      </div>

      {/* Teams grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, border: '1px solid rgba(0,212,255,0.1)', maxWidth: 1400, margin: '0 auto' }}>
        {/* Red Team */}
        <div style={{ padding: '3rem', background: 'linear-gradient(135deg, rgba(255,34,68,0.06) 0%, rgba(255,34,68,0.02) 50%, transparent)', borderRight: '1px solid rgba(255,34,68,0.15)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ width: 50, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', border: '1px solid var(--neon-red)', background: 'rgba(255,34,68,0.1)', boxShadow: '0 0 20px rgba(255,34,68,0.3)', color: 'var(--neon-red)', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}>⚔</div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--neon-red)', textShadow: '0 0 20px rgba(255,34,68,0.5)' }}>Red Team</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Offense · Exploitation · Attack</div>
            </div>
          </div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {RED_ACTIONS.map(a => (
              <li key={a.name} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)', borderLeft: '3px solid var(--neon-red)', transition: 'all 0.3s' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', fontWeight: 700, color: 'var(--neon-red)', minWidth: 60, textAlign: 'right' }}>{a.pts}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-secondary)', flex: 1 }}>{a.name}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.08)', padding: '0.1rem 0.4rem' }}>{a.tag}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Blue Team */}
        <div style={{ padding: '3rem', background: 'linear-gradient(135deg, rgba(0,212,255,0.06) 0%, rgba(0,212,255,0.02) 50%, transparent)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ width: 50, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', border: '1px solid var(--neon-cyan)', background: 'rgba(0,212,255,0.1)', boxShadow: '0 0 20px rgba(0,212,255,0.3)', color: 'var(--neon-cyan)', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}>🛡</div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--neon-cyan)', textShadow: '0 0 20px rgba(0,212,255,0.5)' }}>Blue Team</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Defense · Monitoring · Response</div>
            </div>
          </div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {BLUE_ACTIONS.map(a => (
              <li key={a.name} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)', borderLeft: '3px solid var(--neon-cyan)', transition: 'all 0.3s' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', fontWeight: 700, color: 'var(--neon-cyan)', minWidth: 60, textAlign: 'right' }}>{a.pts}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-secondary)', flex: 1 }}>{a.name}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.08)', padding: '0.1rem 0.4rem' }}>{a.tag}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Round tracker */}
        <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'rgba(0,0,0,0.5)', borderTop: '1px solid rgba(255,255,255,0.05)', gap: '3rem' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.7rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>ROUND TRACKER</div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[...Array(7)].map((_, i) => (
              <div key={i} style={{ width: 20, height: 20, clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)', background: i < 2 ? 'var(--neon-red)' : i < 3 ? 'var(--neon-cyan)' : 'rgba(255,255,255,0.1)', boxShadow: i < 2 ? '0 0 10px var(--neon-red)' : i < 3 ? '0 0 10px var(--neon-cyan)' : 'none' }} />
            ))}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>FIRST TO 7 ROUNDS WINS</div>
        </div>
      </div>
    </section>
  )
}
