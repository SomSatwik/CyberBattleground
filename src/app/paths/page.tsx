import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getLearningPathsWithProgress, DIFFICULTY_CONFIG, CATEGORY_CONFIG } from '@/lib/challenges'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Learning Paths // CYBERBATTLEGROUND' }

export default async function LearningPathsPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const paths = await getLearningPathsWithProgress(session.user.id)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', color: 'var(--text-primary)', padding: '2rem', maxWidth: 1400, margin: '0 auto' }}>
      {/* Nav */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', flexWrap: 'wrap', gap: '1rem' }}>
        <Link href="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', letterSpacing: '0.1em' }}>
          ← DASHBOARD
        </Link>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <Link href="/challenges" style={{ color: 'var(--neon-cyan)', textDecoration: 'none' }}>ALL ROOMS</Link>
          <Link href="/leaderboard" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>LEADERBOARD</Link>
          <Link href="/profile" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>PROFILE</Link>
        </div>
      </nav>

      {/* Header */}
      <header style={{ marginBottom: '3rem', borderBottom: '2px solid var(--text-muted)', paddingBottom: '2rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', letterSpacing: '0.3em', color: 'var(--neon-green)', marginBottom: 8 }}>
          // STRUCTURED CURRICULUM //
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', color: '#fff', margin: '0 0 0.75rem', letterSpacing: '3px', textShadow: '0 0 20px rgba(0,212,255,0.4)' }}>
          LEARNING PATHS
        </h1>
        <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0, maxWidth: 720 }}>
          Ordered room sequences designed to take you from core fundamentals to real-world exploitation and defensive hardening.
        </p>
      </header>

      {/* Paths Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(460px, 1fr))', gap: '1.75rem' }}>
        {paths.map(path => {
          const dc = DIFFICULTY_CONFIG[path.difficulty]
          const cc = CATEGORY_CONFIG[path.category as keyof typeof CATEGORY_CONFIG]

          return (
            <div
              key={path.id}
              style={{
                background: 'rgba(10,18,32,0.92)',
                border: `1px solid ${path.accentColor}40`,
                borderTop: `4px solid ${path.accentColor}`,
                padding: '1.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.1rem',
                clipPath: 'polygon(14px 0%, 100% 0%, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0% 100%, 0% 14px)',
              }}
            >
              {/* Top Badges */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>
                <span style={{ color: cc?.color ?? path.accentColor, border: `1px solid ${path.accentColor}40`, background: `${path.accentColor}12`, padding: '3px 8px' }}>
                  {path.badgeIcon} {cc?.label.toUpperCase() ?? path.category}
                </span>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)' }}>~{path.estimatedHours} HRS</span>
                  <span style={{ color: dc.color, fontWeight: 700 }}>{dc.label}</span>
                </div>
              </div>

              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', color: '#fff', margin: '0 0 0.4rem', textTransform: 'uppercase' }}>
                  {path.title}
                </h2>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.96rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.55 }}>
                  {path.description}
                </p>
              </div>

              {/* Ordered Room Preview */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, background: 'rgba(0,0,0,0.35)', padding: '0.85rem', border: '1px solid rgba(255,255,255,0.06)' }}>
                {path.rooms.map(room => (
                  <div key={room.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>
                    <span style={{ color: room.isCompleted ? 'var(--neon-green)' : 'var(--text-primary)' }}>
                      {room.isCompleted ? '✓' : String(room.order).padStart(2, '0') + '.'} {room.challenge.name}
                    </span>
                    <span style={{ color: room.isCompleted ? 'var(--neon-green)' : 'var(--text-muted)', fontSize: '0.62rem' }}>
                      {room.challenge.solvedTasks}/{room.challenge.taskCount} TASKS
                    </span>
                  </div>
                ))}
              </div>

              {/* Progress Bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.65rem', marginBottom: 6 }}>
                  <span style={{ color: path.accentColor }}>
                    PROGRESS: {path.completedRoomsCount}/{path.totalRooms} ROOMS ({path.progressPercent}%)
                  </span>
                  <span style={{ color: 'var(--neon-orange)' }}>
                    {path.totalPoints} PTS · +{path.totalXp} XP
                  </span>
                </div>
                <div style={{ height: 7, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${path.progressPercent}%`,
                      background: `linear-gradient(90deg, ${path.accentColor}, var(--neon-green))`,
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
              </div>

              <Link
                href={`/paths/${path.slug}`}
                style={{
                  marginTop: 'auto',
                  display: 'block',
                  textAlign: 'center',
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--bg-void)',
                  background: path.progressPercent === 100
                    ? 'linear-gradient(135deg, var(--neon-green), #00cc66)'
                    : `linear-gradient(135deg, ${path.accentColor}, var(--neon-blue))`,
                  padding: '0.9rem',
                  textDecoration: 'none',
                  clipPath: 'polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%)',
                }}
              >
                {path.progressPercent === 100
                  ? '✓ REVIEW COMPLETED PATH →'
                  : path.completedRoomsCount > 0
                  ? '⚡ CONTINUE PATH →'
                  : '⚡ START LEARNING PATH →'}
              </Link>
            </div>
          )
        })}
      </div>
    </div>
  )
}
