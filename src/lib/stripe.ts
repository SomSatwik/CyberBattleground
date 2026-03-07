import Stripe from 'stripe'

let _stripe: Stripe | null = null

export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is not set')
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2026-02-25.clover',
    })
  }
  return _stripe
}

/** Convenience alias — same lazy singleton */
export const stripe = { get instance() { return getStripe() } }


// ─── Price IDs (set in Stripe Dashboard, currency: inr) ───────────────────────
export const STRIPE_PRICES = {
  PRO_MONTHLY: process.env.STRIPE_PRICE_PRO!,             // ₹430/mo = 43000 paise
  ENTERPRISE_MONTHLY: process.env.STRIPE_PRICE_ENTERPRISE!, // ₹4300/mo = 430000 paise
  CREDITS_500:  process.env.STRIPE_PRICE_CREDITS_500!,    // 500⚡  = ₹99
  CREDITS_1500: process.env.STRIPE_PRICE_CREDITS_1500!,   // 1500⚡ = ₹249
  CREDITS_5000: process.env.STRIPE_PRICE_CREDITS_5000!,   // 5000⚡ = ₹699
} as const

// ─── Credit pack details ──────────────────────────────────────────────────────
export const CREDIT_PACKS = [
  {
    id: 'starter',
    credits: 500,
    priceInr: 99,
    label: 'Starter Pack',
    priceId: STRIPE_PRICES.CREDITS_500,
  },
  {
    id: 'plus',
    credits: 1500,
    priceInr: 249,
    label: 'Plus Pack',
    priceId: STRIPE_PRICES.CREDITS_1500,
    popular: true,
  },
  {
    id: 'mega',
    credits: 5000,
    priceInr: 699,
    label: 'Mega Pack',
    priceId: STRIPE_PRICES.CREDITS_5000,
  },
] as const

// ─── Subscription plan details ────────────────────────────────────────────────
export const SUBSCRIPTION_PLANS = {
  FREE: {
    tier: 'FREE',
    label: 'Recruit',
    priceInr: 0,
    priceUsd: 0,
    features: ['3 matches/day', 'Basic stats', 'Public leaderboard'],
    limits: { dailyMatches: 3 },
  },
  PRO: {
    tier: 'PRO',
    label: 'Operator',
    priceInr: 430,
    priceUsd: 5,
    priceId: STRIPE_PRICES.PRO_MONTHLY,
    features: ['Unlimited matches', 'Priority queue', 'Pro badge', 'Match history', 'Advanced stats'],
    limits: { dailyMatches: Infinity },
  },
  ENTERPRISE: {
    tier: 'ENTERPRISE',
    label: 'Cyber Warlord',
    priceInr: 4300,
    priceUsd: 50,
    priceId: STRIPE_PRICES.ENTERPRISE_MONTHLY,
    features: ['All Pro features', 'Private lobbies', 'Custom environments', 'API access', 'Dedicated support'],
    limits: { dailyMatches: Infinity },
  },
} as const
