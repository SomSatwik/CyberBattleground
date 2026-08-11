'use client'

import Script from 'next/script'

/**
 * Microsoft Clarity analytics — drop-in replacement for PostHog.
 * No npm package needed. Injects the Clarity snippet via next/script.
 *
 * Get your Project ID at: https://clarity.microsoft.com
 */
export function Analytics({ children }: { children: React.ReactNode }) {
  const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID

  return (
    <>
      {projectId && (
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${projectId}");
          `}
        </Script>
      )}
      {children}
    </>
  )
}

/**
 * Typed Clarity custom events — call anywhere client-side.
 * Clarity custom events show up in the Events tab of your Clarity dashboard.
 *
 * @example
 * track.matchJoined({ role: 'RED' })
 */
declare global {
  interface Window {
    clarity?: (action: string, key: string, value?: string) => void
  }
}

function clarityEvent(key: string, value?: string) {
  if (typeof window !== 'undefined' && window.clarity) {
    window.clarity('set', key, value ?? '1')
  }
}

export const track = {
  matchJoined:      (p: { role: string; tier: string }) => clarityEvent('match_joined', p.role),
  matchWon:         (p: { side: string })               => clarityEvent('match_won', p.side),
  flagCaptured:     ()                                  => clarityEvent('flag_captured'),
  rankUp:           (p: { to: string })                 => clarityEvent('rank_up', p.to),
  creditsPurchased: (p: { pack: string })               => clarityEvent('credits_purchased', p.pack),
  subStarted:       (p: { tier: string })               => clarityEvent('sub_started', p.tier),
  streakMilestone:  (p: { days: number })               => clarityEvent('streak_milestone', String(p.days)),
  onboardingStep:   (p: { step: string })               => clarityEvent('onboarding', p.step),
}
