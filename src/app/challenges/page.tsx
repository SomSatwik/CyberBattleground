import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import ChallengesGrid, { ChallengeSummary } from '@/components/challenges/ChallengesGrid';

export const dynamic = 'force-dynamic';

export default async function ChallengesPage() {
  const session = await auth();
  if (!session) {
    redirect('/login');
  }

  const challenges = await db.challenge.findMany({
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
        select: { objectives: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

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
    objectivesCount: c._count.objectives
  }));

  const totalSolves = summaryData.reduce((acc, curr) => acc + curr.solveCount, 0);

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'var(--bg-void, #030508)', 
      color: 'var(--text-primary, #e0f4ff)',
      padding: '2rem',
      maxWidth: '1400px',
      margin: '0 auto'
    }}>
      <header style={{ marginBottom: '3rem', borderBottom: '2px solid var(--text-muted, #2a4a5e)', paddingBottom: '2rem' }}>
        <h1 style={{ 
          fontFamily: 'var(--font-display)', 
          fontSize: '4rem', 
          margin: '0 0 0.5rem 0',
          textShadow: '0 0 10px var(--neon-cyan, #00d4ff)',
          color: 'var(--neon-cyan, #00d4ff)',
          letterSpacing: '4px'
        }}>
          MISSION SELECT
        </h1>
        <p style={{ 
          fontFamily: 'var(--font-mono)', 
          color: 'var(--text-secondary, #6a9ab0)',
          fontSize: '1.2rem',
          margin: '0 0 2rem 0'
        }}>
          Choose your target. Hack. Capture. Report.
        </p>

        <div style={{ display: 'flex', gap: '2rem', fontFamily: 'var(--font-mono)' }}>
          <div style={{ 
            background: 'var(--bg-deep, #060b12)', 
            padding: '1rem', 
            border: '1px solid var(--text-muted)',
            minWidth: '200px'
          }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>TOTAL MISSIONS</div>
            <div style={{ color: 'var(--neon-green, #00ff88)', fontSize: '2rem', fontWeight: 'bold' }}>{summaryData.length}</div>
          </div>
          <div style={{ 
            background: 'var(--bg-deep, #060b12)', 
            padding: '1rem', 
            border: '1px solid var(--text-muted)',
            minWidth: '200px'
          }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>GLOBAL SOLVES</div>
            <div style={{ color: 'var(--neon-orange, #ff6600)', fontSize: '2rem', fontWeight: 'bold' }}>{totalSolves}</div>
          </div>
        </div>
      </header>

      <main>
        <ChallengesGrid challenges={summaryData} />
      </main>
    </div>
  );
}
