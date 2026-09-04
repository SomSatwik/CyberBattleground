import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET /api/admin/challenges — list all challenges for management
export async function GET() {
  const { error } = await requireAdmin()
  if (error) return error

  const challenges = await db.challenge.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          objectives: true,
          hints: true,
          sessions: true,
        },
      },
    },
  })

  return NextResponse.json({ challenges })
}

// POST /api/admin/challenges — toggle challenge status (PUBLISHED / DRAFT) or edit
export async function POST(req: NextRequest) {
  const { error } = await requireAdmin()
  if (error) return error

  try {
    const body = await req.json()
    const { id, action, status } = body

    if (!id) {
      return NextResponse.json({ error: 'Challenge ID required' }, { status: 400 })
    }

    if (action === 'TOGGLE_STATUS') {
      const target = await db.challenge.findUnique({ where: { id }, select: { status: true } })
      if (!target) return NextResponse.json({ error: 'Challenge not found' }, { status: 404 })

      const newStatus = target.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'
      const updated = await db.challenge.update({
        where: { id },
        data: { status: newStatus },
      })
      return NextResponse.json({ success: true, challenge: updated })
    }

    if (status) {
      const updated = await db.challenge.update({
        where: { id },
        data: { status },
      })
      return NextResponse.json({ success: true, challenge: updated })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Server error' }, { status: 500 })
  }
}
