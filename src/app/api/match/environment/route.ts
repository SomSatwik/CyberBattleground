import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { requireAdmin } from '@/lib/admin'
import { db } from '@/lib/db'
import { spawnEnvironment, destroyMatchNetwork, createMatchNetwork, ENVIRONMENT_IMAGES, EnvironmentType } from '@/lib/docker'

/**
 * POST /api/match/environment
 * Body: { matchId, action: 'spawn' | 'destroy', type?: EnvironmentType }
 *
 * - 'spawn'   → creates match network + starts environment container
 * - 'destroy' → tears down network + all containers for the match
 */
export async function POST(req: NextRequest) {
  // Admins OR system calls only
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { matchId, action, type = 'DVWA' } = await req.json()
  if (!matchId || !action) return NextResponse.json({ error: 'matchId and action required' }, { status: 400 })

  // Verify the user is in this match OR is an admin
  const { error: adminError } = await requireAdmin()
  if (adminError) {
    const member = await db.teamMember.findFirst({
      where: { userId: session.user.id, team: { matchId } },
    })
    if (!member) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (!ENVIRONMENT_IMAGES[type as EnvironmentType]) {
    return NextResponse.json({ error: `Unknown env type: ${type}. Valid: ${Object.keys(ENVIRONMENT_IMAGES).join(', ')}` }, { status: 400 })
  }

  switch (action) {
    case 'spawn': {
      // Ensure match network exists
      await createMatchNetwork(matchId)

      const { containerId, port } = await spawnEnvironment(matchId, type as EnvironmentType)

      return NextResponse.json({
        success: true,
        containerId,
        port,
        url: `${process.env.ENVIRONMENT_HOST || 'http://localhost'}:${port}`,
      })
    }

    case 'destroy': {
      await destroyMatchNetwork(matchId)
      await db.environment.updateMany({
        where: { matchId },
        data:  { status: 'STOPPED' },
      })
      return NextResponse.json({ success: true })
    }

    default:
      return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
  }
}

/**
 * GET /api/match/environment?matchId=...
 * Returns list of active environments for a match.
 */
export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const matchId = new URL(req.url).searchParams.get('matchId')
  if (!matchId) return NextResponse.json({ error: 'matchId required' }, { status: 400 })

  const envs = await db.environment.findMany({
    where: { matchId },
    include: { flags: { select: { id: true, displayName: true, points: true, capturedById: true } } },
  })

  return NextResponse.json({ environments: envs })
}
