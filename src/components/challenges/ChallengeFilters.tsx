'use client';

export interface ChallengeFiltersProps {
  filterCategory: string;
  setFilterCategory: (cat: string) => void;
  filterDifficulty: string;
  setFilterDifficulty: (diff: string) => void;
}

const DIFFICULTY_CONFIG: Record<string, { color: string; label: string }> = {
  EASY: { color: '#00ff88', label: 'EASY' },
  MEDIUM: { color: '#ff9900', label: 'MEDIUM' },
  HARD: { color: '#ff2244', label: 'HARD' },
  INSANE: { color: '#8800ff', label: 'INSANE' },
};

export default function ChallengeFilters({
  filterCategory, setFilterCategory,
  filterDifficulty, setFilterDifficulty
}: ChallengeFiltersProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        padding: '1rem',
        background: 'var(--bg-panel, #0a1220)',
        border: '1px solid var(--text-muted, #2a4a5e)',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-secondary, #6a9ab0)' }}>CATEGORY:</span>
          {['ALL', 'WEB', 'API', 'NETWORK', 'CRYPTO', 'FORENSICS', 'REVERSE_ENGINEERING', 'BINARY', 'OSINT'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              style={{
                background: filterCategory === cat ? 'var(--neon-cyan, #00d4ff)' : 'transparent',
                color: filterCategory === cat ? '#000' : 'var(--text-primary, #e0f4ff)',
                border: '1px solid var(--neon-cyan, #00d4ff)',
                padding: '4px 12px',
                cursor: 'pointer',
                clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
                transition: 'all 0.2s',
                fontWeight: filterCategory === cat ? 'bold' : 'normal'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        padding: '0 1rem',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-secondary, #6a9ab0)' }}>DIFFICULTY:</span>
          {['ALL', 'EASY', 'MEDIUM', 'HARD', 'INSANE'].map(diff => (
            <button
              key={diff}
              onClick={() => setFilterDifficulty(diff)}
              style={{
                background: filterDifficulty === diff ? (DIFFICULTY_CONFIG[diff]?.color || '#fff') : 'transparent',
                color: filterDifficulty === diff ? '#000' : 'var(--text-primary, #e0f4ff)',
                border: `1px solid ${diff === 'ALL' ? 'var(--text-muted)' : DIFFICULTY_CONFIG[diff]?.color}`,
                padding: '4px 12px',
                cursor: 'pointer',
                clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
                transition: 'all 0.2s',
                fontWeight: filterDifficulty === diff ? 'bold' : 'normal'
              }}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
