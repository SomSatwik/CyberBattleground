import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import LaunchButton from '@/components/challenges/LaunchButton';

export const dynamic = 'force-dynamic';

export default async function ChallengeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/login');
  }

  const challenge = await db.challenge.findUnique({
    where: { slug },
    include: {
      tasks: {
        orderBy: { order: 'asc' },
        select: {
          id: true,
          order: true,
          title: true,
          hintCreditCost: true,
          questions: {
            orderBy: { order: 'asc' },
            select: { id: true, points: true, xpReward: true },
          },
        },
      },
      objectives: {
        orderBy: { order: 'asc' },
        select: { id: true, order: true, title: true, description: true, points: true, type: true },
      },
      pathEntries: {
        include: {
          path: { select: { slug: true, title: true, badgeIcon: true, accentColor: true } },
        },
      },
    },
  });

  if (!challenge || challenge.status !== 'PUBLISHED') {
    notFound();
  }

  const taskIds = challenge.tasks.map(t => t.id);
  const questionIds = challenge.tasks.flatMap(t => t.questions.map(q => q.id));

  const [activeSession, taskCompletions, questionCompletions] = await Promise.all([
    db.challengeSession.findFirst({
      where: { userId: session.user.id, challengeId: challenge.id, status: 'ACTIVE' },
      include: { completions: true },
    }),
    taskIds.length > 0
      ? db.taskCompletion.findMany({ where: { userId: session.user.id, taskId: { in: taskIds } }, select: { taskId: true } })
      : Promise.resolve([]),
    questionIds.length > 0
      ? db.taskQuestionCompletion.findMany({ where: { userId: session.user.id, questionId: { in: questionIds } }, select: { questionId: true } })
      : Promise.resolve([]),
  ]);

  const solvedTaskSet = new Set(taskCompletions.map(t => t.taskId));
  const solvedQuestionSet = new Set(questionCompletions.map(q => q.questionId));
  const hasTasks = challenge.tasks.length > 0;

  const CATEGORY_CONFIG: Record<string, { icon: string; color: string }> = {
    WEB: { icon: '🌐', color: '#00d4ff' },
    API: { icon: '🔌', color: '#0066ff' },
    NETWORK: { icon: '📡', color: '#00ff88' },
    CRYPTO: { icon: '🔐', color: '#ff9900' },
    FORENSICS: { icon: '🔍', color: '#ff2244' },
    REVERSE_ENGINEERING: { icon: '⚙️', color: '#8800ff' },
    BINARY: { icon: '💀', color: '#ff2244' },
    OSINT: { icon: '👁', color: '#00d4ff' },
  };

  const DIFFICULTY_CONFIG: Record<string, { color: string; label: string }> = {
    EASY: { color: '#00ff88', label: 'EASY' },
    MEDIUM: { color: '#ff9900', label: 'MEDIUM' },
    HARD: { color: '#ff2244', label: 'HARD' },
    INSANE: { color: '#8800ff', label: 'INSANE' },
  };

  const diffConfig = DIFFICULTY_CONFIG[challenge.difficulty] || DIFFICULTY_CONFIG.MEDIUM;
  const catConfig = CATEGORY_CONFIG[challenge.category] || CATEGORY_CONFIG.WEB;
  const baseHost = process.env.NEXT_PUBLIC_ENVIRONMENT_HOST ?? 'http://localhost';
  const activeTargetUrl =
    activeSession?.status === 'ACTIVE' && activeSession.containerPort
      ? `${baseHost}:${activeSession.containerPort}`
      : null;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-void, #030508)',
      color: 'var(--text-primary, #e0f4ff)',
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'linear-gradient(var(--text-muted) 1px, transparent 1px), linear-gradient(90deg, var(--text-muted) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        opacity: 0.05,
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      <div style={{ position: 'relative', zIndex: 2, maxWidth: '1400px', margin: '0 auto' }}>
        {/* Breadcrumb Nav */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', flexWrap: 'wrap', gap: '1rem' }}>
          <Link href="/challenges" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>← BACK TO ROOMS</Link>
          <div style={{ display: 'flex', gap: '1.25rem' }}>
            <Link href="/paths" style={{ color: 'var(--neon-green)', textDecoration: 'none' }}>🛤 LEARNING PATHS</Link>
            <Link href="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>DASHBOARD</Link>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '3rem' }}>
          {/* LEFT PANEL */}
          <div style={{ flex: '1 1 42%', minWidth: '340px' }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              color: 'var(--neon-cyan, #00d4ff)',
              letterSpacing: '4px',
              marginBottom: '1rem',
              fontSize: '0.95rem',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}>
              <span style={{ display: 'inline-block', width: '10px', height: '10px', background: 'var(--neon-cyan)' }} />
              ROOM BRIEFING
            </div>

            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2rem, 4vw, 3.2rem)',
              margin: '0 0 1.5rem 0',
              textTransform: 'uppercase',
              lineHeight: 1.1,
              textShadow: `0 0 20px ${diffConfig.color}40`,
              color: '#fff',
            }}>
              {challenge.name}
            </h1>

            {/* Learning Path Tags */}
            {challenge.pathEntries.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.25rem' }}>
                {challenge.pathEntries.map(pe => (
                  <Link
                    key={pe.path.slug}
                    href={`/paths/${pe.path.slug}`}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      color: pe.path.accentColor,
                      border: `1px solid ${pe.path.accentColor}50`,
                      background: `${pe.path.accentColor}12`,
                      padding: '4px 10px',
                      textDecoration: 'none',
                    }}
                  >
                    {pe.path.badgeIcon} PART OF PATH: {pe.path.title.toUpperCase()} →
                  </Link>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
              <span style={{
                background: `${diffConfig.color}20`,
                color: diffConfig.color,
                border: `1px solid ${diffConfig.color}`,
                padding: '6px 14px',
                fontWeight: 'bold',
              }}>
                {diffConfig.label}
              </span>
              <span style={{
                background: `${catConfig.color}20`,
                color: catConfig.color,
                border: `1px solid ${catConfig.color}`,
                padding: '6px 14px',
              }}>
                {catConfig.icon} {challenge.category}
              </span>
              <span style={{ background: 'var(--bg-panel)', color: 'var(--neon-orange)', border: '1px solid var(--text-muted)', padding: '6px 14px' }}>
                {challenge.points} PTS / +{challenge.xpReward} XP BONUS
              </span>
              <span style={{ background: 'var(--bg-panel)', color: 'var(--text-secondary)', border: '1px solid var(--text-muted)', padding: '6px 14px' }}>
                {challenge.timeLimitMin ? `⏱ ${challenge.timeLimitMin} MIN` : 'NO TIME LIMIT'}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
              {challenge.skillTags.map(tag => (
                <span key={tag} style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  color: 'var(--text-primary)',
                  background: 'rgba(255,255,255,0.08)',
                  padding: '4px 8px',
                  border: '1px solid rgba(255,255,255,0.16)',
                }}>
                  #{tag}
                </span>
              ))}
            </div>

            <div style={{
              background: 'var(--bg-deep, #060b12)',
              border: '1px solid var(--neon-green, #00ff88)',
              padding: '1.75rem',
              fontFamily: 'var(--font-mono)',
              color: 'var(--neon-green, #00ff88)',
              lineHeight: 1.65,
              fontSize: '0.85rem',
              position: 'relative',
              boxShadow: 'inset 0 0 20px rgba(0, 255, 136, 0.05)',
            }}>
              <div style={{ marginBottom: '0.85rem', color: '#fff', opacity: 0.6 }}>{'>'} SYSTEM LOG_ENTRY: INITIALIZING BRIEFING...</div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{challenge.story || challenge.description}</div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px dashed rgba(0,255,136,0.4)' }}>
                <div>{'>'} TARGET IMAGE: {challenge.dockerImage}</div>
                <div>{'>'} INTERNAL PORT: {challenge.internalPort}</div>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div style={{ flex: '1 1 48%', minWidth: '340px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--text-primary)',
                borderBottom: '2px solid var(--text-muted)',
                paddingBottom: '0.85rem',
                marginBottom: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontSize: '1.25rem',
              }}>
                <span style={{ color: 'var(--neon-cyan)' }}>//</span> {hasTasks ? `ROOM TASKS (${challenge.tasks.length})` : 'OBJECTIVES'}
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {hasTasks
                  ? challenge.tasks.map(task => {
                      const taskSolved =
                        solvedTaskSet.has(task.id) ||
                        (task.questions.length > 0 && task.questions.every(q => solvedQuestionSet.has(q.id)));
                      const taskPts = task.questions.reduce((s, q) => s + q.points, 0);
                      return (
                        <div key={task.id} style={{
                          background: taskSolved ? 'rgba(0,255,136,0.06)' : 'var(--bg-panel)',
                          border: `1px solid ${taskSolved ? 'var(--neon-green)' : 'var(--text-muted)'}`,
                          padding: '1.15rem 1.35rem',
                          display: 'flex',
                          gap: '1.25rem',
                          alignItems: 'center',
                        }}>
                          <div style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '1.4rem',
                            color: taskSolved ? 'var(--neon-green)' : 'var(--neon-cyan)',
                            fontWeight: 'bold',
                          }}>
                            {taskSolved ? '✓' : String(task.order).padStart(2, '0')}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: taskSolved ? 'var(--neon-green)' : '#fff', marginBottom: 4 }}>
                              {task.title}
                            </div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                              {task.questions.length} {task.questions.length === 1 ? 'question' : 'questions'} · Deploy target to read theory & submit answers
                            </div>
                          </div>
                          <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-orange)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                            {taskPts} PTS
                          </div>
                        </div>
                      );
                    })
                  : challenge.objectives.map((obj, idx) => {
                      const isCompleted = activeSession?.completions?.some(c => c.objectiveId === obj.id);
                      const isLocked = idx > 0 && !activeSession?.completions?.some(c => c.objectiveId === challenge.objectives[idx - 1].id);
                      return (
                        <div key={obj.id} style={{
                          background: isCompleted ? 'rgba(0, 255, 136, 0.1)' : 'var(--bg-panel)',
                          border: `1px solid ${isCompleted ? 'var(--neon-green)' : 'var(--text-muted)'}`,
                          padding: '1.25rem',
                          display: 'flex',
                          gap: '1.25rem',
                          alignItems: 'flex-start',
                          opacity: isLocked ? 0.5 : 1,
                        }}>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', color: isCompleted ? 'var(--neon-green)' : 'var(--text-primary)', fontWeight: 'bold' }}>
                            {String(idx + 1).padStart(2, '0')}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', color: isCompleted ? 'var(--neon-green)' : 'var(--text-primary)', fontSize: '1rem' }}>
                                {isCompleted ? '✓' : (isLocked ? '🔒' : '○')} {obj.title}
                              </h3>
                              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-orange)', fontSize: '0.85rem' }}>
                                {obj.points} PTS
                              </span>
                            </div>
                            {!isLocked && obj.description && (
                              <p style={{ margin: 0, color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', fontSize: '0.95rem' }}>
                                {obj.description}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
              </div>
            </div>

            <div style={{ marginTop: 'auto' }}>
              <LaunchButton
                challengeId={challenge.id}
                activeSessionId={activeSession?.id || null}
                targetUrl={activeTargetUrl}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
