import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getStripe, STRIPE_PRICES } from '@/lib/stripe'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { priceId, type } = await req.json() as { priceId: string; type: 'subscription' | 'credits' }

  // Look up or create Stripe customer
  let stripeCustomerId = session.user.stripeCustomerId as string | undefined

  if (!stripeCustomerId) {
    const customer = await getStripe().customers.create({
      email: session.user.email!,
      name:  session.user.name ?? undefined,
      metadata: { userId: session.user.id },
    })
    stripeCustomerId = customer.id
    await db.user.update({ where: { id: session.user.id }, data: { stripeCustomerId } })
  }

  const origin = req.headers.get('origin') || 'http://localhost:3000'

  const checkoutSession = await getStripe().checkout.sessions.create({
    customer:   stripeCustomerId,
    mode:       type === 'subscription' ? 'subscription' : 'payment',
    currency:   'inr',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${origin}/dashboard?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url:  `${origin}/pricing?payment=cancelled`,
    metadata: {
      userId: session.user.id,
      type,
    },
    ...(type === 'subscription' && {
      subscription_data: {
        metadata: { userId: session.user.id },
      },
    }),
  })

  return NextResponse.json({ url: checkoutSession.url })
}
