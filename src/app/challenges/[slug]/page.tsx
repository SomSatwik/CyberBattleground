import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { notFound, redirect } from 'next/navigation';
import LaunchButton from '@/components/challenges/LaunchButton';

export const dynamic = 'force-dynamic';

export default async function ChallengeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const challenge = await db.challenge.findUnique({
    where: { slug },
    include: {
      objectives: {
        orderBy: { order: 'asc' },
        select: {
          id: true,
          order: true,
          title: true,
          description: true,
          points: true,
          type: true
        }
      },
      hints: {
        orderBy: { order: 'asc' },
        select: {
          id: true,
          order: true,
          creditCost: true
        }
      }
    }
  });

  if (!challenge || challenge.status !== 'PUBLISHED') {
    notFound();
  }

  // Check if user has active session
  const activeSession = await db.challengeSession.findFirst({
    where: {
      userId: session.user.id,
      challengeId: challenge.id,
      status: 'ACTIVE'
    },
    include: {
      completions: true
    }
  });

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

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-void, #030508)',
      color: 'var(--text-primary, #e0f4ff)',
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Dramatic background grid */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: 'linear-gradient(var(--text-muted) 1px, transparent 1px), linear-gradient(90deg, var(--text-muted) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        opacity: 0.05,
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Corner bracket decorations */}
      <div style={{ position: 'absolute', top: '20px', left: '20px', width: '40px', height: '40px', borderTop: '4px solid var(--neon-cyan)', borderLeft: '4px solid var(--neon-cyan)', zIndex: 1 }} />
      <div style={{ position: 'absolute', top: '20px', right: '20px', width: '40px', height: '40px', borderTop: '4px solid var(--neon-cyan)', borderRight: '4px solid var(--neon-cyan)', zIndex: 1 }} />
      <div style={{ position: 'absolute', bottom: '20px', left: '20px', width: '40px', height: '40px', borderBottom: '4px solid var(--neon-cyan)', borderLeft: '4px solid var(--neon-cyan)', zIndex: 1 }} />
      <div style={{ position: 'absolute', bottom: '20px', right: '20px', width: '40px', height: '40px', borderBottom: '4px solid var(--neon-cyan)', borderRight: '4px solid var(--neon-cyan)', zIndex: 1 }} />

      <div style={{
        position: 'relative',
        zIndex: 2,
        maxWidth: '1600px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: '4rem',
        padding: '2rem'
      }}>
        {/* LEFT PANEL */}
        <div style={{ flex: '1 1 40%', minWidth: '400px' }}>
          <div style={{
            fontFamily: 'var(--font-mono)',
            color: 'var(--neon-cyan, #00d4ff)',
            letterSpacing: '4px',
            marginBottom: '1rem',
            fontSize: '1.2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ display: 'inline-block', width: '12px', height: '12px', background: 'var(--neon-cyan)' }} className="animate-blink"></span>
            MISSION BRIEFING
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '4rem',
            margin: '0 0 2rem 0',
            textTransform: 'uppercase',
            lineHeight: 1.1,
            textShadow: `0 0 20px ${diffConfig.color}40`,
            color: '#fff'
          }}>
            {challenge.name}
          </h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', fontFamily: 'var(--font-mono)' }}>
            <span style={{ 
              background: `${diffConfig.color}20`,
              color: diffConfig.color,
              border: `1px solid ${diffConfig.color}`,
              padding: '8px 16px',
              fontWeight: 'bold',
              clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)'
            }}>
              {diffConfig.label}
            </span>
            <span style={{ 
              background: `${catConfig.color}20`,
              color: catConfig.color,
              border: `1px solid ${catConfig.color}`,
              padding: '8px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)'
            }}>
              {catConfig.icon} {challenge.category}
            </span>
            <span style={{ 
              background: 'var(--bg-panel)',
              color: 'var(--neon-orange)',
              border: '1px solid var(--text-muted)',
              padding: '8px 16px',
              clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)'
            }}>
              {challenge.points} PTS / {challenge.xpReward} XP
            </span>
            <span style={{ 
              background: 'var(--bg-panel)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--text-muted)',
              padding: '8px 16px',
              clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)'
            }}>
              {challenge.timeLimitMin ? `⏱ ${challenge.timeLimitMin} MIN LIMIT` : 'NO TIME LIMIT'}
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '3rem' }}>
            {challenge.skillTags.map(tag => (
              <span key={tag} style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                color: 'var(--text-primary)',
                background: 'rgba(255,255,255,0.1)',
                padding: '4px 8px',
                border: '1px solid rgba(255,255,255,0.2)'
              }}>
                #{tag}
              </span>
            ))}
          </div>

          <div style={{
            background: 'var(--bg-deep, #060b12)',
            border: '1px solid var(--neon-green, #00ff88)',
            padding: '2rem',
            fontFamily: 'var(--font-mono)',
            color: 'var(--neon-green, #00ff88)',
            lineHeight: 1.6,
            position: 'relative',
            boxShadow: 'inset 0 0 20px rgba(0, 255, 136, 0.05)'
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: 'var(--neon-green)', opacity: 0.5 }} />
            <div style={{ marginBottom: '1rem', color: '#fff', opacity: 0.5 }}>{'>'} SYSTEM LOG_ENTRY: INITIALIZING BRIEFING...</div>
            <div style={{ whiteSpace: 'pre-wrap' }}>
              {challenge.story || challenge.description}
            </div>
            
            <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px dashed var(--neon-green)' }}>
              <div>{'>'} TARGET ENV: {challenge.dockerImage}</div>
              <div>{'>'} EST. TIME: {challenge.timeLimitMin ? `${challenge.timeLimitMin} MIN` : 'UNKNOWN'}</div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={{ flex: '1 1 50%', minWidth: '400px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* OBJECTIVES */}
          <div>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              color: 'var(--text-primary)',
              borderBottom: '2px solid var(--text-muted)',
              paddingBottom: '1rem',
              marginBottom: '2rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem'
            }}>
              <span style={{ color: 'var(--neon-cyan)' }}>//</span> OBJECTIVES
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {challenge.objectives.map((obj, idx) => {
                const isCompleted = activeSession?.completions?.some(c => c.objectiveId === obj.id);
                // Reveal first objective or if previous is completed
                const isLocked = idx > 0 && !activeSession?.completions?.some(c => c.objectiveId === challenge.objectives[idx-1].id);
                
                return (
                  <div key={obj.id} style={{
                    background: isCompleted ? 'rgba(0, 255, 136, 0.1)' : 'var(--bg-panel)',
                    border: `1px solid ${isCompleted ? 'var(--neon-green)' : 'var(--text-muted)'}`,
                    padding: '1.5rem',
                    display: 'flex',
                    gap: '1.5rem',
                    alignItems: 'flex-start',
                    clipPath: 'polygon(12px 0%, 100% 0%, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0% 100%, 0% 12px)',
                    opacity: isLocked ? 0.5 : 1
                  }}>
                    <div style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '2rem',
                      color: isCompleted ? 'var(--neon-green)' : (isLocked ? 'var(--text-muted)' : 'var(--text-primary)'),
                      fontWeight: 'bold',
                      lineHeight: 1
                    }}>
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <h3 style={{ 
                          margin: 0, 
                          fontFamily: 'var(--font-display)', 
                          color: isCompleted ? 'var(--neon-green)' : 'var(--text-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}>
                          {isCompleted ? '✓' : (isLocked ? '🔒' : '○')} {obj.title}
                        </h3>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-orange)', fontSize: '0.9rem' }}>
                          {obj.points} PTS
                        </span>
                      </div>
                      
                      {!isLocked && obj.description && (
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', fontSize: '1rem' }}>
                          {obj.description}
                        </p>
                      )}
                      {isLocked && (
                        <p style={{ margin: 0, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                          Complete previous objective to reveal details...
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* HINTS */}
          {challenge.hints.length > 0 && (
            <div>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--text-primary)',
                borderBottom: '2px solid var(--text-muted)',
                paddingBottom: '1rem',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <span style={{ color: 'var(--neon-orange)' }}>//</span> INTELLIGENCE (HINTS)
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {challenge.hints.map((hint, idx) => (
                  <div key={hint.id} style={{
                    background: 'var(--bg-deep)',
                    border: '1px dashed var(--text-muted)',
                    padding: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    <span style={{ color: 'var(--text-secondary)' }}>HINT {String(idx + 1).padStart(2, '0')} — Cost: {hint.creditCost} credits</span>
                    <button style={{
                      background: 'transparent',
                      border: '1px solid var(--neon-orange)',
                      color: 'var(--neon-orange)',
                      padding: '4px 12px',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-mono)'
                    }}>
                      REVEAL
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DEPLOY */}
          <div style={{ marginTop: 'auto' }}>
            <LaunchButton 
              challengeId={challenge.id} 
              activeSessionId={activeSession?.id || null} 
              targetUrl={activeSession?.status === 'ACTIVE' ? `http://target-${activeSession.id}.cyberbattleground.local` : null} 
            />
          </div>
          
        </div>
      </div>
    </div>
  );
}
