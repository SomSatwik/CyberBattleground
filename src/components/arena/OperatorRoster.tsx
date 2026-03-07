'use client'

import { useEffect, useState } from 'react'
import { useSocket } from '@/hooks/useSocket'

interface Operator { userId: string; name: string; team: string; status: 'ONLINE' | 'ATTACKING' | 'DEFENDING' }

const STATUS_COLORS = { ONLINE: 'var(--neon-green)', ATTACKING: 'var(--neon-red)', DEFENDING: 'var(--neon-cyan)' }

export default function OperatorRoster({
  matchId, userId, initialOperators = []
}: { matchId: string; userId: string; initialOperators?: Operator[] }) {
  const [operators, setOperators] = useState<Operator[]>(initialOperators.length ? initialOperators : [
    { userId: 'u1', name: 'Ghost_R00t',  team: 'RED',  status: 'ATTACKING' },
    { userId: 'u2', name: 'NullByte',    team: 'RED',  status: 'ONLINE'   },
    { userId: 'u3', name: 'Phantom',     team: 'RED',  status: 'ONLINE'   },
    { userId: 'u4', name: 'BlueSentinel',team: 'BLUE', status: 'DEFENDING'},
    { userId: 'u5', name: 'FirewallKing',team: 'BLUE', status: 'DEFENDING'},
    { userId: 'u6', name: 'PatchMaster', team: 'BLUE', status: 'ONLINE'   },
  ])

  const { on } = useSocket({ namespace: '/arena', query: { matchId, userId }, enabled: !!matchId })

  useEffect(() => {
    const off = on('operator:status', (data: any) => {
      setOperators(prev => prev.map(op => op.userId === data.userId ? { ...op, status: data.status } : op))
    })
    return () => { off() }
  }, [on])

  const redOps  = operators.filter(o => o.team === 'RED')
  const blueOps = operators.filter(o => o.team === 'BLUE')

  const renderTeam = (ops: Operator[], color: string, label: string) => (
    <div style={{ marginBottom: '0.75rem' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', letterSpacing: '0.2em', color, textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
      {ops.map(op => (
        <div key={op.userId} className="flex items-center gap-2 mb-1">
          <div style={{
            width: 24, height: 24, borderRadius: 2,
            background: `linear-gradient(135deg, ${color}33, ${color}11)`,
            border: `1px solid ${color}33`, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '0.55rem', color,
          }}>
            {op.name.slice(0, 2).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-secondary)' }}>{op.name}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'var(--font-mono)', fontSize: '0.52rem', color: STATUS_COLORS[op.status] }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: STATUS_COLORS[op.status], boxShadow: `0 0 6px ${STATUS_COLORS[op.status]}` }} />
            {op.status}
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div style={{ padding: '1rem 1.2rem', borderBottom: '1px solid rgba(0,212,255,0.08)' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', letterSpacing: '0.25em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
        Operator Roster
      </div>
      {renderTeam(redOps,  'var(--neon-red)',  '⚔ Red Team')}
      {renderTeam(blueOps, 'var(--neon-cyan)', '🛡 Blue Team')}
    </div>
  )
}
