import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { db } from '@/lib/db'

// GET /api/admin/matches — list all active + recent matches
export async function GET() {
  const { error } = await requireAdmin()
  if (error) return error

  const matches = await db.match.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      teams: {
        include: {
          members: {
            include: { user: { select: { id: true, name: true, username: true, rankTier: true } } },
          },
        },
      },
      rounds: { orderBy: { roundNumber: 'desc' }, take: 1 },
      environments: { select: { id: true, status: true, containerId: true, port: true } },
      _count: { select: { scores: true } },
    },
  })

  return NextResponse.json({ matches })
}

// POST /api/admin/matches — actions on a specific match
export async function POST(req: NextRequest) {
  const { error } = await requireAdmin()
  if (error) return error

  const { matchId, action, winningSide } = await req.json()
  if (!matchId || !action) return NextResponse.json({ error: 'matchId and action required' }, { status: 400 })

  switch (action) {
    case 'force_end': {
      const match = await db.match.update({
        where: { id: matchId },
        data: {
          status:     'CANCELLED',
          endedAt:    new Date(),
          winningSide: winningSide || null,
        },
      })
      return NextResponse.json({ success: true, match })
    }

    case 'reset_environment': {
      const envs = await db.environment.findMany({ where: { matchId } })
      await db.environment.updateMany({
        where: { matchId },
        data:  { status: 'RESETTING', resetCount: { increment: 1 } },
      })
      // Emit socket event so game dashboard reflects change
      const emitArenaEvent = (global as any).emitArenaEvent
      if (emitArenaEvent) {
        emitArenaEvent(matchId, 'env:resetting', { matchId, envCount: envs.length })
      }
      return NextResponse.json({ success: true, envsAffected: envs.length })
    }

    case 'reset_flags': {
      const result = await db.flag.updateMany({
        where: { environment: { matchId }, capturedById: { not: null } },
        data:  { capturedById: null, capturedAt: null },
      })
      return NextResponse.json({ success: true, flagsReset: result.count })
    }

    default:
      return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
  }
}
