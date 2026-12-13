import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import ChallengesGrid, { ChallengeSummary } from '@/components/challenges/ChallengesGrid';

export const dynamic = 'force-dynamic';

export default async function ChallengesPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/login');
  }

  const [challenges, completedSessions] = await Promise.all([
    db.challenge.findMany({
      where: { status: 'PUBLISHED' },
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        category: true,
        difficulty: true,
        points: true,
        skillTags: true,
        solveCount: true,
        _count: {
          select: { objectives: true, tasks: true },
        },
      },
      orderBy: [{ difficulty: 'asc' }, { createdAt: 'asc' }],
    }),
    db.challengeSession.findMany({
      where: { userId: session.user.id, status: 'COMPLETED' },
      select: { challengeId: true },
    }),
  ]);

  const solvedIds = new Set(completedSessions.map(s => s.challengeId));

  const summaryData: ChallengeSummary[] = challenges.map(c => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    tagline: c.tagline,
    category: c.category,
    difficulty: c.difficulty,
    points: c.points,
    skillTags: c.skillTags,
    solveCount: c.solveCount,
    tasksCount: c._count.tasks,
    objectivesCount: c._count.objectives,
    isSolved: solvedIds.has(c.id),
  }));

  const totalSolves = summaryData.reduce((acc, curr) => acc + curr.solveCount, 0);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-void, #030508)',
      color: 'var(--text-primary, #e0f4ff)',
      padding: '2rem',
      maxWidth: '1400px',
      margin: '0 auto',
    }}>
      {/* Top Nav */}
      <nav style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2.5rem',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.72rem',
        flexWrap: 'wrap',
        gap: '1rem',
      }}>
        <Link href="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', letterSpacing: '0.1em' }}>
          ← DASHBOARD
        </Link>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <Link href="/paths" style={{ color: 'var(--neon-green)', textDecoration: 'none', letterSpacing: '0.1em' }}>
            🛤 LEARNING PATHS
          </Link>
          <Link href="/leaderboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', letterSpacing: '0.1em' }}>
            LEADERBOARD
          </Link>
          <Link href="/profile" style={{ color: 'var(--text-muted)', textDecoration: 'none', letterSpacing: '0.1em' }}>
            PROFILE
          </Link>
        </div>
      </nav>

      <header style={{ marginBottom: '3rem', borderBottom: '2px solid var(--text-muted, #2a4a5e)', paddingBottom: '2rem' }}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2.2rem, 5vw, 3.6rem)',
          margin: '0 0 0.5rem 0',
          textShadow: '0 0 10px var(--neon-cyan, #00d4ff)',
          color: 'var(--neon-cyan, #00d4ff)',
          letterSpacing: '4px',
        }}>
          MISSION ROOMS
        </h1>
        <p style={{
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-secondary, #6a9ab0)',
          fontSize: '1.05rem',
          margin: '0 0 2rem 0',
        }}>
          Deploy isolated targets. Study task briefings. Answer checkpoints and capture flags.
        </p>

        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontFamily: 'var(--font-mono)', alignItems: 'center' }}>
          <div style={{
            background: 'var(--bg-deep, #060b12)',
            padding: '1rem 1.5rem',
            border: '1px solid var(--text-muted)',
            minWidth: '170px',
          }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>AVAILABLE ROOMS</div>
            <div style={{ color: 'var(--neon-green, #00ff88)', fontSize: '1.8rem', fontWeight: 'bold' }}>{summaryData.length}</div>
          </div>
          <div style={{
            background: 'var(--bg-deep, #060b12)',
            padding: '1rem 1.5rem',
            border: '1px solid var(--text-muted)',
            minWidth: '170px',
          }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>YOUR SOLVES</div>
            <div style={{ color: 'var(--neon-cyan, #00d4ff)', fontSize: '1.8rem', fontWeight: 'bold' }}>{solvedIds.size}</div>
          </div>
          <div style={{
            background: 'var(--bg-deep, #060b12)',
            padding: '1rem 1.5rem',
            border: '1px solid var(--text-muted)',
            minWidth: '170px',
          }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>GLOBAL SOLVES</div>
            <div style={{ color: 'var(--neon-orange, #ff6600)', fontSize: '1.8rem', fontWeight: 'bold' }}>{totalSolves}</div>
          </div>
          <Link
            href="/paths"
            style={{
              marginLeft: 'auto',
              padding: '0.9rem 1.5rem',
              border: '1px solid var(--neon-green)',
              background: 'rgba(0,255,136,0.08)',
              color: 'var(--neon-green)',
              textDecoration: 'none',
              fontSize: '0.78rem',
              letterSpacing: '0.12em',
              clipPath: 'polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%)',
            }}
          >
            🛤 BROWSE LEARNING PATHS →
          </Link>
        </div>
      </header>

      <main>
        <ChallengesGrid challenges={summaryData} />
      </main>
    </div>
  );
}
