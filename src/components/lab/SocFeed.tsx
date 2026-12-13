'use client'

import { useEffect, useState } from 'react'

interface Event {
  id: string
  type: string
  description: string
  timestamp: string
}

export default function SocFeed({ sessionId, initialEvents }: { sessionId: string; initialEvents: Event[] }) {
  const [events, setEvents] = useState<Event[]>(initialEvents)

  useEffect(() => {
    setEvents(initialEvents)
  }, [initialEvents])

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/lab/session?sessionId=${sessionId}`)
        if (res.ok) {
          const data = await res.json()
          if (data.events && data.events.length !== events.length) {
            setEvents(
              data.events.map((e: any) => ({
                id: e.id,
                type: e.eventType ?? e.type,
                description: e.description,
                timestamp: e.timestamp,
              }))
            )
          }
        }
      } catch {
        // Ignore poll errors
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [sessionId, events.length])

  const getColor = (type: string) => {
    switch (type) {
      case 'TARGET_DEPLOYED':
        return 'var(--neon-cyan)'
      case 'FLAG_CAPTURED':
      case 'OBJECTIVE_COMPLETE':
      case 'CHALLENGE_COMPLETE':
        return 'var(--neon-green)'
      case 'HINT_USED':
        return 'var(--neon-orange)'
      default:
        return 'var(--text-secondary)'
    }
  }

  return (
    <div
      style={{
        background: 'rgba(3,5,8,0.95)',
        border: '1px solid rgba(0,212,255,0.18)',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 210,
        maxHeight: 280,
      }}
    >
      <div
        style={{
          background: 'rgba(0,212,255,0.06)',
          padding: '0.55rem 0.9rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.62rem',
          letterSpacing: '0.18em',
          color: 'var(--text-primary)',
          borderBottom: '1px solid rgba(0,212,255,0.12)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>// SOC_EVENTS.LOG //</span>
        <span style={{ color: 'var(--neon-green)' }}>● LIVE</span>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0.75rem 0.9rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.66rem',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        {events.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Awaiting session telemetry...</div>
        ) : (
          events.map(event => (
            <div key={event.id} style={{ lineHeight: 1.45 }}>
              <span style={{ color: 'var(--text-muted)' }}>[{new Date(event.timestamp).toLocaleTimeString()}] </span>
              <span style={{ color: getColor(event.type), fontWeight: 700 }}>{event.type}</span>
              <span style={{ color: 'var(--text-secondary)' }}> — {event.description}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
