import { redis } from './redis'
import { db } from './db'
import { Role } from '@prisma/client'
import { spawnEnvironment, ENVIRONMENT_IMAGES, EnvironmentType } from './docker'

const QUEUE_KEY = 'matchmaking:queue'

export interface QueueEntry {
  userId: string
  role: Role
  rankTier: string
  environment: string
  queuedAt: number
  mode?: 'COMPETITIVE' | 'PRACTICE'
}

// Match sizes: 2 players = Practice (1v1), 6 = Competitive (3v3)
// Using 2 right now so the platform actually works with real players.
// Bump to 6 when you have a real player base.
const COMPETITIVE_SIZE = 6
const PRACTICE_SIZE = 2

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
 * Try to form a match.
 * - 2 players → 1v1 Practice match (always enabled)
 * - 6 players → 3v3 Competitive match
 * Returns match ID if formed, null if not enough players.
 */
export async function tryFormMatch(): Promise<string | null> {
  const size = await redis.zcard(QUEUE_KEY)

  // Prefer forming a full 6-player competitive match
  const matchSize = size >= COMPETITIVE_SIZE ? COMPETITIVE_SIZE : size >= PRACTICE_SIZE ? PRACTICE_SIZE : 0
  if (matchSize === 0) return null

  const rawEntries = await redis.zpopmin(QUEUE_KEY, matchSize)

  const entries: QueueEntry[] = []
  for (let i = 0; i < rawEntries.length; i += 2) {
    try { entries.push(JSON.parse(rawEntries[i])) } catch {}
  }

  if (entries.length < PRACTICE_SIZE) {
    // Put them back
    for (const e of entries) {
      await redis.zadd(QUEUE_KEY, e.queuedAt, JSON.stringify(e))
    }
    return null
  }

  // Assign to teams (balanced)
  const redPrefs  = entries.filter(e => e.role === Role.RED)
  const bluePrefs = entries.filter(e => e.role === Role.BLUE)
  const autos     = entries.filter(e => e.role === Role.AUTO)

  const maxPerTeam = Math.ceil(entries.length / 2)
  const redTeam:  QueueEntry[] = []
  const blueTeam: QueueEntry[] = []

  for (const e of redPrefs)  { redTeam.length  < maxPerTeam ? redTeam.push(e)  : blueTeam.push(e) }
  for (const e of bluePrefs) { blueTeam.length < maxPerTeam ? blueTeam.push(e) : redTeam.push(e)  }
  for (const e of autos)     { redTeam.length  < maxPerTeam ? redTeam.push(e)  : blueTeam.push(e) }

  const isPractice = entries.length < COMPETITIVE_SIZE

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

  // Pick environment
  const envVotes: Record<string, number> = {}
  for (const e of entries) {
    if (e.environment && e.environment !== 'RANDOM' && e.environment in ENVIRONMENT_IMAGES) {
      envVotes[e.environment] = (envVotes[e.environment] || 0) + 1
    }
  }

  let finalEnv: EnvironmentType = 'DVWA'
  if (Object.keys(envVotes).length > 0) {
    finalEnv = Object.entries(envVotes).reduce((a, b) => a[1] > b[1] ? a : b)[0] as EnvironmentType
  }

  spawnEnvironment(match.id, finalEnv).catch(err => {
    console.error(`[Match ${match.id}] Failed to spawn environment ${finalEnv}:`, err)
  })

  const modeLabel = isPractice ? 'PRACTICE 1v1' : 'COMPETITIVE 3v3'

  await redis.publish('sys:notifications', JSON.stringify({
    title: `${modeLabel} MATCH FOUND`,
    message: `Match ${match.id.slice(0, 8).toUpperCase()} formed. Deploying ${finalEnv}...`,
    type: 'SUCCESS'
  }))

  return match.id
}
