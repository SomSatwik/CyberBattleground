import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { awardCredits, spendCredits, getBalance, getTransactionHistory } from '@/lib/credits'
import { getStripe, CREDIT_PACKS } from '@/lib/stripe'
// String const matching Prisma schema enum — avoids import-time dependency
const CreditTransactionType = { PURCHASED: 'PURCHASED', EARNED: 'EARNED', SPENT: 'SPENT', STREAK: 'STREAK' } as const


export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [balance, history] = await Promise.all([
    getBalance(session.user.id),
    getTransactionHistory(session.user.id, 20),
  ])

  return NextResponse.json({ balance, history })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { action, packId, item, amount } = await req.json()

  if (action === 'purchase') {
    // Initiate Stripe Checkout for credit pack
    const pack = CREDIT_PACKS.find(p => p.id === packId)
    if (!pack) return NextResponse.json({ error: 'Invalid pack' }, { status: 400 })

    const origin = req.headers.get('origin') || 'http://localhost:3000'
    const stripeSession = await getStripe().checkout.sessions.create({
      mode: 'payment',
      currency: 'inr',
      line_items: [{ price: pack.priceId, quantity: 1 }],
      success_url: `${origin}/dashboard?credits=purchased&pack=${packId}`,
      cancel_url:  `${origin}/pricing`,
      metadata: { userId: session.user.id, type: 'credits' },
    })

    return NextResponse.json({ url: stripeSession.url })
  }

  if (action === 'spend') {
    if (!item || !amount) return NextResponse.json({ error: 'Missing item/amount' }, { status: 400 })
    const result = await spendCredits(session.user.id, amount, `Purchased: ${item}`)
    return NextResponse.json(result)
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
