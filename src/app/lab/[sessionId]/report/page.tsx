import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { DIFFICULTY_CONFIG, CATEGORY_CONFIG } from '@/lib/challenges'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ sessionId: string }>
}

export default async function LabReportPage({ params }: Props) {
  const [session, { sessionId }] = await Promise.all([auth(), params])
  if (!session?.user?.id) redirect('/login')

  const labSession = await db.challengeSession.findUnique({
    where: { id: sessionId },
    include: {
      challenge: {
        include: {
          objectives: { orderBy: { order: 'asc' } },
          tasks: {
            orderBy: { order: 'asc' },
            include: { questions: { orderBy: { order: 'asc' } } },
          },
        },
      },
      completions: {
        include: { objective: true },
        orderBy: { completedAt: 'asc' },
      },
      taskCompletions: {
        orderBy: { completedAt: 'asc' },
      },
      events: {
        orderBy: { timestamp: 'asc' },
      },
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          rankTier: true,
          image: true,
        },
      },
    },
  })

  if (!labSession) redirect('/challenges')

  // Security guard: Only the session owner or admin can view the report
  if (labSession.userId !== session.user.id && !session.user.isAdmin) {
    redirect('/challenges')
  }

  const { challenge, user, completions, taskCompletions, events } = labSession
  const hasTasks = challenge.tasks.length > 0
  const dc = DIFFICULTY_CONFIG[challenge.difficulty]
  const cc = CATEGORY_CONFIG[challenge.category as keyof typeof CATEGORY_CONFIG]

  const startTime = labSession.startedAt.getTime()
  const durationSec = labSession.timeTakenSec ?? Math.floor(((labSession.completedAt ?? new Date()).getTime() - startTime) / 1000)
  const durationFormatted = `${Math.floor(durationSec / 60)}m ${durationSec % 60}s`

  const formatOffset = (date: Date) => {
    const diff = Math.max(0, Math.floor((date.getTime() - startTime) / 1000))
    const m = Math.floor(diff / 60)
    const s = diff % 60
    return `+${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const panel: React.CSSProperties = {
    background: 'rgba(6,11,18,0.95)',
    border: '1px solid rgba(0,212,255,0.15)',
    padding: '1.5rem',
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', color: 'var(--text-primary)', padding: '2rem', fontFamily: 'var(--font-mono)' }}>
      <div style={{ maxWidth: 1050, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* Top Control Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link href="/challenges" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.72rem' }}>
            ← BACK TO MISSIONS
          </Link>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Link
              href={`/lab/${sessionId}`}
              style={{
                color: 'var(--neon-cyan)', border: '1px solid rgba(0,212,255,0.3)',
                padding: '0.4rem 1rem', fontSize: '0.65rem', textDecoration: 'none',
              }}
            >
              MISSION TERMINAL
            </Link>
          </div>
        </div>

        {/* Official SOC Dossier Header */}
        <div style={{ ...panel, position: 'relative', overflow: 'hidden', borderLeft: '4px solid var(--neon-cyan)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--neon-red)', textTransform: 'uppercase' }}>
                // TOP SECRET // POST-OPERATION AFTER-ACTION REPORT //
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: '#fff', margin: '6px 0', textTransform: 'uppercase' }}>
                INCIDENT SUMMARY: {challenge.name}
              </h1>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                INCIDENT ID: <span style={{ color: 'var(--neon-cyan)' }}>{labSession.id}</span> · DATE: {new Date(labSession.startedAt).toLocaleString()}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <span style={{ color: dc.color, background: `${dc.color}15`, border: `1px solid ${dc.color}40`, padding: '4px 10px', fontSize: '0.65rem', fontWeight: 700 }}>
                THREAT: {dc.label}
              </span>
              <span style={{ color: 'var(--neon-green)', background: 'rgba(0,255,136,0.1)', border: '1px solid var(--neon-green)', padding: '4px 10px', fontSize: '0.65rem', fontWeight: 700 }}>
                {labSession.status === 'COMPLETED' ? 'STATUS: NEUTRALIZED' : 'STATUS: IN_PROGRESS'}
              </span>
            </div>
          </div>
        </div>

        {/* Overview Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
          {[
            { label: 'OPERATOR', val: user.username ?? user.name ?? 'Unknown', sub: user.rankTier, color: 'var(--neon-cyan)' },
            { label: 'OPERATION TIME', val: durationFormatted, sub: `${durationSec}s total`, color: 'var(--neon-green)' },
            { label: 'SCORE EARNED', val: `+${labSession.pointsEarned} PTS`, sub: `+${labSession.xpEarned} XP`, color: 'var(--neon-cyan)' },
            { label: hasTasks ? 'TASKS CLEARED' : 'OBJECTIVES CLEARED', val: hasTasks ? `${taskCompletions.length}/${challenge.tasks.length}` : `${completions.length}/${challenge.objectives.length}`, sub: `${labSession.hintsUsedCount} hints used`, color: 'var(--neon-orange)' },
          ].map(({ label, val, sub, color }) => (
            <div key={label} style={panel}>
              <div style={{ fontSize: '0.55rem', letterSpacing: '0.2em', color: 'var(--text-muted)' }}>{label}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color, margin: '6px 0 2px', fontWeight: 700 }}>{val}</div>
              <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)' }}>{sub}</div>
            </div>
          ))}
        </div>

        {/* Main Content: Attack Path + Event Log */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          
          {/* Left: Attack Chain Breakdown */}
          <div style={panel}>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--neon-cyan)', borderBottom: '1px solid rgba(0,212,255,0.1)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
              // ATTACK VECTOR EXECUTION //
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {hasTasks
                ? challenge.tasks.map((task, i) => {
                    const tc = taskCompletions.find(c => c.taskId === task.id)
                    const isCleared = !!tc
                    const pts = task.questions.reduce((s, q) => s + q.points, 0)
                    return (
                      <div
                        key={task.id}
                        style={{
                          padding: '0.85rem',
                          background: isCleared ? 'rgba(0,255,136,0.04)' : 'rgba(255,255,255,0.02)',
                          border: `1px solid ${isCleared ? 'rgba(0,255,136,0.3)' : 'rgba(255,255,255,0.08)'}`,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <div style={{ fontSize: '0.72rem', color: isCleared ? 'var(--neon-green)' : 'var(--text-muted)', fontWeight: 700 }}>
                            {isCleared ? '✓' : '○'} TASK {i + 1}: {task.title}
                          </div>
                          <span style={{ fontSize: '0.6rem', color: isCleared ? 'var(--neon-green)' : 'var(--text-muted)' }}>
                            +{pts} PTS
                          </span>
                        </div>
                        <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                          {task.questions.length} checkpoint question(s)
                        </div>
                        {tc && (
                          <div style={{ fontSize: '0.55rem', color: 'var(--neon-cyan)', marginTop: 6 }}>
                            Completed at: {formatOffset(tc.completedAt)}
                          </div>
                        )}
                      </div>
                    )
                  })
                : challenge.objectives.map((obj, i) => {
                    const completion = completions.find(c => c.objectiveId === obj.id)
                    const isCleared = !!completion

                    return (
                      <div
                        key={obj.id}
                        style={{
                          padding: '0.85rem',
                          background: isCleared ? 'rgba(0,255,136,0.04)' : 'rgba(255,255,255,0.02)',
                          border: `1px solid ${isCleared ? 'rgba(0,255,136,0.3)' : 'rgba(255,255,255,0.08)'}`,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <div style={{ fontSize: '0.72rem', color: isCleared ? 'var(--neon-green)' : 'var(--text-muted)', fontWeight: 700 }}>
                            {isCleared ? '✓' : '○'} STEP {i + 1}: {obj.title}
                          </div>
                          <span style={{ fontSize: '0.6rem', color: isCleared ? 'var(--neon-green)' : 'var(--text-muted)' }}>
                            +{obj.points} PTS
                          </span>
                        </div>
                        <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                          {obj.description}
                        </div>
                        {completion && (
                          <div style={{ fontSize: '0.55rem', color: 'var(--neon-cyan)', marginTop: 6 }}>
                            Captured at: {formatOffset(completion.completedAt)}
                          </div>
                        )}
                      </div>
                    )
                  })}
            </div>
          </div>

          {/* Right: Chronological SOC Incident Timeline */}
          <div style={panel}>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--neon-cyan)', borderBottom: '1px solid rgba(0,212,255,0.1)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
              // CHRONOLOGICAL SOC TIMELINE //
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {events.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem', fontStyle: 'italic' }}>
                  No telemetry recorded during this session.
                </div>
              ) : (
                events.map(ev => {
                  const offset = formatOffset(ev.timestamp)
                  const isFlag = ev.eventType === 'FLAG_CAPTURED'
                  const isComplete = ev.eventType === 'CHALLENGE_COMPLETE'
                  const isHint = ev.eventType === 'HINT_USED'
                  const evColor = isComplete
                    ? 'var(--neon-green)'
                    : isFlag
                    ? 'var(--neon-cyan)'
                    : isHint
                    ? 'var(--neon-orange)'
                    : 'var(--text-secondary)'

                  return (
                    <div
                      key={ev.id}
                      style={{
                        padding: '0.65rem 0.85rem',
                        background: 'rgba(0,0,0,0.3)',
                        borderLeft: `3px solid ${evColor}`,
                        borderTop: '1px solid rgba(255,255,255,0.04)',
                        borderRight: '1px solid rgba(255,255,255,0.04)',
                        borderBottom: '1px solid rgba(255,255,255,0.04)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                        <span style={{ fontSize: '0.58rem', color: evColor, fontWeight: 700 }}>
                          [{offset}] {ev.eventType}
                        </span>
                        <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>
                          {new Date(ev.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.64rem', color: 'var(--text-primary)' }}>
                        {ev.description}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>

        </div>

        {/* Remediation & Blue Team Hardening Guidance */}
        <div style={{ ...panel, borderTop: '2px solid var(--neon-orange)' }}>
          <div style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--neon-orange)', marginBottom: 8 }}>
            // DEFENSIVE REMEDIATION & ROOT CAUSE ANALYSIS //
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
            Target environment <strong style={{ color: '#fff' }}>{challenge.dockerImage}</strong> was audited for <strong>{challenge.category}</strong> vulnerabilities.
            Defenders should implement strict input validation, parameterize all SQL queries, enforce role-based access control (RBAC), and rotate hardcoded credentials to mitigate this attack path in production systems.
          </p>
        </div>

      </div>
    </div>
  )
}
