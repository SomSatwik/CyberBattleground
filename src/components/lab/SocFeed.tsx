'use client'

import { useEffect, useState } from 'react'

interface Event {
  id: string
  type: string
  description: string
  timestamp: string
}

export default function SocFeed({ sessionId, initialEvents }: { sessionId: string, initialEvents: Event[] }) {
  const [events, setEvents] = useState<Event[]>(initialEvents)

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/lab/session?sessionId=${sessionId}`)
        if (res.ok) {
          const data = await res.json()
          if (data.events && data.events.length > events.length) {
            setEvents(data.events)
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
      case 'TARGET_DEPLOYED': return 'text-neon-cyan'
      case 'FLAG_CAPTURED': return 'text-neon-green'
      case 'HINT_USED': return 'text-neon-orange'
      case 'CHALLENGE_COMPLETE': return 'text-neon-green animate-blink'
      default: return 'text-text-secondary'
    }
  }

  return (
    <div className="bg-void border border-text-muted h-48 flex flex-col">
      <div className="bg-text-muted/20 px-3 py-1 text-xs font-mono text-text-primary border-b border-text-muted flex justify-between">
        <span>SOC_EVENTS.LOG</span>
        <span className="text-neon-green animate-pulse">LIVE</span>
      </div>
      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs flex flex-col gap-1">
        {events.map(event => (
          <div key={event.id} className="animate-fade-up">
            <span className="text-text-muted">[{new Date(event.timestamp).toLocaleTimeString()}] </span>
            <span className={getColor(event.type)}>{event.type}</span>
            <span className="text-text-secondary"> — {event.description}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
