'use client'

import { useEffect, useState } from 'react'
import { useSocket } from '@/hooks/useSocket'

interface Alert { id: string; type: 'critical' | 'warning' | 'info'; message: string; time: string }

const COLORS = { critical: 'var(--neon-red)', warning: 'var(--neon-orange)', info: 'var(--neon-cyan)' }

const INITIAL_ALERTS: Alert[] = [
  { id: '1', type: 'critical', message: 'Root access gained on DATABASE node', time: '17:01' },
  { id: '2', type: 'warning',  message: 'Brute force detected — AUTH SERVICE', time: '17:02' },
  { id: '3', type: 'info',     message: 'BLUE patched CVE-2023-4911 on WEBSERVER', time: '17:03' },
]

export default function AlertsPanel({ matchId, userId }: { matchId: string; userId: string }) {
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS)
  const { on } = useSocket({ namespace: '/arena', query: { matchId, userId }, enabled: !!matchId })

  useEffect(() => {
    const off = on('alert:new', (data: any) => {
      setAlerts(prev => [{ ...data, id: Date.now().toString() }, ...prev].slice(0, 10))
    })
    return () => { off() }
  }, [on])

  return (
    <div style={{ padding: '1rem 1.2rem', borderBottom: '1px solid rgba(0,212,255,0.08)' }}>
      <div style={{
        fontFamily: 'var(--font-mono)', fontSize: '0.58rem', letterSpacing: '0.25em',
        color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.75rem',
      }}>
        Active Alerts <span style={{ color: 'var(--neon-red)' }}>({alerts.filter(a => a.type === 'critical').length})</span>
      </div>
      <div className="flex flex-col gap-1" style={{ maxHeight: 130, overflowY: 'auto' }}>
        {alerts.map(a => (
          <div key={a.id} style={{
            padding: '0.4rem 0.6rem', borderLeft: `2px solid ${COLORS[a.type]}`,
            background: 'rgba(0,0,0,0.3)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: COLORS[a.type], textTransform: 'uppercase' }}>
                {a.type}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.52rem', color: 'var(--text-muted)' }}>{a.time}</span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--text-secondary)' }}>{a.message}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
