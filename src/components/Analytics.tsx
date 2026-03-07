'use client'

import posthog from 'posthog-js'
import { PostHogProvider } from 'posthog-js/react'
import { useEffect } from 'react'

export function Analytics({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
    if (!key) return // no-op in dev if not configured

    posthog.init(key, {
      api_host:          process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
      capture_pageview:  true,
      capture_pageleave: true,
      session_recording: { maskAllInputs: true }, // don't record passwords
      persistence:       'localStorage',
    })
  }, [])

  return (
    <PostHogProvider client={posthog}>
      {children}
    </PostHogProvider>
  )
}

/**
 * Typed analytics events — call these from components/API routes.
 *
 * @example
 * track.matchJoined({ role: 'RED', tier: 'PRO' })
 */
export const track = {
  matchJoined:   (props: { role: string; tier: string }) => posthog.capture('match_joined', props),
  matchWon:      (props: { side: string; roundsWon: number }) => posthog.capture('match_won', props),
  flagCaptured:  (props: { matchId: string; flagName: string }) => posthog.capture('flag_captured', props),
  rankUp:        (props: { from: string; to: string }) => posthog.capture('rank_up', props),
  creditsPurchased: (props: { pack: string; amountInr: number }) => posthog.capture('credits_purchased', props),
  subStarted:    (props: { tier: string; amountInr: number }) => posthog.capture('subscription_started', props),
  streakMilestone: (props: { days: number; tier: string }) => posthog.capture('streak_milestone', props),
  onboardingStep:  (props: { step: string }) => posthog.capture('onboarding_step', props),
}
