import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import FlagSubmitter from '@/components/lab/FlagSubmitter'
import HintPanel from '@/components/lab/HintPanel'
import SocFeed from '@/components/lab/SocFeed'
import RoomTasksWorkspace, { RoomTaskClient } from '@/components/lab/RoomTasksWorkspace'
import { DIFFICULTY_CONFIG, CATEGORY_CONFIG } from '@/lib/challenges'

export const dynamic = 'force-dynamic'

export default async function LabSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>
}) {
  const [session, { sessionId }] = await Promise.all([auth(), params])
  if (!session?.user?.id) redirect('/login')

  const labSession = await db.challengeSession.findUnique({
    where: { id: sessionId },
    include: {
      challenge: {
        include: {
          objectives: {
            orderBy: { order: 'asc' },
            select: { id: true, title: true, description: true, points: true, order: true, type: true },
          },
          hints: { orderBy: { order: 'asc' }, select: { id: true, order: true, creditCost: true } },
          tasks: {
            orderBy: { order: 'asc' },
            select: {
              id: true,
              order: true,
              title: true,
              theoryMarkdown: true,
              hint: true,
              hintCreditCost: true,
              questions: {
                orderBy: { order: 'asc' },
                select: {
                  id: true,
                  order: true,
                  prompt: true,
                  placeholder: true,
                  answerFormatHint: true,
                  isReadOnly: true,
                  points: true,
                  xpReward: true,
                  // SECURITY: never select answerHash here
                },
              },
            },
          },
          pathEntries: {
            include: {
              path: { select: { slug: true, title: true } },
            },
          },
        },
      },
      completions: { select: { objectiveId: true, completedAt: true } },
      hintUsages: { include: { hint: true } },
      events: { orderBy: { timestamp: 'asc' }, take: 50 },
    },
  })

  // Ownership check — never expose other users' sessions
  if (!labSession || labSession.userId !== session.user.id) redirect('/challenges')

  const { challenge } = labSession
  const hasTasks = challenge.tasks.length > 0

  const taskIds = challenge.tasks.map(t => t.id)
  const questionIds = challenge.tasks.flatMap(t => t.questions.map(q => q.id))

  const [userRecord, taskCompletions, taskQuestionCompletions, taskHintUsages] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: { cyberCredits: true },
    }),
    taskIds.length > 0
      ? db.taskCompletion.findMany({
          where: { userId: session.user.id, taskId: { in: taskIds } },
          select: { taskId: true },
        })
      : Promise.resolve([]),
    questionIds.length > 0
      ? db.taskQuestionCompletion.findMany({
          where: { userId: session.user.id, questionId: { in: questionIds } },
          select: { questionId: true },
        })
      : Promise.resolve([]),
    taskIds.length > 0
      ? db.taskHintUsage.findMany({
          where: { userId: session.user.id, taskId: { in: taskIds } },
          select: { taskId: true },
        })
      : Promise.resolve([]),
  ])

  const solvedTaskSet = new Set(taskCompletions.map(t => t.taskId))
  const solvedQuestionSet = new Set(taskQuestionCompletions.map(q => q.questionId))
  const unlockedHintTaskSet = new Set(taskHintUsages.map(h => h.taskId))

  const clientTasks: RoomTaskClient[] = challenge.tasks.map(t => {
    const questions = t.questions.map(q => ({
      id: q.id,
      order: q.order,
      prompt: q.prompt,
      placeholder: q.placeholder,
      answerFormatHint: q.answerFormatHint,
      isReadOnly: q.isReadOnly,
      points: q.points,
      xpReward: q.xpReward,
      solved: solvedQuestionSet.has(q.id),
    }))
    const completed =
      solvedTaskSet.has(t.id) || (questions.length > 0 && questions.every(q => q.solved))
    return {
      id: t.id,
      order: t.order,
      title: t.title,
      theoryMarkdown: t.theoryMarkdown,
      hasHint: Boolean(t.hint),
      hintCreditCost: t.hintCreditCost,
      // SECURITY: strip hint text unless unlocked by user
      unlockedHint: unlockedHintTaskSet.has(t.id) ? t.hint : null,
      completed,
      questions,
    }
  })

  const completedIds = new Set(labSession.completions.map(c => c.objectiveId))
  const dc = DIFFICULTY_CONFIG[challenge.difficulty]
  const cc = CATEGORY_CONFIG[challenge.category as keyof typeof CATEGORY_CONFIG]
  const baseHost = process.env.NEXT_PUBLIC_ENVIRONMENT_HOST ?? 'http://localhost'
  const isWebGoat = challenge.dockerImage.includes('webgoat')
  const targetUrl = `${baseHost}:${labSession.containerPort}${isWebGoat ? '/WebGoat' : ''}`
  const elapsedSec = Math.floor((Date.now() - labSession.startedAt.getTime()) / 1000)
  const elapsedLabel = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(elapsedSec % 60).padStart(2, '0')}`
  const firstPath = challenge.pathEntries[0]?.path

  const panel: React.CSSProperties = {
    background: 'rgba(6,11,18,0.95)',
    border: '1px solid rgba(0,212,255,0.12)',
    padding: '1.25rem',
  }

  // ── MISSION COMPLETE screen ──────────────────────────────────────────────
  if (labSession.status === 'COMPLETED') {
    const timeSec = labSession.timeTakenSec ?? elapsedSec
    const timeLabel = `${Math.floor(timeSec / 60)}m ${timeSec % 60}s`
    const completedUnits = hasTasks
      ? `${clientTasks.filter(t => t.completed).length}/${clientTasks.length} TASKS`
      : `${labSession.completions.length}/${challenge.objectives.length} OBJS`

    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-void)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,255,136,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,136,0.03) 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
        <div style={{ ...panel, border: '1px solid rgba(0,255,136,0.3)', maxWidth: 660, width: '100%', textAlign: 'center', position: 'relative' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎯</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 900, color: 'var(--neon-green)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 8, textShadow: '0 0 30px rgba(0,255,136,0.8)' }}>
            ROOM COMPLETE
          </h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2rem', letterSpacing: '0.1em' }}>
            TARGET NEUTRALIZED — {challenge.name.toUpperCase()}
          </p>
          <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(0,212,255,0.08)', padding: '1.5rem', marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem 2rem', textAlign: 'left' }}>
            {[
              ['POINTS EARNED', `+${labSession.pointsEarned}`],
              ['XP EARNED', `+${labSession.xpEarned}`],
              ['TIME TAKEN', timeLabel],
              ['HINTS USED', String(labSession.hintsUsedCount)],
              ['PROGRESS', completedUnits],
              ['DIFFICULTY', challenge.difficulty],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'contents' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>{k}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--neon-cyan)', textAlign: 'right' }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {firstPath ? (
              <Link href={`/paths/${firstPath.slug}`} style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--bg-void)', background: 'linear-gradient(135deg, var(--neon-green), #00ff44)', border: 'none', padding: '0.85rem 1.75rem', textDecoration: 'none', clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)' }}>
                ⚡ CONTINUE PATH
              </Link>
            ) : (
              <Link href="/challenges" style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--bg-void)', background: 'linear-gradient(135deg, var(--neon-green), #00ff44)', border: 'none', padding: '0.85rem 1.75rem', textDecoration: 'none', clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)' }}>
                ⚡ NEXT MISSION
              </Link>
            )}
            <Link href={`/lab/${labSession.id}/report`} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--neon-orange)', border: '1px solid rgba(255,153,0,0.4)', padding: '0.85rem 1.4rem', textDecoration: 'none', clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)' }}>
              🛡️ SOC REPORT
            </Link>
            <Link href="/profile" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--neon-cyan)', border: '1px solid rgba(0,212,255,0.3)', padding: '0.85rem 1.4rem', textDecoration: 'none', clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)' }}>
              VIEW PROFILE
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ── ACTIVE SESSION screen ─────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', display: 'flex', flexDirection: 'column' }}>

      {/* Header Bar */}
      <div style={{ background: 'rgba(3,5,8,0.95)', borderBottom: '1px solid rgba(0,212,255,0.1)', padding: '0.75rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.65rem', gap: '1.5rem', flexShrink: 0, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <Link href="/challenges" style={{ color: 'var(--text-muted)', textDecoration: 'none', letterSpacing: '0.1em' }}>← MISSIONS</Link>
          {firstPath && (
            <Link href={`/paths/${firstPath.slug}`} style={{ color: 'var(--neon-cyan)', textDecoration: 'none', letterSpacing: '0.08em' }}>
              🛤 {firstPath.title}
            </Link>
          )}
          <span style={{ color: '#fff', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700 }}>{challenge.name}</span>
          <span style={{ color: dc.color, background: `${dc.color}15`, border: `1px solid ${dc.color}40`, padding: '2px 8px', letterSpacing: '0.1em' }}>{dc.label}</span>
          {cc && (
            <span style={{ color: cc.color, fontSize: '0.62rem' }}>{cc.icon} {cc.label}</span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>⏱ {elapsedLabel}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--neon-green)' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--neon-green)', boxShadow: '0 0 6px var(--neon-green)', animation: 'blink 1.5s step-end infinite', display: 'inline-block' }} />
            SESSION ACTIVE
          </span>
          <Link href="/profile" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>PROFILE</Link>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 58%) minmax(0, 42%)', gap: 0 }}>

        {/* LEFT: TryHackMe-style Room Tasks + Theory + Per-Task Answers */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto', borderRight: '1px solid rgba(0,212,255,0.08)' }}>
          {hasTasks ? (
            <RoomTasksWorkspace
              sessionId={labSession.id}
              challengeSlug={challenge.slug}
              tasks={clientTasks}
              initialCredits={userRecord?.cyberCredits ?? session.user.cyberCredits ?? 0}
            />
          ) : (
            /* Legacy Objectives Fallback (for any room without tasks) */
            <div style={panel}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--text-muted)', marginBottom: 14 }}>
                // ATTACK CHAIN //
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {challenge.objectives.map((obj, i) => {
                  const done = completedIds.has(obj.id)
                  const isNext = !done && !challenge.objectives.slice(0, i).some(o => !completedIds.has(o.id))
                  const borderColor = done ? 'var(--neon-green)' : isNext ? 'var(--neon-orange)' : 'rgba(0,212,255,0.08)'
                  const bgColor = done ? 'rgba(0,255,136,0.04)' : isNext ? 'rgba(255,153,0,0.04)' : 'rgba(0,0,0,0.2)'
                  return (
                    <div key={obj.id} style={{ border: `1px solid ${borderColor}`, background: bgColor, padding: '1rem', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', flexShrink: 0, color: done ? 'var(--neon-green)' : isNext ? 'var(--neon-orange)' : 'rgba(0,212,255,0.2)' }}>
                        {done ? '✓' : isNext ? '▶' : '○'}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: done ? 'var(--neon-green)' : isNext ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                            {String(i + 1).padStart(2, '0')}. {obj.title}
                          </div>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: done ? 'var(--neon-green)' : 'var(--text-muted)' }}>
                            {obj.points} PTS
                          </span>
                        </div>
                        {(done || isNext) && obj.description && (
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{obj.description}</div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Live Target Connection + Session Telemetry + SOC Feed */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.1rem', overflowY: 'auto' }}>

          {/* Target Machine Panel */}
          <div style={{ ...panel, border: '1px solid rgba(0,255,136,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--text-muted)' }}>// TARGET MACHINE //</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--neon-green)' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--neon-green)', boxShadow: '0 0 6px var(--neon-green)', animation: 'blink 2s step-end infinite', display: 'inline-block' }} />
                CONTAINER ONLINE
              </div>
            </div>

            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                color: 'var(--neon-cyan)',
                background: 'rgba(0,212,255,0.05)',
                border: '1px solid rgba(0,212,255,0.2)',
                padding: '0.75rem 1rem',
                textDecoration: 'none',
                wordBreak: 'break-all',
                marginBottom: 10,
              }}
            >
              <span>🔗 {targetUrl}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--neon-green)' }}>OPEN ↗</span>
            </a>

            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', lineHeight: 1.65 }}>
              ⚠ Isolated Docker bridge container (512MB RAM, 0.5 vCPU). Attack freely with curl, Burp Suite, or browser DevTools.
              <br />
              Image: <span style={{ color: 'var(--text-secondary)' }}>{challenge.dockerImage}</span> · Port: <span style={{ color: 'var(--neon-cyan)' }}>{labSession.containerPort}</span>
            </div>
          </div>

          {/* Session Scoreboard Snapshot */}
          <div style={{ ...panel, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', textAlign: 'center' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 900, color: 'var(--neon-cyan)' }}>
                {labSession.pointsEarned}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--text-muted)' }}>SESSION PTS</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 900, color: 'var(--neon-green)' }}>
                {labSession.xpEarned}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--text-muted)' }}>SESSION XP</div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 900, color: 'var(--neon-orange)' }}>
                {labSession.hintsUsedCount}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--text-muted)' }}>HINTS USED</div>
            </div>
          </div>

          {/* Legacy Flag Submitter + Hints (shown only if challenge has no tasks) */}
          {!hasTasks && (
            <>
              <FlagSubmitter
                sessionId={labSession.id}
                totalObjectives={challenge.objectives.length}
                completedObjectives={labSession.completions.length}
              />
              <HintPanel
                sessionId={labSession.id}
                hints={challenge.hints.map(h => ({
                  id: h.id,
                  order: h.order,
                  creditCost: h.creditCost,
                  purchased: labSession.hintUsages.some(u => u.hintId === h.id),
                  text: labSession.hintUsages.find(u => u.hintId === h.id)?.hint?.text,
                }))}
                userCredits={userRecord?.cyberCredits ?? session.user.cyberCredits ?? 0}
              />
            </>
          )}

          {/* Mission Briefing Reference */}
          <div style={panel}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)', marginBottom: 8 }}>
              // MISSION BRIEF //
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {challenge.description}
            </div>
          </div>

          {/* SOC Feed */}
          <SocFeed
            sessionId={labSession.id}
            initialEvents={labSession.events.map(e => ({
              id: e.id,
              type: e.eventType,
              description: e.description,
              timestamp: e.timestamp.toISOString(),
            }))}
          />
        </div>
      </div>
    </div>
  )
}
