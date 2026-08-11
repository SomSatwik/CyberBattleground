'use client'

import { useEffect, useRef, useState } from 'react'
import { Terminal } from 'xterm'
import { FitAddon } from '@xterm/addon-fit'
import 'xterm/css/xterm.css'
import io, { Socket } from 'socket.io-client'

interface Props {
  matchId: string
  containerId: string | null
}

export default function TerminalWidget({ matchId, containerId }: Props) {
  const terminalRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState('OFFLINE')
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    if (!containerId || !terminalRef.current) {
      setStatus('NO_ENVIRONMENT_DETECTED')
      return
    }

    setStatus('CONNECTING_UPLINK...')

    // Initialize xterm.js
    const term = new Terminal({
      theme: {
        background: '#050d18',
        foreground: '#00d4ff',
        cursor: '#ff2244',
        black: '#000000',
        red: '#ff2244',
        green: '#00ff88',
        yellow: '#ffaa00',
        blue: '#0066ff',
        magenta: '#ff00ff',
        cyan: '#00d4ff',
        white: '#ffffff',
      },
      fontFamily: '"Share Tech Mono", monospace',
      fontSize: 13,
      cursorBlink: true,
      disableStdin: false,
    })

    const fitAddon = new FitAddon()
    term.loadAddon(fitAddon)
    term.open(terminalRef.current)
    fitAddon.fit()

    // Connect WebSocket
    const socket = io('/arena', {
      path: '/api/socket',
      query: { matchId, terminal: true }, // Add some params if needed
      transports: ['websocket'],
    })
    socketRef.current = socket

    socket.on('connect', () => {
      setStatus('UPLINK_ESTABLISHED')
      // Request terminal spawn
      socket.emit('terminal:start', { containerId })
    })

    socket.on('terminal:data', (data: string) => {
      term.write(data)
    })

    // Send user input to server
    term.onData((data) => {
      socket.emit('terminal:input', data)
    })

    socket.on('disconnect', () => {
      setStatus('CONNECTION_LOST')
    })

    // Handle resize
    const resizeObserver = new ResizeObserver(() => {
      try { fitAddon.fit() } catch (e) {}
    })
    resizeObserver.observe(terminalRef.current)

    return () => {
      socket.disconnect()
      resizeObserver.disconnect()
      term.dispose()
    }
  }, [containerId, matchId])

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-void)' }}>
      {/* Terminal Header */}
      <div style={{
        background: 'rgba(0,0,0,0.8)', borderBottom: '1px solid rgba(0,212,255,0.15)',
        padding: '0.4rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--neon-cyan)', letterSpacing: '0.1em' }}>
          // REMOTE EXPLOIT CONSOLE
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: status === 'UPLINK_ESTABLISHED' ? 'var(--neon-green)' : 'var(--neon-red)' }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', boxShadow: '0 0 6px currentColor' }} />
          {status}
        </div>
      </div>

      {/* xterm.js Container */}
      <div 
        ref={terminalRef} 
        style={{ flex: 1, padding: '0.5rem', overflow: 'hidden' }} 
      />
    </div>
  )
}
