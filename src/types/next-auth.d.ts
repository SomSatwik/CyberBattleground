import type { DefaultSession } from 'next-auth'
import type { Role, SubscriptionTier } from '@prisma/client'
import type { RANK_TIERS } from '@/lib/ranks'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      username?: string
      role: Role
      rankTier: string
      totalPoints: number
      cyberCredits: number
      currentStreak: number
      subscriptionTier: SubscriptionTier
      subscriptionExpiresAt?: Date | null
      stripeCustomerId?: string | null
      rank: typeof RANK_TIERS[number]
      isAdmin?: boolean
      isBanned?: boolean
      isGuest?: boolean
    } & DefaultSession['user']
  }

  interface User {
    username?: string | null
    role?: Role
    rankTier?: string
    totalPoints?: number
    cyberCredits?: number
    currentStreak?: number
    subscriptionTier?: SubscriptionTier
    subscriptionExpiresAt?: Date | null
    stripeCustomerId?: string | null
    isAdmin?: boolean
    isBanned?: boolean
    isGuest?: boolean
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    username?: string
    role?: string
    rankTier?: string
    totalPoints?: number
    cyberCredits?: number
    currentStreak?: number
    subscriptionTier?: string
    isAdmin?: boolean
    isBanned?: boolean
    isGuest?: boolean
  }
}
