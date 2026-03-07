import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

/**
 * Call at the top of any admin API route or server component.
 * Returns the admin user, or throws a 403 NextResponse.
 */
export async function requireAdmin() {
  const session = await auth()
  if (!session?.user?.id) {
    return { user: null, error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, isAdmin: true, isBanned: true, name: true, email: true },
  })

  if (!user?.isAdmin) {
    return { user: null, error: NextResponse.json({ error: 'Forbidden — Admins only' }, { status: 403 }) }
  }

  return { user, error: null }
}

/**
 * Promote a user to admin by email.
 * Run in a one-off script or Prisma Studio to seed the first admin.
 *
 * @example
 * await makeAdmin('you@example.com')
 */
export async function makeAdmin(email: string) {
  return db.user.update({ where: { email }, data: { isAdmin: true } })
}
