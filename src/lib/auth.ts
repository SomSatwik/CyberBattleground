import NextAuth from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import GoogleProvider from 'next-auth/providers/google'
import GitHubProvider from 'next-auth/providers/github'
import { db } from '@/lib/db'
import { getRankForPoints } from '@/lib/ranks'
import { recordDailyActivity } from '@/lib/streaks'

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  providers: [
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GitHubProvider({
      clientId:     process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn:  '/login',
    error:   '/login',
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        const dbUser = await db.user.findUnique({
          where: { id: user.id },
          select: {
            id: true,
            username: true,
            role: true,
            rankTier: true,
            totalPoints: true,
            cyberCredits: true,
            currentStreak: true,
            subscriptionTier: true,
            subscriptionExpiresAt: true,
            isAdmin: true,
            isBanned: true,
          },
        })

        if (dbUser) {
          session.user.id               = dbUser.id
          session.user.username         = dbUser.username ?? undefined
          session.user.role             = dbUser.role
          session.user.rankTier         = dbUser.rankTier
          session.user.totalPoints      = dbUser.totalPoints
          session.user.cyberCredits     = dbUser.cyberCredits
          session.user.currentStreak    = dbUser.currentStreak
          session.user.subscriptionTier = dbUser.subscriptionTier
          session.user.rank             = getRankForPoints(dbUser.totalPoints)
          session.user.isAdmin          = dbUser.isAdmin
          session.user.isBanned         = dbUser.isBanned

          // Record daily activity for streak tracking
          await recordDailyActivity(user.id).catch(console.error)
        }
      }
      return session
    },
    async signIn({ user }) {
      // Auto-create username if not set
      if (user.id) {
        const existing = await db.user.findUnique({
          where: { id: user.id },
          select: { username: true },
        })
        if (!existing?.username && user.name) {
          const base = user.name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
          const username = `${base}_${Math.random().toString(36).slice(2, 6)}`
          await db.user.update({
            where: { id: user.id },
            data:  { username },
          }).catch(() => {})
        }
      }
      return true
    },
  },
  session: { strategy: 'database' },
})
