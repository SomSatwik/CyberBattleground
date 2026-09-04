import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import FlagSubmitter from '@/components/lab/FlagSubmitter'
import HintPanel from '@/components/lab/HintPanel'
import SocFeed from '@/components/lab/SocFeed'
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
  const completedIds = new Set(labSession.completions.map(c => c.objectiveId))
  const dc = DIFFICULTY_CONFIG[challenge.difficulty]
  const cc = CATEGORY_CONFIG[challenge.category as keyof typeof CATEGORY_CONFIG]
  const targetUrl = `${process.env.NEXT_PUBLIC_ENVIRONMENT_HOST ?? 'http://localhost'}:${labSession.containerPort}`
  const elapsedSec = Math.floor((Date.now() - labSession.startedAt.getTime()) / 1000)
  const elapsedLabel = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(elapsedSec % 60).padStart(2, '0')}`

  const panel: React.CSSProperties = {
    background: 'rgba(6,11,18,0.95)',
    border: '1px solid rgba(0,212,255,0.12)',
    padding: '1.25rem',
  }

  // ── MISSION COMPLETE screen ──────────────────────────────────────────────
  if (labSession.status === 'COMPLETED') {
    const timeSec = labSession.timeTakenSec ?? elapsedSec
    const timeLabel = `${Math.floor(timeSec / 60)}m ${timeSec % 60}s`
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-void)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,255,136,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,136,0.03) 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
        <div style={{ ...panel, border: '1px solid rgba(0,255,136,0.3)', maxWidth: 640, width: '100%', textAlign: 'center', position: 'relative' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎯</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 900, color: 'var(--neon-green)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 8, textShadow: '0 0 30px rgba(0,255,136,0.8)' }}>MISSION COMPLETE</h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2rem', letterSpacing: '0.1em' }}>
            TARGET NEUTRALIZED — {challenge.name.toUpperCase()}
          </p>
          <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(0,212,255,0.08)', padding: '1.5rem', marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem 2rem', textAlign: 'left' }}>
            {[
              ['POINTS EARNED', `+${labSession.pointsEarned}`],
              ['XP EARNED', `+${labSession.xpEarned}`],
              ['TIME TAKEN', timeLabel],
              ['HINTS USED', String(labSession.hintsUsedCount)],
              ['OBJECTIVES', `${labSession.completions.length}/${challenge.objectives.length}`],
              ['CHALLENGE', challenge.difficulty],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'contents' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>{k}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--neon-cyan)', textAlign: 'right' }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/challenges" style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--bg-void)', background: 'linear-gradient(135deg, var(--neon-green), #00ff44)', border: 'none', padding: '0.85rem 2rem', textDecoration: 'none', clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)' }}>
              ⚡ NEXT MISSION
            </Link>
            <Link href={`/lab/${labSession.id}/report`} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--neon-orange)', border: '1px solid rgba(255,153,0,0.4)', padding: '0.85rem 1.5rem', textDecoration: 'none', clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)' }}>
              🛡️ SOC REPORT
            </Link>
            <Link href="/profile" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--neon-cyan)', border: '1px solid rgba(0,212,255,0.3)', padding: '0.85rem 1.5rem', textDecoration: 'none', clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)' }}>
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
      <div style={{ background: 'rgba(3,5,8,0.95)', borderBottom: '1px solid rgba(0,212,255,0.1)', padding: '0.75rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.65rem', gap: '2rem', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <Link href="/challenges" style={{ color: 'var(--text-muted)', textDecoration: 'none', letterSpacing: '0.1em' }}>← MISSIONS</Link>
          <span style={{ color: 'var(--neon-cyan)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>{challenge.name}</span>
          <span style={{ color: dc.color, background: `${dc.color}15`, border: `1px solid ${dc.color}40`, padding: '2px 8px', letterSpacing: '0.1em' }}>{dc.label}</span>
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

      {/* Main Layout */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '55% 45%', gap: 0, overflow: 'hidden' }}>

        {/* LEFT: Target + Objectives */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', borderRight: '1px solid rgba(0,212,255,0.06)' }}>

          {/* Target Panel */}
          <div style={{ ...panel, border: '1px solid rgba(0,255,136,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--text-muted)' }}>// TARGET //</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--neon-green)' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--neon-green)', boxShadow: '0 0 6px var(--neon-green)', animation: 'blink 2s step-end infinite', display: 'inline-block' }} />
                TARGET ONLINE
              </div>
            </div>
            <a href={targetUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--neon-cyan)', letterSpacing: '0.05em', background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.15)', padding: '0.75rem 1rem', textDecoration: 'none', wordBreak: 'break-all', marginBottom: 10 }}>
              🔗 {targetUrl}
            </a>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
              ⚠ This target is isolated to your session. Attack freely.
              <br/>Image: {challenge.dockerImage}
            </div>
          </div>

          {/* Attack Chain + Objectives */}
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
                  <div key={obj.id} style={{ border: `1px solid ${borderColor}`, background: bgColor, padding: '1rem', display: 'flex', gap: 12, alignItems: 'flex-start', transition: 'all 0.3s' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', flexShrink: 0, color: done ? 'var(--neon-green)' : isNext ? 'var(--neon-orange)' : 'rgba(0,212,255,0.2)' }}>
                      {done ? '✓' : isNext ? '▶' : '○'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: done ? 'var(--neon-green)' : isNext ? 'var(--text-primary)' : 'var(--text-muted)', letterSpacing: '0.05em' }}>
                          {String(i + 1).padStart(2, '0')}. {obj.title}
                        </div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: done ? 'var(--neon-green)' : 'var(--text-muted)', background: 'rgba(0,0,0,0.3)', padding: '2px 6px' }}>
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
        </div>

        {/* RIGHT: Flag Submit + Hints + SOC Feed */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto' }}>

          {/* Flag Submission — client component */}
          <FlagSubmitter
            sessionId={labSession.id}
            totalObjectives={challenge.objectives.length}
            completedObjectives={labSession.completions.length}
          />

          {/* Hints — client component */}
          <HintPanel
            sessionId={labSession.id}
            hints={challenge.hints.map(h => ({
              id: h.id, order: h.order, creditCost: h.creditCost,
              purchased: labSession.hintUsages.some(u => u.hintId === h.id),
              text: labSession.hintUsages.find(u => u.hintId === h.id)?.hint?.text,
            }))}
            userCredits={session.user.cyberCredits ?? 0}
          />

          {/* SOC Feed — client component */}
          <SocFeed
            sessionId={labSession.id}
            initialEvents={labSession.events.map(e => ({
              id: e.id, type: e.eventType, description: e.description,
              timestamp: e.timestamp.toISOString(),
            }))}
          />

          {/* Abandon button */}
          <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,34,68,0.1)' }}>
            <form action={`/api/lab/session?sessionId=${labSession.id}`} method="DELETE" style={{ display: 'inline' }}>
              <a
                href={`/challenges/${challenge.slug}`}
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.1em', color: 'rgba(255,34,68,0.5)', textDecoration: 'none', cursor: 'pointer' }}
              >
                ✕ ABANDON MISSION
              </a>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
