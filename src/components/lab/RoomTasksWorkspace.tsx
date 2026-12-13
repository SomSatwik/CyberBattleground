'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import MarkdownTheory from './MarkdownTheory'

export interface RoomQuestionClient {
  id: string
  order: number
  prompt: string
  placeholder: string | null
  answerFormatHint: string | null
  isReadOnly: boolean
  points: number
  xpReward: number
  solved: boolean
}

export interface RoomTaskClient {
  id: string
  order: number
  title: string
  theoryMarkdown: string
  hasHint: boolean
  hintCreditCost: number
  unlockedHint: string | null
  completed: boolean
  questions: RoomQuestionClient[]
}

interface Props {
  sessionId: string
  challengeSlug: string
  tasks: RoomTaskClient[]
  initialCredits: number
}

interface UnlockedAchievement {
  slug: string
  name: string
  icon: string
  xpReward: number
}

const KNOWN_ACHIEVEMENTS: Record<string, { name: string; icon: string; xpReward: number }> = {
  'first-blood':      { name: 'First Blood', icon: '🩸', xpReward: 100 },
  'double-tap':       { name: 'Double Tap', icon: '🎯', xpReward: 150 },
  'chain-breaker':    { name: 'Chain Breaker', icon: '⛓', xpReward: 200 },
  'rooted':           { name: 'Rooted', icon: '🔓', xpReward: 200 },
  'data-exfil':       { name: 'Data Exfiltration', icon: '📤', xpReward: 150 },
  'scripted':         { name: 'Scripted', icon: '💻', xpReward: 150 },
  'ten-flags':        { name: 'Flag Collector', icon: '🏴', xpReward: 200 },
  'web-expert':       { name: 'Web Expert', icon: '🕸', xpReward: 300 },
  'all-categories':   { name: 'Purple Teamer', icon: '💜', xpReward: 300 },
  'century':          { name: 'The Century', icon: '💯', xpReward: 500 },
  'speed-demon':      { name: 'Speed Demon', icon: '⚡', xpReward: 150 },
  'lightning':        { name: 'Lightning', icon: '🌩', xpReward: 250 },
  'zero-day':         { name: 'Zero Day', icon: '0️⃣', xpReward: 175 },
  'hintless-hard':    { name: 'No Mercy', icon: '😤', xpReward: 300 },
  'seven-day':        { name: 'Weekly Warrior', icon: '🔥', xpReward: 200 },
  'thirty-day':       { name: 'Dedicated Operator', icon: '🔥🔥', xpReward: 400 },
  'night-owl':        { name: 'Night Owl', icon: '🦉', xpReward: 150 },
  'welcome-operator': { name: 'Welcome, Operator', icon: '🎖', xpReward: 50 },
  'ranked-up':        { name: 'Ranked Up', icon: '⬆', xpReward: 100 },
}

export default function RoomTasksWorkspace({
  sessionId,
  challengeSlug,
  tasks: initialTasks,
  initialCredits,
}: Props) {
  const router = useRouter()
  const [tasks, setTasks] = useState<RoomTaskClient[]>(initialTasks)

  // Default to the first incomplete task
  const firstIncomplete = initialTasks.find(t => !t.completed)?.id ?? initialTasks[0]?.id ?? ''
  const [activeTaskId, setActiveTaskId] = useState<string>(firstIncomplete)

  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [questionFeedback, setQuestionFeedback] = useState<Record<string, { ok: boolean; text: string }>>({})
  const [hintLoading, setHintLoading] = useState<string | null>(null)
  const [hintError, setHintError] = useState<string | null>(null)
  const [credits, setCredits] = useState(initialCredits)
  const [achievements, setAchievements] = useState<UnlockedAchievement[]>([])
  const [abandoning, setAbandoning] = useState(false)

  const activeTask = tasks.find(t => t.id === activeTaskId) ?? tasks[0]

  const totalQuestions = tasks.reduce((sum, t) => sum + (t.questions.length || 1), 0)
  const solvedQuestions = tasks.reduce(
    (sum, t) => sum + (t.questions.length > 0 ? t.questions.filter(q => q.solved).length : t.completed ? 1 : 0),
    0
  )
  const progressPct = totalQuestions > 0 ? Math.round((solvedQuestions / totalQuestions) * 100) : 0

  const recordAchievements = (slugs?: string[]) => {
    if (!Array.isArray(slugs) || slugs.length === 0) return
    const mapped = slugs.map(slug => {
      const meta = KNOWN_ACHIEVEMENTS[slug] ?? {
        name: slug.replace(/-/g, ' ').toUpperCase(),
        icon: '🏆',
        xpReward: 100,
      }
      return { slug, ...meta }
    })
    setAchievements(prev => [...prev, ...mapped])
  }

  const handleSubmitQuestion = async (taskId: string, questionId?: string) => {
    const key = questionId ?? taskId
    const answerVal = questionId ? answers[questionId] ?? '' : undefined

    setSubmittingId(key)
    setQuestionFeedback(prev => {
      const next = { ...prev }
      delete next[key]
      return next
    })

    try {
      const res = await fetch('/api/lab/task/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          taskId,
          questionId,
          answer: answerVal?.trim(),
        }),
      })

      const data = await res.json()

      if (res.ok && data.correct) {
        setQuestionFeedback(prev => ({
          ...prev,
          [key]: { ok: true, text: data.message ?? 'Correct!' },
        }))

        setTasks(prev =>
          prev.map(t => {
            if (t.id !== taskId) return t
            const updatedQuestions = questionId
              ? t.questions.map(q => (q.id === questionId ? { ...q, solved: true } : q))
              : t.questions
            const allDone =
              updatedQuestions.length === 0 ? true : updatedQuestions.every(q => q.solved)
            return {
              ...t,
              questions: updatedQuestions,
              completed: Boolean(data.taskCompleted) || allDone,
            }
          })
        )

        recordAchievements(data.newAchievements)

        if (data.roomCompleted) {
          router.refresh()
        } else if (data.taskCompleted && data.nextTaskId) {
          setTimeout(() => {
            setActiveTaskId(data.nextTaskId)
          }, 700)
          router.refresh()
        } else {
          router.refresh()
        }
      } else {
        setQuestionFeedback(prev => ({
          ...prev,
          [key]: { ok: false, text: data.message ?? data.error ?? 'Incorrect answer.' },
        }))
      }
    } catch {
      setQuestionFeedback(prev => ({
        ...prev,
        [key]: { ok: false, text: 'Network error — please try again.' },
      }))
    } finally {
      setSubmittingId(null)
    }
  }

  const handleUnlockHint = async (taskId: string) => {
    setHintLoading(taskId)
    setHintError(null)
    try {
      const res = await fetch('/api/lab/task/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, taskId }),
      })
      const data = await res.json()
      if (res.ok) {
        setTasks(prev => prev.map(t => (t.id === taskId ? { ...t, unlockedHint: data.hint } : t)))
        if (!data.alreadyUnlocked && data.creditCost > 0) {
          setCredits(c => Math.max(0, c - data.creditCost))
        }
      } else {
        setHintError(data.error ?? 'Unable to unlock hint')
      }
    } catch {
      setHintError('Network error unlocking hint')
    } finally {
      setHintLoading(null)
    }
  }

  const handleAbandon = async () => {
    setAbandoning(true)
    try {
      await fetch(`/api/lab/session?sessionId=${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
      })
    } finally {
      router.push(`/challenges/${challengeSlug}`)
    }
  }

  if (!activeTask) return null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Room Progress Bar + Credits */}
      <div
        style={{
          background: 'rgba(6,11,18,0.95)',
          border: '1px solid rgba(0,212,255,0.2)',
          padding: '1rem 1.25rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.65rem',
            marginBottom: 8,
          }}
        >
          <span style={{ color: 'var(--neon-cyan)', letterSpacing: '0.18em' }}>
            // ROOM PROGRESS: {solvedQuestions}/{totalQuestions} CHECKPOINTS ({progressPct}%)
          </span>
          <span style={{ color: 'var(--neon-orange)' }}>⚡ {credits} CREDITS</span>
        </div>
        <div style={{ height: 6, background: 'rgba(0,212,255,0.08)', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, var(--neon-cyan), var(--neon-green))',
              transition: 'width 0.4s ease',
              boxShadow: '0 0 10px rgba(0,255,136,0.45)',
            }}
          />
        </div>
      </div>

      {/* Unlocked Achievements Toast */}
      {achievements.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {achievements.map((ach, idx) => (
            <div
              key={`${ach.slug}-${idx}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                background: 'rgba(255,153,0,0.1)',
                border: '1px solid rgba(255,153,0,0.45)',
                boxShadow: '0 0 20px rgba(255,153,0,0.2)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '1.35rem' }}>{ach.icon}</span>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--neon-orange)', letterSpacing: '0.2em' }}>
                    🏆 ACHIEVEMENT UNLOCKED
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.78rem', color: '#fff', fontWeight: 700 }}>
                    {ach.name}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--neon-green)' }}>
                  +{ach.xpReward} XP
                </span>
                <button
                  onClick={() => setAchievements(prev => prev.filter((_, i) => i !== idx))}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Numbered Task Stepper Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {tasks.map(task => {
          const isActive = task.id === activeTask.id
          const borderColor = task.completed
            ? 'var(--neon-green)'
            : isActive
            ? 'var(--neon-cyan)'
            : 'rgba(0,212,255,0.15)'
          const bg = isActive
            ? 'rgba(0,212,255,0.12)'
            : task.completed
            ? 'rgba(0,255,136,0.06)'
            : 'rgba(6,11,18,0.85)'

          return (
            <button
              key={task.id}
              onClick={() => {
                setActiveTaskId(task.id)
                setHintError(null)
              }}
              style={{
                flex: '1 1 160px',
                textAlign: 'left',
                padding: '0.7rem 0.9rem',
                background: bg,
                border: `1px solid ${borderColor}`,
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
                transition: 'all 0.2s',
              }}
            >
              <div
                style={{
                  fontSize: '0.58rem',
                  letterSpacing: '0.15em',
                  color: task.completed ? 'var(--neon-green)' : isActive ? 'var(--neon-cyan)' : 'var(--text-muted)',
                  marginBottom: 3,
                }}
              >
                {task.completed ? '✓ COMPLETE' : isActive ? '▶ ACTIVE' : '○ PENDING'} · TASK {String(task.order).padStart(2, '0')}
              </div>
              <div
                style={{
                  fontSize: '0.72rem',
                  color: '#fff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {task.title}
              </div>
            </button>
          )
        })}
      </div>

      {/* Active Task Theory + Per-Task Questions */}
      <div
        style={{
          background: 'rgba(6,11,18,0.95)',
          border: `1px solid ${activeTask.completed ? 'rgba(0,255,136,0.35)' : 'rgba(0,212,255,0.25)'}`,
          padding: '1.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            borderBottom: '1px solid rgba(0,212,255,0.12)',
            paddingBottom: '0.9rem',
            marginBottom: '1.1rem',
          }}
        >
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--neon-cyan)', letterSpacing: '0.2em' }}>
              TASK {String(activeTask.order).padStart(2, '0')} OF {String(tasks.length).padStart(2, '0')}
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.25rem',
                color: '#fff',
                margin: '4px 0 0',
                textTransform: 'uppercase',
              }}
            >
              {activeTask.title}
            </h2>
          </div>
          {activeTask.completed && (
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.65rem',
                color: 'var(--neon-green)',
                border: '1px solid var(--neon-green)',
                background: 'rgba(0,255,136,0.08)',
                padding: '4px 10px',
              }}
            >
              ✓ TASK SOLVED
            </span>
          )}
        </div>

        {/* Embedded Theory Content */}
        <div style={{ marginBottom: '1.25rem' }}>
          <MarkdownTheory content={activeTask.theoryMarkdown} />
        </div>

        {/* Optional Task Hint */}
        {activeTask.hasHint && (
          <div style={{ marginBottom: '1.25rem' }}>
            {activeTask.unlockedHint ? (
              <div
                style={{
                  background: 'rgba(255,153,0,0.06)',
                  border: '1px solid rgba(255,153,0,0.3)',
                  padding: '0.8rem 1rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: 'var(--text-primary)',
                }}
              >
                <span style={{ color: 'var(--neon-orange)', fontWeight: 700 }}>💡 HINT: </span>
                {activeTask.unlockedHint}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  onClick={() => handleUnlockHint(activeTask.id)}
                  disabled={hintLoading === activeTask.id}
                  style={{
                    background: 'rgba(255,153,0,0.08)',
                    border: '1px solid rgba(255,153,0,0.35)',
                    color: 'var(--neon-orange)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.65rem',
                    padding: '0.45rem 0.9rem',
                    cursor: 'pointer',
                    letterSpacing: '0.08em',
                  }}
                >
                  {hintLoading === activeTask.id
                    ? 'DECRYPTING HINT...'
                    : activeTask.hintCreditCost > 0
                    ? `💡 REVEAL TASK HINT [-${activeTask.hintCreditCost} CREDITS]`
                    : '💡 REVEAL FREE HINT'}
                </button>
                {hintError && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--neon-red)' }}>
                    {hintError}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Answer Submission Section */}
        <div
          style={{
            borderTop: '1px solid rgba(0,212,255,0.12)',
            paddingTop: '1.1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)' }}>
            // ANSWER THE QUESTIONS BELOW //
          </div>

          {activeTask.questions.length === 0 ? (
            <div>
              {activeTask.completed ? (
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--neon-green)' }}>
                  ✓ Theory checkpoint acknowledged.
                </div>
              ) : (
                <button
                  onClick={() => handleSubmitQuestion(activeTask.id)}
                  disabled={submittingId === activeTask.id}
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    letterSpacing: '0.15em',
                    color: 'var(--bg-void)',
                    background: 'linear-gradient(135deg, var(--neon-green), #00cc66)',
                    border: 'none',
                    padding: '0.75rem 1.5rem',
                    cursor: 'pointer',
                    clipPath: 'polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%)',
                  }}
                >
                  {submittingId === activeTask.id ? 'RECORDING...' : '✓ COMPLETE TASK & CONTINUE →'}
                </button>
              )}
            </div>
          ) : (
            activeTask.questions.map(q => {
              const fb = questionFeedback[q.id]
              const isBusy = submittingId === q.id
              return (
                <div
                  key={q.id}
                  style={{
                    background: q.solved ? 'rgba(0,255,136,0.04)' : 'rgba(0,0,0,0.35)',
                    border: `1px solid ${q.solved ? 'rgba(0,255,136,0.3)' : 'rgba(0,212,255,0.15)'}`,
                    padding: '1rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.92rem', fontWeight: 600, color: '#fff' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-cyan)', marginRight: 6 }}>
                        Q{q.order}.
                      </span>
                      {q.prompt}
                    </div>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.6rem',
                        color: q.solved ? 'var(--neon-green)' : 'var(--neon-orange)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      +{q.points} PTS / +{q.xpReward} XP
                    </span>
                  </div>

                  {q.answerFormatHint && !q.solved && (
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                      {q.answerFormatHint}
                    </div>
                  )}

                  {q.solved ? (
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--neon-green)' }}>
                      ✓ CORRECT ANSWER VERIFIED
                    </div>
                  ) : q.isReadOnly ? (
                    <button
                      onClick={() => handleSubmitQuestion(activeTask.id, q.id)}
                      disabled={isBusy}
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.7rem',
                        color: 'var(--bg-void)',
                        background: 'var(--neon-green)',
                        border: 'none',
                        padding: '0.55rem 1.2rem',
                        cursor: 'pointer',
                        fontWeight: 700,
                      }}
                    >
                      {isBusy ? 'SUBMITTING...' : '✓ MARK COMPLETED'}
                    </button>
                  ) : (
                    <form
                      onSubmit={e => {
                        e.preventDefault()
                        handleSubmitQuestion(activeTask.id, q.id)
                      }}
                      style={{ display: 'flex', gap: 8 }}
                    >
                      <input
                        type="text"
                        value={answers[q.id] ?? ''}
                        onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder={q.placeholder ?? 'Enter answer...'}
                        disabled={isBusy}
                        style={{
                          flex: 1,
                          background: 'var(--bg-void)',
                          border: '1px solid rgba(0,212,255,0.35)',
                          color: 'var(--neon-cyan)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.82rem',
                          padding: '0.6rem 0.85rem',
                          outline: 'none',
                        }}
                      />
                      <button
                        type="submit"
                        disabled={isBusy || !(answers[q.id] ?? '').trim()}
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          letterSpacing: '0.12em',
                          color: 'var(--bg-void)',
                          background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-blue))',
                          border: 'none',
                          padding: '0 1.25rem',
                          cursor: isBusy ? 'wait' : 'pointer',
                          opacity: isBusy || !(answers[q.id] ?? '').trim() ? 0.55 : 1,
                        }}
                      >
                        {isBusy ? '...' : 'SUBMIT'}
                      </button>
                    </form>
                  )}

                  {fb && !q.solved && (
                    <div
                      style={{
                        marginTop: 8,
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.68rem',
                        color: fb.ok ? 'var(--neon-green)' : 'var(--neon-red)',
                      }}
                    >
                      {fb.ok ? '>> [+] ' : '>> [-] '}
                      {fb.text}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Abandon Session */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
        <button
          onClick={handleAbandon}
          disabled={abandoning}
          style={{
            background: 'transparent',
            border: '1px solid rgba(255,34,68,0.3)',
            color: 'rgba(255,34,68,0.8)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.62rem',
            letterSpacing: '0.1em',
            padding: '0.45rem 0.9rem',
            cursor: abandoning ? 'wait' : 'pointer',
          }}
        >
          {abandoning ? 'TERMINATING CONTAINER...' : '✕ TERMINATE LAB CONTAINER'}
        </button>
      </div>
    </div>
  )
}
