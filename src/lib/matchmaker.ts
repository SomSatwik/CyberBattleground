import { redis } from './redis'
import { db } from './db'
import { Role } from '@prisma/client'

const QUEUE_KEY = 'matchmaking:queue'
const MATCH_TIMEOUT_MS = 5 * 60 * 1000 // 5 minutes

export interface QueueEntry {
  userId: string
  role: Role
  rankTier: string
  queuedAt: number
}

export async function joinQueue(entry: QueueEntry): Promise<void> {
  await redis.zadd(QUEUE_KEY, entry.queuedAt, JSON.stringify(entry))
}

export async function leaveQueue(userId: string): Promise<void> {
  const all = await redis.zrange(QUEUE_KEY, 0, -1)
  for (const raw of all) {
    const entry: QueueEntry = JSON.parse(raw)
    if (entry.userId === userId) {
      await redis.zrem(QUEUE_KEY, raw)
      break
    }
  }
}

export async function getQueueSize(): Promise<number> {
  return redis.zcard(QUEUE_KEY)
}

export async function getQueuePosition(userId: string): Promise<number> {
  const all = await redis.zrange(QUEUE_KEY, 0, -1)
  const idx = all.findIndex(raw => {
    try { return (JSON.parse(raw) as QueueEntry).userId === userId }
    catch { return false }
  })
  return idx + 1 // 1-indexed, 0 = not in queue
}

/**
 * Attempts to form a 3v3 match from the current queue.
 * Returns match ID if formed, null if not enough players.
 */
export async function tryFormMatch(): Promise<string | null> {
  const size = await redis.zcard(QUEUE_KEY)
  if (size < 6) return null

  // Pop 6 oldest entries (lowest score = oldest timestamp)
  const rawEntries = await redis.zpopmin(QUEUE_KEY, 6)

  // zpopmin returns [member, score, member, score, ...]
  const entries: QueueEntry[] = []
  for (let i = 0; i < rawEntries.length; i += 2) {
    try { entries.push(JSON.parse(rawEntries[i])) } catch {}
  }

  if (entries.length < 6) {
    // Not enough valid entries, put them back
    for (const e of entries) {
      await redis.zadd(QUEUE_KEY, e.queuedAt, JSON.stringify(e))
    }
    return null
  }

  // Assign teams: distribute RED-preferring players to Red, BLUE-preferring to Blue
  const redPrefs  = entries.filter(e => e.role === Role.RED)
  const bluePrefs = entries.filter(e => e.role === Role.BLUE)
  const autos     = entries.filter(e => e.role === Role.AUTO)

  const redTeam: QueueEntry[]  = []
  const blueTeam: QueueEntry[] = []

  for (const e of redPrefs)  { redTeam.length  < 3 ? redTeam.push(e)  : blueTeam.push(e) }
  for (const e of bluePrefs) { blueTeam.length < 3 ? blueTeam.push(e) : redTeam.push(e)  }
  for (const e of autos) {
    redTeam.length  < 3 ? redTeam.push(e) : blueTeam.push(e)
  }

  // Create match in DB
  const match = await db.match.create({
    data: {
      status: 'ACTIVE',
      startedAt: new Date(),
      teams: {
        create: [
          {
            side: 'RED',
            members: {
              create: redTeam.map(e => ({ userId: e.userId, role: Role.RED })),
            },
          },
          {
            side: 'BLUE',
            members: {
              create: blueTeam.map(e => ({ userId: e.userId, role: Role.BLUE })),
            },
          },
        ],
      },
      rounds: {
        create: [{ roundNumber: 1 }],
      },
    },
  })

  return match.id
}
