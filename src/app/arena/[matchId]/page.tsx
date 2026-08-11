import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import NetworkTopology from '@/components/arena/NetworkTopology'
import EventLog from '@/components/arena/EventLog'
import Scoreboard from '@/components/arena/Scoreboard'
import AlertsPanel from '@/components/arena/AlertsPanel'
import TeamChat from '@/components/arena/TeamChat'
import OperatorRoster from '@/components/arena/OperatorRoster'
import TerminalWidget from '@/components/arena/TerminalWidget'
import { db } from '@/lib/db'

interface Props { params: Promise<{ matchId: string }> }

export default async function ArenaPage({ params }: Props) {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const { matchId } = await params

  // Find player's team in this match
  const member = await db.teamMember.findFirst({
    where: { userId: session.user.id, team: { matchId } },
    include: { team: true },
  })
  
  // Find match environment
  const env = await db.environment.findFirst({
    where: { matchId },
  })

  const team = member?.team.side ?? 'RED'

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-panel)', overflow: 'hidden' }}>
      {/* Title Bar */}
      <div style={{
        background: 'rgba(0,0,0,0.6)', borderBottom: '1px solid rgba(0,212,255,0.15)',
        padding: '0.6rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div className="flex gap-2">
          {['#ff5f57','#febc2e','#28c840'].map(c => (
            <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c, boxShadow: `0 0 6px ${c}` }} />
          ))}
        </div>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
          CYBERBATTLEGROUND — MATCH {matchId.slice(0, 8).toUpperCase()} — ROUND ACTIVE
        </span>
        <div className="flex gap-4">
          {[
            { label: 'MATCH ACTIVE', dot: 'status-live' },
            { label: 'ENV ONLINE',   dot: 'status-warn' },
          ].map(({ label, dot }) => (
            <div key={label} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.1em', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <div className={`${dot} w-1.5 h-1.5 rounded-full`} />
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', flex: 1, overflow: 'hidden' }}>

        {/* Sidebar */}
        <div style={{ borderRight: '1px solid rgba(0,212,255,0.1)', padding: '1.5rem 1rem', background: 'rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {[
            { icon: '⚡', label: 'Mission Control', active: true },
            { icon: '🗺', label: 'Network Map' },
            { icon: '💣', label: 'Exploit Console' },
            { icon: '🛡', label: 'Defense Ops' },
            { icon: '📊', label: 'Score Board' },
            { icon: '🏴', label: 'Submit Flag' },
          ].map(({ icon, label, active }) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '0.55rem 0.75rem', cursor: 'pointer', borderRadius: 2,
              background: active ? 'rgba(0,212,255,0.08)' : 'transparent',
              borderLeft: active ? '2px solid var(--neon-cyan)' : '2px solid transparent',
              color: active ? 'var(--neon-cyan)' : 'var(--text-muted)',
              fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.05em',
              transition: 'all 0.2s',
            }}>
              <span>{icon}</span>
              <span>{label}</span>
            </div>
          ))}
        </div>

        {/* Main Area */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Scoreboard matchId={matchId} userId={session.user.id} />
          
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', overflow: 'hidden' }}>
            <div style={{ position: 'relative', overflow: 'hidden', borderRight: '1px solid rgba(0,212,255,0.08)' }}>
              <NetworkTopology matchId={matchId} userId={session.user.id} />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <TerminalWidget matchId={matchId} containerId={env?.containerId ?? null} />
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(0,212,255,0.08)', height: 200 }}>
            <EventLog matchId={matchId} userId={session.user.id} />
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ borderLeft: '1px solid rgba(0,212,255,0.1)', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'rgba(0,0,0,0.2)' }}>
          <OperatorRoster matchId={matchId} userId={session.user.id} />
          <AlertsPanel matchId={matchId} userId={session.user.id} />
          <TeamChat
            matchId={matchId}
            userId={session.user.id}
            team={team}
            username={session.user.username ?? session.user.name ?? 'Operator'}
          />
        </div>
      </div>
    </div>
  )
}
