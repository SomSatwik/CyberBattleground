'use client'

import { useEffect, useRef, useState } from 'react'
import { useSocket } from '@/hooks/useSocket'

interface NodeState {
  id: string
  label: string
  x: number
  y: number
  state: 'secure' | 'warning' | 'compromised'
  icon: string
}

const INITIAL_NODES: NodeState[] = [
  { id: 'fw', label: 'FIREWALL',   x: 42, y: 50, state: 'secure',      icon: '🛡' },
  { id: 'db', label: 'DATABASE',   x: 18, y: 35, state: 'compromised',  icon: '🗄' },
  { id: 'web', label: 'WEBSERVER', x: 66, y: 35, state: 'secure',       icon: '🌐' },
  { id: 'api', label: 'API GW',    x: 18, y: 65, state: 'warning',      icon: '⚡' },
  { id: 'auth', label: 'AUTH SVC', x: 66, y: 65, state: 'secure',       icon: '🔐' },
]

const CONNECTIONS = [
  ['fw', 'db'], ['fw', 'web'], ['fw', 'api'], ['fw', 'auth'],
]

const NODE_COLORS = {
  secure:      { border: '#00ff88', bg: 'rgba(0,255,136,0.08)',  shadow: '0 0 12px rgba(0,255,136,0.3)' },
  warning:     { border: '#ff6600', bg: 'rgba(255,102,0,0.10)',  shadow: '0 0 12px rgba(255,102,0,0.3)' },
  compromised: { border: '#ff2244', bg: 'rgba(255,34,68,0.15)',  shadow: '0 0 20px rgba(255,34,68,0.5)' },
}

interface Props { matchId: string; userId: string }

export default function NetworkTopology({ matchId, userId }: Props) {
  const [nodes, setNodes] = useState<NodeState[]>(INITIAL_NODES)
  const svgRef = useRef<SVGSVGElement>(null)
  const { on } = useSocket({ namespace: '/arena', query: { matchId, userId }, enabled: !!matchId })

  useEffect(() => {
    const off = on('node:stateChange', (data: any) => {
      setNodes(prev => prev.map(n => n.id === data.nodeId ? { ...n, state: data.state } : n))
    })
    return () => { off() }
  }, [on])

  return (
    <div className="relative w-full h-full" style={{ minHeight: 280, background: 'var(--bg-panel)' }}>
      {/* SVG connection lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" ref={svgRef}>
        {CONNECTIONS.map(([a, b]) => {
          const na = nodes.find(n => n.id === a)!
          const nb = nodes.find(n => n.id === b)!
          return (
            <line
              key={`${a}-${b}`}
              x1={`${na.x}%`} y1={`${na.y}%`}
              x2={`${nb.x}%`} y2={`${nb.y}%`}
              stroke="rgba(0,212,255,0.15)" strokeWidth="1"
            />
          )
        })}
        {/* Animated attack packet */}
        <circle r="4" fill="var(--neon-red)" opacity="0.9">
          <animateMotion dur="2s" repeatCount="indefinite" path={`M ${nodes[1].x}% ${nodes[1].y}% L ${nodes[0].x}% ${nodes[0].y}%`} />
        </circle>
      </svg>

      {/* Nodes */}
      {nodes.map(node => {
        const colors = NODE_COLORS[node.state]
        return (
          <div
            key={node.id}
            className="absolute flex flex-col items-center"
            style={{ left: `${node.x}%`, top: `${node.y}%`, transform: 'translate(-50%,-50%)' }}
          >
            <div
              className="w-10 h-10 flex items-center justify-center text-sm border transition-all duration-300"
              style={{
                borderColor: colors.border,
                background:  colors.bg,
                boxShadow:   colors.shadow,
                animation: node.state === 'compromised' ? 'nodeCompromised 2s ease-in-out infinite' :
                           node.state === 'warning'     ? 'nodeWarn 1s step-end infinite' : 'none',
              }}
            >
              {node.icon}
            </div>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.5rem',
              letterSpacing: '0.05em',
              color: 'var(--text-muted)',
              marginTop: 4,
              whiteSpace: 'nowrap',
            }}>
              {node.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}
