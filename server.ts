import { createServer } from 'http'
import { parse } from 'url'
import next from 'next'
import { Server as SocketIOServer } from 'socket.io'

const dev  = process.env.NODE_ENV !== 'production'
const port = parseInt(process.env.PORT || '3000', 10)
const app  = next({ dev })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true)
    handle(req, res, parsedUrl)
  })

  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
    path: '/api/socket',
  })

  // Make io accessible to API routes
  ;(global as any).__socketio = io

  // ─── Match Namespace ─────────────────────────────────────────────────
  const matchNS = io.of('/match')

  matchNS.on('connection', (socket) => {
    const { matchId } = socket.handshake.query as { matchId?: string }
    if (!matchId) return socket.disconnect()

    socket.join(`match:${matchId}`)

    socket.on('player:ready', (data: { userId: string }) => {
      matchNS.to(`match:${matchId}`).emit('player:ready', data)
    })

    socket.on('disconnect', () => {
      socket.leave(`match:${matchId}`)
    })
  })

  // ─── Arena Namespace ──────────────────────────────────────────────────
  const arenaNS = io.of('/arena')

  arenaNS.on('connection', (socket) => {
    const { matchId, userId, team } = socket.handshake.query as {
      matchId?: string; userId?: string; team?: string
    }

    if (!matchId || !userId) return socket.disconnect()

    socket.join(`arena:${matchId}`)
    socket.join(`team:${matchId}:${team}`)

    // Broadcast player joined
    arenaNS.to(`arena:${matchId}`).emit('operator:join', { userId, team, timestamp: Date.now() })

    // Team chat — only broadcast to same team
    socket.on('chat:send', (msg: { content: string; sender: string }) => {
      arenaNS.to(`team:${matchId}:${team}`).emit('chat:message', {
        ...msg,
        team,
        timestamp: Date.now(),
      })
    })

    // Node state change (server-side validated)
    socket.on('node:action', (data: { nodeId: string; action: string; actorId: string }) => {
      arenaNS.to(`arena:${matchId}`).emit('node:stateChange', {
        ...data,
        timestamp: Date.now(),
      })
    })

    socket.on('disconnect', () => {
      arenaNS.to(`arena:${matchId}`).emit('operator:leave', { userId, timestamp: Date.now() })
    })
  })

  // ─── Server-side event emitter helpers (called by API routes) ─────────
  ;(global as any).emitArenaEvent = (matchId: string, event: string, data: unknown) => {
    arenaNS.to(`arena:${matchId}`).emit(event, data)
  }

  ;(global as any).emitMatchEvent = (matchId: string, event: string, data: unknown) => {
    matchNS.to(`match:${matchId}`).emit(event, data)
  }

  httpServer.listen(port, () => {
    console.log(`\n  🌐 CyberBattleground running on http://localhost:${port}`)
    console.log(`  ⚡ Socket.io active on /api/socket\n`)
  })
})
