'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface HintItem {
  id: string
  order: number
  creditCost: number
  purchased: boolean
  text?: string
}

interface Props {
  sessionId: string
  hints: HintItem[]
  userCredits: number
}

export default function HintPanel({ sessionId, hints, userCredits }: Props) {
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [localHints, setLocalHints] = useState<HintItem[]>(hints)
  const [credits, setCredits] = useState(userCredits)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const router = useRouter()

  const handleReveal = async (hint: HintItem) => {
    if (credits < hint.creditCost) {
      setErrorMsg(`Need ${hint.creditCost} credits. You have ${credits}.`)
      return
    }
    setLoadingId(hint.id)
    setErrorMsg(null)
    try {
      const res = await fetch('/api/lab/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, hintId: hint.id }),
      })
      const data = await res.json()
      if (res.ok) {
        setLocalHints(prev => prev.map(h => h.id === hint.id ? { ...h, purchased: true, text: data.text } : h))
        if (!data.alreadyPurchased) setCredits(c => c - data.creditCost)
        router.refresh()
      } else {
        setErrorMsg(data.error ?? 'Failed to reveal hint')
      }
    } catch {
      setErrorMsg('Network error')
    }
    setLoadingId(null)
  }

  return (
    <div style={{ background: 'rgba(6,11,18,0.95)', border: '1px solid rgba(0,212,255,0.1)', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--text-muted)' }}>// TACTICAL INTEL //</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--neon-orange)' }}>⚡ {credits} CREDITS</div>
      </div>

      {errorMsg && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--neon-red)', background: 'rgba(255,34,68,0.05)', border: '1px solid rgba(255,34,68,0.2)', padding: '0.5rem 0.75rem' }}>{errorMsg}</div>
      )}

      {hints.length === 0 ? (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>NO INTEL AVAILABLE</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {localHints.map((hint, i) => (
            <div key={hint.id} style={{
              border: `1px solid ${hint.purchased ? 'rgba(0,212,255,0.25)' : 'rgba(0,212,255,0.08)'}`,
              background: hint.purchased ? 'rgba(0,212,255,0.04)' : 'rgba(0,0,0,0.2)',
              padding: '0.75rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-secondary)', letterSpacing: '0.1em' }}>
                  HINT {String(i + 1).padStart(2, '0')}
                </span>
                {!hint.purchased && (
                  <button
                    onClick={() => handleReveal(hint)}
                    disabled={loadingId === hint.id || credits < hint.creditCost}
                    style={{
                      fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.1em',
                      color: credits >= hint.creditCost ? 'var(--neon-orange)' : 'var(--text-muted)',
                      background: 'rgba(255,153,0,0.08)', border: `1px solid rgba(255,153,0,${credits >= hint.creditCost ? 0.3 : 0.1})`,
                      padding: '3px 10px', cursor: credits >= hint.creditCost ? 'pointer' : 'not-allowed',
                      clipPath: 'polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%)',
                      transition: 'all 0.2s', opacity: loadingId === hint.id ? 0.6 : 1,
                    }}
                  >
                    {loadingId === hint.id ? 'DECRYPTING...' : `REVEAL [-${hint.creditCost}]`}
                  </button>
                )}
                {hint.purchased && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--neon-cyan)' }}>UNLOCKED</span>
                )}
              </div>
              {hint.purchased && hint.text && (
                <div style={{ marginTop: 8, fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.6, borderTop: '1px solid rgba(0,212,255,0.1)', paddingTop: 8 }}>
                  {hint.text}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
