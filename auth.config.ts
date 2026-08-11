import GitHubProvider from 'next-auth/providers/github'
import CredentialsProvider from 'next-auth/providers/credentials'
import type { NextAuthConfig } from 'next-auth'

export default {
  basePath: '/api/auth',
  trustHost: true,
  debug: process.env.NODE_ENV === 'development',
  providers: [
    GitHubProvider({
      clientId:     process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    // Guest login — no credentials needed, just one click
    CredentialsProvider({
      id: 'guest',
      name: 'Guest',
      credentials: {},
      authorize() {
        // Returns a synthetic guest user; real data is in DB (created in signIn callback)
        return {
          id:    'guest-shared',
          name:  'Guest Operator',
          email: 'guest@cyberbattleground.local',
          image: null,
        }
      },
    }),
  ],
  pages: {
    signIn:  '/login',
    error:   '/login',
  },
} satisfies NextAuthConfig
