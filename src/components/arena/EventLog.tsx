'use client'

import { useEffect, useRef, useState } from 'react'
import { useSocket } from '@/hooks/useSocket'

interface LogEntry {
  id: string
  timestamp: string
  type: 'ATTACK' | 'DEFEND' | 'SYSTEM' | 'WARN'
  message: string
}

const TYPE_COLORS: Record<LogEntry['type'], string> = {
  ATTACK: 'var(--neon-red)',
  DEFEND: 'var(--neon-cyan)',
  SYSTEM: 'var(--neon-green)',
  WARN:   'var(--neon-orange)',
}

const INITIAL_LOGS: LogEntry[] = [
  { id: '1', timestamp: '17:01:22', type: 'SYSTEM', message: 'Match environment initialized. DVWA online.' },
  { id: '2', timestamp: '17:01:24', type: 'ATTACK', message: 'RED ≫ SQL injection attempt on <em>DATABASE</em>' },
  { id: '3', timestamp: '17:01:31', type: 'WARN',   message: 'Suspicious login from 10.0.0.42 — multiple failures' },
  { id: '4', timestamp: '17:01:38', type: 'DEFEND', message: 'BLUE ≫ WAF rule deployed on <em>WEBSERVER</em>' },
]

interface Props { matchId: string; userId: string }

export default function EventLog({ matchId, userId }: Props) {
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS)
  const bottomRef = useRef<HTMLDivElement>(null)
  const { on } = useSocket({ namespace: '/arena', query: { matchId, userId }, enabled: !!matchId })

  useEffect(() => {
    const off = on('log:event', (data: any) => {
      setLogs(prev => [...prev.slice(-49), { ...data, id: Date.now().toString() }])
    })
    return () => { off() }
  }, [on])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  return (
    <div style={{ height: 130, overflowY: 'auto', padding: '0.75rem 1.5rem', background: 'rgba(0,0,0,0.5)' }}>
      <div style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '0.55rem',
        letterSpacing: '0.25em',
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        marginBottom: '0.5rem',
        display: 'flex',
        justifyContent: 'space-between',
      }}>
        <span>Event Log</span>
        <span style={{ color: 'var(--neon-green)' }}>● LIVE</span>
      </div>

      <div className="flex flex-col gap-1">
        {logs.map(log => (
          <div
            key={log.id}
            className="animate-log-appear flex gap-4"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem' }}
          >
            <span style={{ color: 'var(--text-muted)', minWidth: 65 }}>{log.timestamp}</span>
            <span style={{ color: TYPE_COLORS[log.type], minWidth: 55 }}>[{log.type}]</span>
            <span
              style={{ color: 'var(--text-secondary)' }}
              dangerouslySetInnerHTML={{ __html: log.message.replace(/<em>/g, `<em style="color:var(--text-primary);font-style:normal">`) }}
            />
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
