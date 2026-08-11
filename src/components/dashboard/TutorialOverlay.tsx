'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function TutorialOverlay() {
  const [step, setStep] = useState(0)
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const steps = [
    {
      title: 'WELCOME TO THE ARENA',
      text: 'You have been granted operator access. CyberBattleground is a live-fire range where you will hack, patch, and defend in real-time 3v3 combat.',
      icon: '🛡'
    },
    {
      title: 'THE OBJECTIVE',
      text: 'Matches last 7 rounds. The RED TEAM attacks the target environment to find and submit flags. The BLUE TEAM monitors logs, patches vulnerabilities, and blocks attackers.',
      icon: '⚔'
    },
    {
      title: 'YOUR FIRST DEPLOYMENT',
      text: 'Before entering ranked matchmaking, we highly recommend deploying to the Solo Sandbox. Familiarize yourself with the environments and exploit techniques without consequence.',
      icon: '💻'
    }
  ]

  const current = steps[step]

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(5, 13, 24, 0.85)', backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        width: 600, maxWidth: '90%', background: 'rgba(10,18,32,0.95)',
        border: '1px solid rgba(0,212,255,0.3)', padding: '3rem 2.5rem',
        position: 'relative', boxShadow: '0 0 40px rgba(0,212,255,0.1)'
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, var(--neon-cyan), transparent)' }} />
        
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', letterSpacing: '0.3em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '2rem' }}>
          // ONBOARDING SEQUENCE {step + 1}/{steps.length} //
        </div>

        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
          <div style={{ fontSize: '3rem', color: 'var(--neon-cyan)', textShadow: '0 0 20px rgba(0,212,255,0.4)', lineHeight: 1 }}>
            {current.icon}
          </div>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)', marginBottom: '1rem', letterSpacing: '0.05em' }}>
              {current.title}
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
              {current.text}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '3rem' }}>
          {step < steps.length - 1 ? (
            <button 
              onClick={() => setStep(s => s + 1)}
              style={{
                fontFamily: 'var(--font-mono)', fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase',
                background: 'var(--neon-cyan)', color: 'var(--bg-void)', border: 'none', padding: '0.75rem 2rem',
                cursor: 'pointer', fontWeight: 700, clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)'
              }}
            >
              ACKNOWLEDGE
            </button>
          ) : (
            <>
              <button 
                onClick={() => setDismissed(true)}
                style={{
                  fontFamily: 'var(--font-mono)', fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase',
                  background: 'transparent', color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.1)',
                  padding: '0.75rem 2rem', cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                ENTER RANKED
              </button>
              <Link 
                href="/practice"
                onClick={() => setDismissed(true)}
                style={{
                  fontFamily: 'var(--font-mono)', fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase',
                  background: 'var(--neon-green)', color: 'var(--bg-void)', border: 'none', padding: '0.75rem 2rem',
                  cursor: 'pointer', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center',
                  clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)', boxShadow: '0 0 15px rgba(0,255,136,0.2)'
                }}
              >
                DEPLOY TO SANDBOX
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
