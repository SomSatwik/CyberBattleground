'use client'

import { useEffect, useState } from 'react'
import { useSocket } from '@/hooks/useSocket'

interface ScoreboardProps {
  matchId: string
  userId: string
  initialRedScore?: number
  initialBlueScore?: number
  initialRound?: number
}

export default function Scoreboard({
  matchId, userId,
  initialRedScore = 480, initialBlueScore = 320, initialRound = 3
}: ScoreboardProps) {
  const [redScore,  setRedScore]  = useState(initialRedScore)
  const [blueScore, setBlueScore] = useState(initialBlueScore)
  const [round,     setRound]     = useState(initialRound)
  const [roundWins, setRoundWins] = useState({ red: 2, blue: 1 })
  const [timer,     setTimer]     = useState('12:34')

  const { on } = useSocket({ namespace: '/arena', query: { matchId, userId }, enabled: !!matchId })

  useEffect(() => {
    const off1 = on('score:update', (data: any) => {
      if (data.side === 'RED')  setRedScore(data.totals?.red   ?? 0)
      if (data.side === 'BLUE') setBlueScore(data.totals?.blue ?? 0)
    })
    const off2 = on('round:end', (data: any) => {
      setRound(data.nextRound)
      setRoundWins(data.wins)
    })
    return () => { off1(); off2() }
  }, [on])

  // Countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => {
        const [m, s] = prev.split(':').map(Number)
        const total  = m * 60 + s - 1
        if (total <= 0) return '00:00'
        return `${String(Math.floor(total / 60)).padStart(2,'0')}:${String(total % 60).padStart(2,'0')}`
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div style={{
      display: 'flex', alignItems: 'center', padding: '1rem 1.5rem',
      background: 'rgba(0,0,0,0.4)', borderBottom: '1px solid rgba(255,255,255,0.05)', gap: '2rem',
    }}>
      {/* Red Team */}
      <div className="flex items-center gap-3 flex-1">
        <div style={{
          width: 32, height: 32, border: '1px solid var(--neon-red)',
          background: 'rgba(255,34,68,0.1)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '0.8rem',
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        }}>⚔</div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem', letterSpacing: '0.1em', color: 'var(--neon-red)', textTransform: 'uppercase' }}>Red Team</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--text-muted)' }}>{redScore} pts</div>
        </div>
      </div>

      {/* Center Score */}
      <div className="flex flex-col items-center gap-1" style={{ minWidth: 140 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900, lineHeight: 1 }}>
          <span style={{ color: 'var(--neon-red)', textShadow: '0 0 15px rgba(255,34,68,0.6)' }}>{roundWins.red}</span>
          <span style={{ color: 'rgba(255,255,255,0.2)', margin: '0 0.3rem' }}>:</span>
          <span style={{ color: 'var(--neon-cyan)', textShadow: '0 0 15px rgba(0,212,255,0.6)' }}>{roundWins.blue}</span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--neon-orange)', letterSpacing: '0.15em' }}>{timer}</div>

        {/* Round pips */}
        <div className="flex gap-1 mt-1">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 14, height: 14,
                clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                background: i < roundWins.red ? 'var(--neon-red)' :
                            i < (roundWins.red + roundWins.blue) ? 'var(--neon-cyan)' :
                            'rgba(255,255,255,0.1)',
                boxShadow: i < roundWins.red ? '0 0 8px var(--neon-red)' :
                           i < (roundWins.red + roundWins.blue) ? '0 0 8px var(--neon-cyan)' : 'none',
              }}
            />
          ))}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.5rem', color: 'var(--text-muted)', letterSpacing: '0.2em' }}>ROUND {round}/7</div>
      </div>

      {/* Blue Team */}
      <div className="flex items-center gap-3 flex-1 flex-row-reverse text-right">
        <div style={{
          width: 32, height: 32, border: '1px solid var(--neon-cyan)',
          background: 'rgba(0,212,255,0.1)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '0.8rem',
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        }}>🛡</div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem', letterSpacing: '0.1em', color: 'var(--neon-cyan)', textTransform: 'uppercase' }}>Blue Team</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--text-muted)' }}>{blueScore} pts</div>
        </div>
      </div>
    </div>
  )
}
