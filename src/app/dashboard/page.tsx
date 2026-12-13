import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import QueueSystem from '@/components/dashboard/QueueSystem'
import TutorialOverlay from '@/components/dashboard/TutorialOverlay'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'DASHBOARD // CYBERBATTLEGROUND' }

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true, username: true, rankTier: true, totalPoints: true,
      currentStreak: true, cyberCredits: true, 
      _count: { select: { teamMembers: true } } // effectively match count
    },
  })

  // If the user doesn't exist in DB (e.g. wiped), force re-login
  if (!user) redirect('/api/auth/signout')

  const matchCount = user._count.teamMembers
  const isNewUser = matchCount === 0 && user.totalPoints === 0

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', padding: '2rem 1rem', position: 'relative' }}>
      {/* Background decorations */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '40vh', background: 'radial-gradient(ellipse at top, rgba(0,212,255,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 100, right: 100, width: 300, height: 300, border: '1px solid rgba(0,212,255,0.05)', borderRadius: '50%', pointerEvents: 'none' }} />
      
      {/* Top Nav */}
      <nav style={{ maxWidth: 1200, margin: '0 auto 3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          <span style={{ color: 'var(--neon-red)' }}>[</span>
          <span style={{ color: 'var(--neon-cyan)', textShadow: '0 0 10px rgba(0,212,255,0.5)' }}> CBG </span>
          <span style={{ color: 'var(--neon-red)' }}>]</span>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <Link href="/paths" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--neon-green)', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Paths</Link>
          <Link href="/challenges" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--neon-cyan)', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Rooms</Link>
          <Link href="/leaderboard" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Leaderboard</Link>
          <Link href="/profile" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Profile</Link>
          <Link href="/practice" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Sandbox</Link>
          <Link href="/api/auth/signout" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--neon-red)', textDecoration: 'none', border: '1px solid rgba(255,34,68,0.3)', padding: '0.4rem 0.8rem', textTransform: 'uppercase' }}>Disconnect</Link>
        </div>
      </nav>

      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) 2fr minmax(250px, 1fr)', gap: '2rem', alignItems: 'start' }}>
        
        {/* Left Column: Player Profile */}
        <section style={{ border: '1px solid rgba(0,212,255,0.15)', background: 'rgba(10,18,32,0.6)', padding: '1.5rem' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2rem', color: 'var(--neon-cyan)', textTransform: 'uppercase', marginBottom: '1rem' }}>// OPERATOR DOSSIER //</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 900, letterSpacing: '0.05em', color: 'var(--text-primary)', textTransform: 'uppercase', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'var(--neon-green)', textShadow: '0 0 10px rgba(0,255,136,0.6)' }}>●</span>
            {user.username || 'UNKNOWN_OPERATOR'}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {[
              { label: 'Rank', value: user.rankTier, color: 'var(--neon-orange)' },
              { label: 'Points', value: user.totalPoints.toLocaleString(), color: 'var(--neon-cyan)' },
              { label: 'Matches', value: matchCount, color: 'var(--text-primary)' },
              { label: 'Streak', value: `${user.currentStreak} Days`, color: 'var(--neon-green)' },
            ].map(stat => (
              <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{stat.label}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: stat.color }}>{stat.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Center Column: Match Queue System */}
        <section>
          <QueueSystem rank={user.rankTier} matchCount={matchCount} />
        </section>

        {/* Right Column: Status / Notifications */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.3)', padding: '1.5rem' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '1rem' }}>SYSTEM STATUS</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              <div style={{ width: 6, height: 6, background: 'var(--neon-green)' }} /> Database Connected
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 8 }}>
              <div style={{ width: 6, height: 6, background: 'var(--neon-green)' }} /> Matchmaker Online
            </div>
          </div>

          <div style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(180deg, rgba(255,153,0,0.05) 0%, transparent 100%)', padding: '1.5rem' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2rem', color: 'var(--neon-orange)', textTransform: 'uppercase', marginBottom: '1rem' }}>DAILY BRIEFING</div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              New vulnerabilities detected in the DB. Operators are advised to practice in the <Link href="/practice" style={{ color: 'var(--neon-cyan)' }}>Sandbox</Link> before entering ranked queue.
            </p>
          </div>
        </section>
      </div>

      {isNewUser && <TutorialOverlay />}
    </div>
  )
}
