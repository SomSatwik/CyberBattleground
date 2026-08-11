import NextAuth from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { db } from '@/lib/db'
import { getRankForPoints } from '@/lib/ranks'
import { recordDailyActivity } from '@/lib/streaks'
import authConfig from '../../auth.config'
import type { JWT } from 'next-auth/jwt'

// ─────────────────────────────────────────────────────────────────────────────
// THE FIX: Use JWT strategy.
//
// The middleware (edge runtime) uses NextAuth(authConfig) which defaults to JWT.
// If auth.ts uses "database" strategy, it sets a UUID cookie — the middleware
// then tries to JWE-decrypt a UUID → crashes with "JWEInvalid: Invalid Compact JWE".
//
// With JWT strategy, BOTH the middleware and auth.ts encode/decode the same JWE
// using AUTH_SECRET. The PrismaAdapter still creates Users and Accounts in the
// database on first login — just not Sessions (we don't need the Session table).
// ─────────────────────────────────────────────────────────────────────────────

const GUEST_ID = 'guest-shared'

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(db),
  session: { strategy: 'jwt' },   // ← THE FIX: match the middleware's expectation
  callbacks: {

    // ── jwt() ── called on every sign-in and every token refresh ──────────────
    async jwt({ token, user, trigger }) {
      // `user` is only populated on initial sign-in
      if (user) {
        token.id = user.id

        if (user.id === GUEST_ID) {
          // Guest: inject fixed values, don't hit DB
          token.username         = 'GuestOperator'
          token.role             = 'USER'
          token.rankTier         = 'ROOKIE'
          token.totalPoints      = 0
          token.cyberCredits     = 0
          token.currentStreak    = 0
          token.subscriptionTier = 'FREE'
          token.isAdmin          = false
          token.isBanned         = false
          token.isGuest          = true
          return token
        }

        // Real user: load from DB and embed in JWT
        const dbUser = await db.user.findUnique({
          where: { id: user.id },
          select: {
            id: true, username: true, role: true, rankTier: true,
            totalPoints: true, cyberCredits: true, currentStreak: true,
            subscriptionTier: true, isAdmin: true, isBanned: true,
          },
        })

        if (dbUser) {
          token.username         = dbUser.username ?? undefined
          token.role             = dbUser.role
          token.rankTier         = dbUser.rankTier
          token.totalPoints      = dbUser.totalPoints
          token.cyberCredits     = dbUser.cyberCredits
          token.currentStreak    = dbUser.currentStreak
          token.subscriptionTier = dbUser.subscriptionTier
          token.isAdmin          = dbUser.isAdmin
          token.isBanned         = dbUser.isBanned
          token.isGuest          = false
        }

        // Record daily activity on sign-in
        await recordDailyActivity(user.id!).catch(console.error)
      }

      // On "update" trigger (e.g. after flag capture), refresh token from DB
      if (trigger === 'update' && token.id && token.id !== GUEST_ID) {
        const fresh = await db.user.findUnique({
          where: { id: token.id as string },
          select: {
            username: true, rankTier: true, totalPoints: true,
            cyberCredits: true, currentStreak: true,
          },
        })
        if (fresh) Object.assign(token, fresh)
      }

      return token
    },

    // ── session() ── maps JWT → session object (runs on every request) ────────
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id               = token.id as string
        session.user.username         = token.username as string | undefined
        session.user.role             = token.role as any        // JWT stores string, session expects enum
        session.user.rankTier         = token.rankTier as string
        session.user.totalPoints      = (token.totalPoints as number) ?? 0
        session.user.cyberCredits     = (token.cyberCredits as number) ?? 0
        session.user.currentStreak    = (token.currentStreak as number) ?? 0
        session.user.subscriptionTier = token.subscriptionTier as any  // JWT stores string
        session.user.isAdmin          = (token.isAdmin as boolean) ?? false
        session.user.isBanned         = (token.isBanned as boolean) ?? false
        session.user.isGuest          = (token.isGuest as boolean) ?? false
        session.user.rank             = getRankForPoints((token.totalPoints as number) ?? 0)
      }
      return session
    },

    // ── signIn() ── create/upsert user row on first OAuth sign-in ─────────────
    async signIn({ user, account }) {
      // Guest: ensure the shared guest user row exists
      if (user.id === GUEST_ID) {
        await db.user.upsert({
          where:  { id: GUEST_ID },
          create: {
            id:       GUEST_ID,
            email:    'guest@cyberbattleground.local',
            name:     'Guest Operator',
            username: 'GuestOperator',
          },
          update: {},
        }).catch(console.error)
        return true
      }

      // OAuth sign-in: upsert user (never overwrite existing username)
      if (user.id && user.email) {
        const existing = await db.user.findUnique({
          where: { id: user.id },
          select: { username: true },
        }).catch(() => null)

        const needsUsername = !existing?.username
        const base = (user.name ?? user.email.split('@')[0])
          .toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
        const username = `${base}_${Math.random().toString(36).slice(2, 6)}`

        await db.user.upsert({
          where:  { id: user.id },
          create: {
            id:       user.id,
            email:    user.email,
            name:     user.name,
            image:    user.image,
            username,
          },
          update: {
            name:  user.name,
            image: user.image,
            ...(needsUsername ? { username } : {}),
          },
        }).catch(console.error)
      }

      return true
    },
  },
})
