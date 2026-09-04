import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const NAV = [
  { href: '/admin',              icon: '📊', label: 'Overview' },
  { href: '/admin/challenges',    icon: '🎯', label: 'Challenges' },
  { href: '/admin/matches',      icon: '⚔',  label: 'Matches' },
  { href: '/admin/users',        icon: '👥', label: 'Users' },
  { href: '/admin/environments', icon: '🐳', label: 'Environments' },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true, name: true },
  })

  if (!user?.isAdmin) redirect('/')

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-void)', fontFamily: 'var(--font-mono)' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, borderRight: '1px solid rgba(0,212,255,0.1)',
        background: 'rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column',
        padding: '1.5rem 0', position: 'sticky', top: 0, height: '100vh',
      }}>
        <div style={{ padding: '0 1.25rem 1.5rem', borderBottom: '1px solid rgba(0,212,255,0.08)' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.7rem', fontWeight: 900, letterSpacing: '0.2em', color: 'var(--neon-red)', textTransform: 'uppercase' }}>
            [ADMIN]
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.65rem', letterSpacing: '0.15em', color: 'var(--neon-cyan)', textTransform: 'uppercase', marginTop: 2 }}>
            CYBERBATTLEGROUND
          </div>
          <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', marginTop: 6 }}>
            {user.name ?? 'Admin'}
          </div>
        </div>

        <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV.map(({ href, icon, label }) => (
            <Link key={href} href={href} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '0.6rem 0.75rem', color: 'var(--text-secondary)',
              textDecoration: 'none', fontSize: '0.68rem', letterSpacing: '0.05em',
              borderRadius: 2, transition: 'all 0.15s',
            }}
            onMouseEnter={(e: any) => { e.currentTarget.style.background = 'rgba(0,212,255,0.06)'; e.currentTarget.style.color = 'var(--neon-cyan)' }}
            onMouseLeave={(e: any) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)' }}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid rgba(0,212,255,0.08)' }}>
          <Link href="/" style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
            ← Back to Site
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'auto', padding: '2rem' }}>
        {/* Top bar */}
        <div style={{
          borderBottom: '1px solid rgba(0,212,255,0.08)',
          marginBottom: '2rem', paddingBottom: '1rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            ⚠ RESTRICTED ACCESS — ADMIN CONSOLE
          </div>
          <div style={{ fontSize: '0.58rem', color: 'var(--neon-green)' }}>
            ● {new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC
          </div>
        </div>
        {children}
      </main>
    </div>
  )
}
