import { auth } from '@/lib/auth'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { getLearningPathsWithProgress, DIFFICULTY_CONFIG, CATEGORY_CONFIG } from '@/lib/challenges'

export const dynamic = 'force-dynamic'

export default async function LearningPathDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const [session, { slug }] = await Promise.all([auth(), params])
  if (!session?.user?.id) redirect('/login')

  const paths = await getLearningPathsWithProgress(session.user.id)
  const path = paths.find(p => p.slug === slug)
  if (!path) notFound()

  const dc = DIFFICULTY_CONFIG[path.difficulty]
  const cc = CATEGORY_CONFIG[path.category as keyof typeof CATEGORY_CONFIG]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', color: 'var(--text-primary)', padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
      {/* Top Nav */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>
        <Link href="/paths" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>← ALL LEARNING PATHS</Link>
        <div style={{ display: 'flex', gap: '1.25rem' }}>
          <Link href="/challenges" style={{ color: 'var(--neon-cyan)', textDecoration: 'none' }}>ALL ROOMS</Link>
          <Link href="/profile" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>PROFILE</Link>
        </div>
      </nav>

      {/* Path Overview Card */}
      <div style={{
        background: 'rgba(10,18,32,0.95)',
        border: `1px solid ${path.accentColor}40`,
        borderLeft: `5px solid ${path.accentColor}`,
        padding: '2rem',
        marginBottom: '2.5rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>
          <span style={{ color: path.accentColor, border: `1px solid ${path.accentColor}40`, background: `${path.accentColor}12`, padding: '4px 10px' }}>
            {path.badgeIcon} {cc?.label.toUpperCase() ?? path.category} PATH
          </span>
          <div style={{ display: 'flex', gap: 14 }}>
            <span style={{ color: dc.color, fontWeight: 700 }}>{dc.label}</span>
            <span style={{ color: 'var(--text-muted)' }}>~{path.estimatedHours} HOURS</span>
            <span style={{ color: 'var(--neon-orange)' }}>{path.totalPoints} PTS / +{path.totalXp} XP</span>
          </div>
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 2.75rem)', color: '#fff', margin: '0 0 0.75rem', textTransform: 'uppercase' }}>
          {path.title}
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 1.5rem' }}>
          {path.description}
        </p>

        {/* Path Progress Bar */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', marginBottom: 8 }}>
            <span style={{ color: path.progressPercent === 100 ? 'var(--neon-green)' : path.accentColor }}>
              PATH COMPLETION: {path.completedRoomsCount} OF {path.totalRooms} ROOMS COMPLETED
            </span>
            <span style={{ color: '#fff', fontWeight: 700 }}>{path.progressPercent}%</span>
          </div>
          <div style={{ height: 10, background: 'rgba(255,255,255,0.07)', overflow: 'hidden', border: '1px solid rgba(0,212,255,0.15)' }}>
            <div
              style={{
                height: '100%',
                width: `${path.progressPercent}%`,
                background: `linear-gradient(90deg, ${path.accentColor}, var(--neon-green))`,
                boxShadow: '0 0 12px rgba(0,255,136,0.4)',
                transition: 'width 0.4s ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* Ordered Rooms Sequence */}
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', letterSpacing: '0.25em', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
        // MODULE SEQUENCE ({path.rooms.length} ROOMS) //
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {path.rooms.map((room, idx) => {
          const ch = room.challenge
          const rdc = DIFFICULTY_CONFIG[ch.difficulty]
          const isNext = !room.isCompleted && path.rooms.slice(0, idx).every(prev => prev.isCompleted)
          const borderColor = room.isCompleted
            ? 'var(--neon-green)'
            : room.activeSessionId || isNext
            ? path.accentColor
            : 'rgba(0,212,255,0.15)'

          return (
            <div
              key={room.id}
              style={{
                background: room.isCompleted ? 'rgba(0,255,136,0.04)' : 'rgba(6,11,18,0.95)',
                border: `1px solid ${borderColor}`,
                borderLeft: `4px solid ${borderColor}`,
                padding: '1.4rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1.5rem',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem', flex: '1 1 500px' }}>
                {/* Step Number Circle */}
                <div style={{
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1rem',
                  fontWeight: 900,
                  border: `2px solid ${borderColor}`,
                  color: room.isCompleted ? 'var(--neon-green)' : path.accentColor,
                  background: 'rgba(0,0,0,0.4)',
                }}>
                  {room.isCompleted ? '✓' : String(room.order).padStart(2, '0')}
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: '#fff', margin: 0, textTransform: 'uppercase' }}>
                      {ch.name}
                    </h2>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: rdc.color, border: `1px solid ${rdc.color}50`, padding: '2px 7px' }}>
                      {rdc.label}
                    </span>
                    {room.isCompleted && (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--neon-green)', background: 'rgba(0,255,136,0.1)', padding: '2px 7px' }}>
                        ✓ COMPLETED
                      </span>
                    )}
                    {room.activeSessionId && !room.isCompleted && (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--neon-orange)', background: 'rgba(255,153,0,0.1)', padding: '2px 7px' }}>
                        ● LAB RUNNING
                      </span>
                    )}
                  </div>

                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.92rem', color: 'var(--text-secondary)', margin: '0 0 0.5rem' }}>
                    {room.note || ch.tagline}
                  </p>

                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-muted)', display: 'flex', gap: 16 }}>
                    <span>TASKS: <strong style={{ color: 'var(--neon-cyan)' }}>{ch.solvedTasks}/{ch.taskCount}</strong></span>
                    <span>REWARD: <strong style={{ color: 'var(--neon-orange)' }}>{ch.points} PTS</strong></span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                {room.activeSessionId && !room.isCompleted && (
                  <Link
                    href={`/lab/${room.activeSessionId}`}
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      letterSpacing: '0.12em',
                      color: 'var(--bg-void)',
                      background: 'var(--neon-green)',
                      padding: '0.75rem 1.25rem',
                      textDecoration: 'none',
                      clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
                    }}
                  >
                    RESUME LAB →
                  </Link>
                )}
                <Link
                  href={`/challenges/${ch.slug}`}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    letterSpacing: '0.1em',
                    color: room.isCompleted ? 'var(--neon-green)' : 'var(--neon-cyan)',
                    border: `1px solid ${room.isCompleted ? 'var(--neon-green)' : 'var(--neon-cyan)'}`,
                    padding: '0.75rem 1.25rem',
                    textDecoration: 'none',
                  }}
                >
                  {room.isCompleted ? 'REVIEW ROOM' : 'ENTER ROOM →'}
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
