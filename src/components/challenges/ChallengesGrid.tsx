'use client';

import { useState } from 'react';
import Link from 'next/link';
import ChallengeFilters from './ChallengeFilters';

export type ChallengeSummary = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  category: string;
  difficulty: string;
  points: number;
  skillTags: string[];
  solveCount: number;
  tasksCount: number;
  objectivesCount: number;
  isSolved?: boolean;
};

interface ChallengesGridProps {
  challenges: ChallengeSummary[];
}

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

export default function ChallengesGrid({ challenges }: ChallengesGridProps) {
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('ALL');

  const filtered = challenges.filter((c) => {
    if (filterCategory !== 'ALL' && c.category !== filterCategory) return false;
    if (filterDifficulty !== 'ALL' && c.difficulty !== filterDifficulty) return false;
    return true;
  });

  return (
    <div>
      <ChallengeFilters 
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        filterDifficulty={filterDifficulty}
        setFilterDifficulty={setFilterDifficulty}
      />

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '1.5rem'
      }}>
        {filtered.map(challenge => {
          const diffConfig = DIFFICULTY_CONFIG[challenge.difficulty] || DIFFICULTY_CONFIG.MEDIUM;
          const catConfig = CATEGORY_CONFIG[challenge.category] || CATEGORY_CONFIG.WEB;
          const unitLabel = challenge.tasksCount > 0 ? `${challenge.tasksCount} TASKS` : `${challenge.objectivesCount} OBJECTIVES`;

          return (
            <div key={challenge.id} style={{
              background: 'var(--bg-panel, #0a1220)',
              borderLeft: `4px solid ${challenge.isSolved ? 'var(--neon-green)' : diffConfig.color}`,
              borderTop: '1px solid var(--text-muted, #2a4a5e)',
              borderRight: '1px solid var(--text-muted, #2a4a5e)',
              borderBottom: '1px solid var(--text-muted, #2a4a5e)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              position: 'relative',
              clipPath: 'polygon(12px 0%, 100% 0%, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0% 100%, 0% 12px)',
              transition: 'all 0.3s',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.boxShadow = `0 0 15px ${diffConfig.color}40`;
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <span style={{ 
                  fontFamily: 'var(--font-mono)', 
                  color: catConfig?.color,
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  border: `1px solid ${catConfig?.color}40`,
                  padding: '2px 6px',
                  background: `${catConfig?.color}10`
                }}>
                  {catConfig?.icon} {challenge.category}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {challenge.isSolved && (
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      color: 'var(--neon-green)',
                      border: '1px solid rgba(0,255,136,0.4)',
                      background: 'rgba(0,255,136,0.08)',
                      padding: '2px 6px',
                    }}>
                      ✓ SOLVED
                    </span>
                  )}
                  <span style={{
                    fontFamily: 'var(--font-mono)',
                    color: diffConfig.color,
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    letterSpacing: '1px'
                  }}>
                    {diffConfig.label}
                  </span>
                </div>
              </div>
              
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.35rem',
                margin: 0,
                textTransform: 'uppercase',
                color: 'var(--text-primary, #e0f4ff)'
              }}>
                {challenge.name}
              </h3>
              
              <p style={{
                fontFamily: 'var(--font-body)',
                color: 'var(--text-secondary, #6a9ab0)',
                margin: 0,
                fontSize: '0.95rem',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                flexGrow: 1
              }}>
                {challenge.tagline || 'No description available.'}
              </p>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                {challenge.skillTags.slice(0, 3).map(tag => (
                  <span key={tag} style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)',
                    background: 'rgba(255,255,255,0.05)',
                    padding: '2px 6px'
                  }}>
                    #{tag}
                  </span>
                ))}
              </div>
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                color: 'var(--text-secondary, #6a9ab0)',
                borderTop: '1px dashed var(--text-muted, #2a4a5e)',
                paddingTop: '0.75rem',
                marginTop: '0.5rem'
              }}>
                <span>{unitLabel}</span>
                <span>{challenge.solveCount} SOLVERS</span>
                <span style={{ color: 'var(--neon-orange, #ff6600)' }}>{challenge.points} PTS</span>
              </div>
              
              <Link href={`/challenges/${challenge.slug}`} style={{ textDecoration: 'none', marginTop: '0.5rem' }}>
                <div style={{
                  background: 'transparent',
                  color: 'var(--neon-cyan, #00d4ff)',
                  border: '1px solid var(--neon-cyan, #00d4ff)',
                  padding: '10px',
                  textAlign: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 'bold',
                  letterSpacing: '2px',
                  clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'var(--neon-cyan, #00d4ff)';
                  e.currentTarget.style.color = '#000';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--neon-cyan, #00d4ff)';
                }}>
                  {challenge.isSolved ? 'REPLAY ROOM' : 'ENTER ROOM'}
                </div>
              </Link>
            </div>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div style={{
          padding: '3rem',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)',
          border: '1px dashed var(--text-muted)',
          marginTop: '2rem'
        }}>
          NO MISSIONS FOUND MATCHING CURRENT FILTERS
        </div>
      )}
    </div>
  );
}
