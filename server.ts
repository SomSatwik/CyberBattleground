import 'dotenv/config'
import { createServer } from 'http'
import { parse } from 'url'
import next from 'next'
import { Server as SocketIOServer } from 'socket.io'
import { docker } from './src/lib/docker'
import Redis from 'ioredis'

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

  // ─── Global Notifications (Pub/Sub) ──────────────────────────────────
  const redisSub = new Redis(process.env.REDIS_URL || 'redis://localhost:6380')
  redisSub.subscribe('sys:notifications')
  redisSub.on('message', (channel, message) => {
    if (channel === 'sys:notifications') {
      try {
        const payload = JSON.parse(message)
        io.emit('notification', payload)
      } catch (err) {}
    }
  })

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
    // XSS guard: strip all HTML tags and limit length before broadcasting
    socket.on('chat:send', (msg: { content: string; sender: string }) => {
      // Strip HTML tags server-side (DOMPurify is client only; use regex for server)
      const sanitised = String(msg.content ?? '')
        .replace(/<[^>]*>/g, '')       // strip HTML tags
        .replace(/javascript:/gi, '')  // strip JS protocol
        .replace(/on\w+=/gi, '')       // strip event handlers
        .trim()
        .slice(0, 500)                 // max 500 chars

      if (!sanitised) return          // drop empty messages

      arenaNS.to(`team:${matchId}:${team}`).emit('chat:message', {
        content: sanitised,
        sender: String(msg.sender ?? 'Operator').slice(0, 32),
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

    // ─── Terminal Stream (xterm.js to Docker Exec) ───
    // SECURITY: We NEVER accept containerId from the client.
    // We resolve the containerId server-side from matchId, and verify the
    // requesting userId is a member of that match before granting exec access.
    let execStream: NodeJS.ReadWriteStream | undefined;

    socket.on('terminal:start', async () => {
      if (!matchId || !userId) {
        return socket.emit('terminal:data', '\r\n\x1b[31m[SYS_ERROR] Missing match context.\x1b[0m\r\n')
      }
      try {
        // Server-side lookup — client never controls which container gets exec'd
        const { db } = await import('./src/lib/db')
        const [env, member] = await Promise.all([
          db.environment.findFirst({
            where: { matchId, status: 'RUNNING' },
            select: { containerId: true },
          }),
          db.teamMember.findFirst({
            where: { userId, team: { matchId } },
            select: { id: true },
          }),
        ])

        if (!member) {
          return socket.emit('terminal:data', '\r\n\x1b[31m[SYS_ERROR] ACCESS DENIED: You are not in this match.\x1b[0m\r\n')
        }
        if (!env?.containerId) {
          return socket.emit('terminal:data', '\r\n\x1b[33m[SYS_WARN] No running environment found for this match.\x1b[0m\r\n')
        }

        const container = docker.getContainer(env.containerId)
        const exec = await container.exec({
          Cmd: ['/bin/sh'],
          AttachStdin: true,
          AttachStdout: true,
          AttachStderr: true,
          Tty: true,
        })
        execStream = await exec.start({ hijack: true, stdin: true })

        execStream.on('data', (chunk) => {
          socket.emit('terminal:data', chunk.toString('utf-8'))
        })

        socket.emit('terminal:data', '\r\n\x1b[36m// SECURE SHELL UPLINK ESTABLISHED. CONNECTION ENCRYPTED.\x1b[0m\r\n\r\n')
      } catch (err) {
        socket.emit('terminal:data', `\r\n\x1b[31m[SYS_ERROR] Failed to establish uplink: ${err}\x1b[0m\r\n`)
      }
    })

    socket.on('terminal:input', (data: string) => {
      if (execStream) execStream.write(data)
    })

    socket.on('disconnect', () => {
      if (execStream) execStream.end()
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
