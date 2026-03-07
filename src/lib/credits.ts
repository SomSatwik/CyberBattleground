import { db } from './db'
import { CreditTransactionType } from '@prisma/client'

// ─── Credits earned per match action ──────────────────────────────────────────
export const CREDIT_REWARDS = {
  MATCH_WIN:   10,
  MATCH_PLAYED: 5,
  STREAK_BONUS: 25,
} as const

export async function awardCredits(
  userId: string,
  amount: number,
  type: CreditTransactionType,
  description: string,
  stripeSessionId?: string
) {
  const [, transaction] = await Promise.all([
    db.user.update({
      where: { id: userId },
      data: { cyberCredits: { increment: amount } },
    }),
    db.creditTransaction.create({
      data: { userId, amount, type, description, stripeSessionId },
    }),
  ])
  return transaction
}

export async function spendCredits(
  userId: string,
  amount: number,
  description: string
): Promise<{ success: boolean; balance?: number; error?: string }> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { cyberCredits: true },
  })

  if (!user) return { success: false, error: 'User not found' }
  if (user.cyberCredits < amount) {
    return { success: false, error: `Insufficient credits (have ${user.cyberCredits}, need ${amount})` }
  }

  const [updated] = await Promise.all([
    db.user.update({
      where: { id: userId },
      data: { cyberCredits: { decrement: amount } },
    }),
    db.creditTransaction.create({
      data: { userId, amount: -amount, type: CreditTransactionType.SPENT, description },
    }),
  ])

  return { success: true, balance: updated.cyberCredits }
}

export async function getBalance(userId: string): Promise<number> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { cyberCredits: true },
  })
  return user?.cyberCredits ?? 0
}

export async function getTransactionHistory(userId: string, limit = 20) {
  return db.creditTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
}
