'use client'

import { useEffect, useState, useRef } from 'react'
import { useSocket } from '@/hooks/useSocket'

interface ChatMessage { id: string; sender: string; content: string; timestamp: number }

export default function TeamChat({
  matchId, userId, team, username
}: { matchId: string; userId: string; team: string; username: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'SYSTEM', content: 'Secure team channel open. Comms encrypted.', timestamp: Date.now() },
  ])
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const { on, emit } = useSocket({ namespace: '/arena', query: { matchId, userId, team }, enabled: !!matchId })

  useEffect(() => {
    const off = on('chat:message', (data: any) => {
      setMessages(prev => [...prev, { ...data, id: Date.now().toString() }])
    })
    return () => { off() }
  }, [on])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = () => {
    if (!input.trim()) return
    emit('chat:send', { content: input.trim(), sender: username })
    setInput('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div style={{
        fontFamily: 'var(--font-mono)', fontSize: '0.58rem', letterSpacing: '0.25em',
        color: 'var(--text-muted)', textTransform: 'uppercase', padding: '0.75rem 1.2rem 0.25rem',
      }}>
        Team Chat — {team} <span style={{ color: team === 'RED' ? 'var(--neon-red)' : 'var(--neon-cyan)' }}>●</span>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem 1.2rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {messages.map(m => (
          <div key={m.id}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--neon-cyan)' }}>{m.sender}: </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-secondary)' }}>{m.content}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div style={{
        borderTop: '1px solid rgba(0,212,255,0.1)',
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '0.5rem 1.2rem', background: 'rgba(0,0,0,0.4)',
      }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--neon-green)', whiteSpace: 'nowrap' }}>{'>'} </span>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Send secure message..."
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--text-primary)',
          }}
        />
        <div style={{ width: 8, height: 12, background: 'var(--neon-cyan)', animation: 'termCursor 1s step-end infinite' }} />
      </div>
    </div>
  )
}
