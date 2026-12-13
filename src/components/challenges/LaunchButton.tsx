'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface LaunchButtonProps {
  challengeId: string;
  activeSessionId: string | null;
  targetUrl?: string | null;
}

export default function LaunchButton({ challengeId, activeSessionId, targetUrl }: LaunchButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLaunch = async () => {
    if (activeSessionId) {
      router.push(`/lab/${activeSessionId}`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/lab/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to deploy target');
      }

      router.push(`/lab/${data.sessionId}`);
    } catch (err: any) {
      setError(err.message || 'Error deploying target');
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: '2rem' }}>
      {error && (
        <div style={{
          color: 'var(--neon-red, #ff2244)',
          background: 'rgba(255, 34, 68, 0.1)',
          padding: '1rem',
          marginBottom: '1rem',
          border: '1px solid var(--neon-red, #ff2244)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.8rem',
          lineHeight: 1.5,
        }}>
          ERROR: {error}
        </div>
      )}
      
      {activeSessionId && targetUrl && (
        <div style={{
          padding: '1rem',
          background: 'rgba(0, 255, 136, 0.1)',
          border: '1px solid var(--neon-green, #00ff88)',
          marginBottom: '1rem',
          fontFamily: 'var(--font-mono)',
          color: 'var(--neon-green, #00ff88)',
          fontSize: '0.85rem',
        }}>
          TARGET ACTIVE: {targetUrl}
        </div>
      )}

      <button
        onClick={handleLaunch}
        disabled={loading}
        style={{
          width: '100%',
          padding: '1.5rem',
          background: activeSessionId ? 'transparent' : 'var(--neon-cyan, #00d4ff)',
          color: activeSessionId ? 'var(--neon-cyan, #00d4ff)' : '#000',
          border: '2px solid var(--neon-cyan, #00d4ff)',
          fontFamily: 'var(--font-display)',
          fontSize: '1.5rem',
          fontWeight: 'bold',
          cursor: loading ? 'wait' : 'pointer',
          clipPath: 'polygon(20px 0%, 100% 0%, calc(100% - 20px) 100%, 0% 100%)',
          transition: 'all 0.3s',
          letterSpacing: '2px',
          textTransform: 'uppercase'
        }}
        onMouseOver={(e) => {
          if (loading) return;
          e.currentTarget.style.boxShadow = '0 0 20px var(--neon-cyan, #00d4ff)';
          if (activeSessionId) {
            e.currentTarget.style.background = 'var(--neon-cyan, #00d4ff)';
            e.currentTarget.style.color = '#000';
          }
        }}
        onMouseOut={(e) => {
          if (loading) return;
          e.currentTarget.style.boxShadow = 'none';
          if (activeSessionId) {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--neon-cyan, #00d4ff)';
          }
        }}
      >
        {loading ? 'DEPLOYING TARGET...' : (activeSessionId ? 'RESUME ROOM' : 'DEPLOY TARGET')}
      </button>
    </div>
  );
}
