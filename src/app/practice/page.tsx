'use client'

import { useState } from 'react'
import Link from 'next/link'

const ENVIRONMENTS = [
  {
    id: 'DVWA', name: 'DVWA', tagline: 'Damn Vulnerable Web Application',
    color: 'var(--neon-red)', difficulty: 'Beginner → Advanced',
    skills: ['SQL Injection', 'XSS', 'File Inclusion', 'Command Injection', 'CSRF'],
    desc: 'The classic. A PHP/MySQL web app with controlled vulnerability levels. Perfect for learning attack techniques step by step.',
  },
  {
    id: 'JUICE_SHOP', name: 'Juice Shop', tagline: 'OWASP Juice Shop',
    color: 'var(--neon-orange)', difficulty: 'Intermediate → Expert',
    skills: ['OWASP Top 10', 'JWT attacks', 'API abuse', 'XXE', 'Prototype pollution'],
    desc: 'Modern Node.js/Angular app with 100+ intentional vulnerabilities. Covers the full OWASP Top 10 and beyond.',
  },
  {
    id: 'WEBGOAT', name: 'WebGoat', tagline: 'OWASP WebGoat',
    color: 'var(--neon-cyan)', difficulty: 'Beginner → Intermediate',
    skills: ['Injection', 'Broken Auth', 'Insecure Deserialization', 'Request Forgeries'],
    desc: 'Guided lessons from OWASP. Each vulnerability comes with hints and explanations — ideal for structured learning.',
  },
]

const TUTORIAL_STEPS = [
  {
    icon: '🔍', title: 'Recon', color: 'var(--neon-cyan)',
    steps: ['Run a port scan on the target', 'Browse the web app to map endpoints', 'Read the page source for clues'],
  },
  {
    icon: '⚔', title: 'Attack', color: 'var(--neon-red)',
    steps: ['Try SQL injection on login forms', 'Test XSS payloads in input fields', 'Check for directory traversal'],
  },
  {
    icon: '🏴', title: 'Capture', color: 'var(--neon-green)',
    steps: ['Find the flag file (format: CBG{...})', 'Submit it via the Flag panel in-arena', 'Earn points for your team'],
  },
  {
    icon: '🛡', title: 'Defend (Blue Team)', color: 'var(--neon-orange)',
    steps: ['Monitor alerts in the AlertsPanel', 'Patch the exploited vulnerability', 'Block attacker IPs via WAF rules'],
  },
]

export default function PracticePage() {
  const [activeEnv, setActiveEnv] = useState('DVWA')
  const env = ENVIRONMENTS.find(e => e.id === activeEnv)!

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', padding: '3rem 2rem', maxWidth: 1100, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: '3rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--neon-cyan)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
          // PRACTICE MODE //
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,2.8rem)', fontWeight: 900, textTransform: 'uppercase', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
          SOLO SANDBOX
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.8, maxWidth: 600 }}>
          Train before entering live matches. Learn the vulnerabilities, capture practice flags, and understand each environment — no teams, no pressure.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>

        {/* Environment selector */}
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.25em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Choose Environment
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.1)' }}>
            {ENVIRONMENTS.map(e => (
              <div
                key={e.id}
                onClick={() => setActiveEnv(e.id)}
                style={{
                  padding: '1.25rem 1.5rem', cursor: 'pointer', background: activeEnv === e.id ? 'rgba(0,212,255,0.07)' : 'var(--bg-deep)',
                  borderLeft: activeEnv === e.id ? `3px solid ${e.color}` : '3px solid transparent',
                  transition: 'all 0.15s',
                }}
              >
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, color: activeEnv === e.id ? e.color : 'var(--text-primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  {e.name}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--text-muted)', marginTop: 4 }}>{e.tagline}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: e.color, marginTop: 4, opacity: 0.8 }}>⚡ {e.difficulty}</div>
              </div>
            ))}
          </div>

          {/* Selected env detail */}
          <div style={{ marginTop: '1.5rem', border: `1px solid ${env.color}33`, background: `${env.color}08`, padding: '1.5rem' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2em', color: env.color, textTransform: 'uppercase', marginBottom: '0.75rem' }}>Skills Covered</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: '1rem' }}>
              {env.skills.map(s => (
                <span key={s} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.58rem', color: 'var(--text-secondary)', border: `1px solid ${env.color}33`, padding: '0.15rem 0.5rem' }}>{s}</span>
              ))}
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>{env.desc}</p>
          </div>

          <div style={{ marginTop: '1rem', padding: '1rem', border: '1px solid rgba(255,153,0,0.2)', background: 'rgba(255,153,0,0.04)', fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--neon-orange)' }}>
            ⚠ Practice environments launch when Docker is running on the server.
            Points and flags earned here do NOT count toward your ranked profile.
          </div>
        </div>

        {/* Tutorial stepper */}
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.25em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>
            New Operator Tutorial
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {TUTORIAL_STEPS.map((step, i) => (
              <div key={step.title} style={{ border: '1px solid rgba(255,255,255,0.06)', background: 'var(--bg-deep)', padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '0.75rem' }}>
                  <div style={{ width: 28, height: 28, border: `1px solid ${step.color}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '0.65rem', fontWeight: 900, color: step.color }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div>
                    <span style={{ fontSize: '1rem' }}>{step.icon}</span>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem', fontWeight: 700, color: step.color, letterSpacing: '0.1em', textTransform: 'uppercase', marginLeft: 8 }}>{step.title}</span>
                  </div>
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {step.steps.map(s => (
                    <li key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: '0.63rem', color: 'var(--text-secondary)' }}>
                      <span style={{ color: step.color, fontSize: '0.5rem' }}>▸</span>{s}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: 8 }}>
            <Link href="/dashboard" style={{
              flex: 1, textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase',
              padding: '0.85rem', background: 'var(--neon-cyan)', color: 'var(--bg-void)', textDecoration: 'none',
              clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)',
              boxShadow: '0 0 20px rgba(0,212,255,0.3)',
            }}>
              Find a Match
            </Link>
            <a
              href="https://owasp.org/www-project-top-ten/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '0.85rem 1.25rem', fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--text-muted)',
                border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', textDecoration: 'none',
                letterSpacing: '0.1em', textTransform: 'uppercase',
              }}
            >
              OWASP Docs ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
