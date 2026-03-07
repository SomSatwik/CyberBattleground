import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'
import { db } from '@/lib/db'
import { awardCredits } from '@/lib/credits'
import Stripe from 'stripe'

// String constants matching Prisma schema enums (avoids import-time Prisma dependency)
const CreditTransactionType = { PURCHASED: 'PURCHASED', EARNED: 'EARNED', SPENT: 'SPENT', STREAK: 'STREAK' } as const
const SubscriptionTier = { FREE: 'FREE', PRO: 'PRO', ENTERPRISE: 'ENTERPRISE' } as const


const CREDIT_PACK_MAP: Record<string, number> = {
  [process.env.STRIPE_PRICE_CREDITS_500  || '']: 500,
  [process.env.STRIPE_PRICE_CREDITS_1500 || '']: 1500,
  [process.env.STRIPE_PRICE_CREDITS_5000 || '']: 5000,
}

type TierValue = typeof SubscriptionTier[keyof typeof SubscriptionTier]

const SUBSCRIPTION_TIER_MAP: Record<string, TierValue> = {
  [process.env.STRIPE_PRICE_PRO        || '']: SubscriptionTier.PRO,
  [process.env.STRIPE_PRICE_ENTERPRISE || '']: SubscriptionTier.ENTERPRISE,
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig  = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const userId  = session.metadata?.userId
      const type    = session.metadata?.type

      if (!userId) break

      if (type === 'credits') {
        // Award purchased credits
        const lineItems = await getStripe().checkout.sessions.listLineItems(session.id)
        const priceId = lineItems.data[0]?.price?.id || ''
        const credits = CREDIT_PACK_MAP[priceId]

        if (credits) {
          await awardCredits(userId, credits, CreditTransactionType.PURCHASED,
            `Purchased ${credits}⚡ Cyber Credits`, session.id)
        }
      } else if (type === 'subscription') {
        // Grant subscription tier
        const lineItems = await getStripe().checkout.sessions.listLineItems(session.id)
        const priceId   = lineItems.data[0]?.price?.id || ''
        const tier      = SUBSCRIPTION_TIER_MAP[priceId]

        if (tier) {
          await db.user.update({
            where: { id: userId },
            data: {
              subscriptionTier: tier,
              subscriptionExpiresAt: null, // paid = managed by Stripe, no manual expiry
            },
          })
        }
      }
      break
    }

    case 'customer.subscription.deleted': {
      const sub    = event.data.object as Stripe.Subscription
      const userId = sub.metadata?.userId
      if (userId) {
        await db.user.update({
          where: { id: userId },
          data: { subscriptionTier: SubscriptionTier.FREE, subscriptionExpiresAt: null },
        })
      }
      break
    }

    case 'customer.subscription.updated': {
      const sub    = event.data.object as Stripe.Subscription
      const userId = sub.metadata?.userId
      if (userId && sub.status === 'active') {
        const priceId = sub.items.data[0]?.price?.id || ''
        const tier    = SUBSCRIPTION_TIER_MAP[priceId]
        if (tier) {
          await db.user.update({ where: { id: userId }, data: { subscriptionTier: tier } })
        }
      }
      break
    }
  }

  return NextResponse.json({ received: true })
}
