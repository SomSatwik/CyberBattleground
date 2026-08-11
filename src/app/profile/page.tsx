import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import { getXpProgress } from '@/lib/xp'
import { getProgressToNextRank } from '@/lib/ranks'
import { CATEGORY_CONFIG, DIFFICULTY_CONFIG } from '@/lib/challenges'
import type { AchievementCategory } from '@prisma/client'

export const metadata = { title: 'Operator Profile — CyberBattleground' }

const RANK_COLORS: Record<string, string> = {
  ROOKIE: '#6a9ab0', SCOUT: '#00ff88', OPERATOR: '#00d4ff',
  SPECIALIST: '#0066ff', ELITE: '#8800ff', CYBER_WARLORD: '#ff2244',
}

const ACH_CAT_COLORS: Record<AchievementCategory, string> = {
  COMBAT: '#ff2244', MASTERY: '#00d4ff', SOCIAL: '#00ff88',
  STREAK: '#ff9900', SPEED: '#8800ff',
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>
}) {
  const [session, params] = await Promise.all([auth(), searchParams])
  if (!session?.user?.id) redirect('/login')

  const targetId = params.userId ?? session.user.id
  const isOwn = targetId === session.user.id

  const user = await db.user.findUnique({
    where: { id: targetId },
    select: {
      id: true, name: true, username: true, image: true,
      rankTier: true, totalPoints: true, xp: true, level: true,
      currentStreak: true, longestStreak: true, createdAt: true,
      cyberCredits: isOwn, subscriptionTier: isOwn,
      _count: { select: { capturedFlags: true, teamMembers: true } },
      challengeSessions: {
        where: { status: 'COMPLETED' },
        orderBy: { completedAt: 'desc' },
        take: 10,
        include: {
          challenge: { select: { name: true, category: true, difficulty: true, slug: true } },
          completions: { select: { objectiveId: true } },
        },
      },
      userAchievements: {
        include: { achievement: true },
        orderBy: { unlockedAt: 'desc' },
        take: 24,
      },
    },
  })

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-void)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-red)', fontSize: '1.2rem' }}>
          ❌ OPERATOR NOT FOUND
        </div>
      </div>
    )
  }

  const xpData  = getXpProgress(user.xp)
  const rankData = getProgressToNextRank(user.totalPoints)
  const rankColor = RANK_COLORS[user.rankTier] ?? '#6a9ab0'
  const completedCount = user.challengeSessions.length

  // Build category stats from completed sessions
  const catStats: Record<string, number> = {}
  for (const s of user.challengeSessions) {
    const c = s.challenge.category
    catStats[c] = (catStats[c] ?? 0) + 1
  }
  const maxCat = Math.max(1, ...Object.values(catStats))

  const panel: React.CSSProperties = {
    background: 'rgba(6,11,18,0.9)',
    border: '1px solid rgba(0,212,255,0.12)',
    padding: '1.5rem',
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', padding: '2rem', fontFamily: 'var(--font-body)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* ── OPERATOR DOSSIER ── */}
        <div style={{ ...panel, display: 'flex', alignItems: 'center', gap: '2rem', position: 'relative', overflow: 'hidden' }}>
          {/* bg glow */}
          <div style={{ position: 'absolute', top: 0, right: 0, width: 300, height: 300, background: `radial-gradient(ellipse, ${rankColor}15 0%, transparent 70%)`, pointerEvents: 'none' }} />

          {/* Avatar */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{ width: 100, height: 100, borderRadius: '50%', border: `2px solid ${rankColor}`, overflow: 'hidden', background: 'var(--bg-deep)' }}>
              {user.image
                ? <img src={user.image} alt={user.username ?? 'avatar'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: rankColor, fontSize: '2.5rem', fontFamily: 'var(--font-display)', fontWeight: 900 }}>{(user.username ?? 'O')[0].toUpperCase()}</div>
              }
            </div>
            <div style={{ position: 'absolute', bottom: 4, right: 4, width: 14, height: 14, borderRadius: '50%', background: 'var(--neon-green)', border: '2px solid var(--bg-deep)', boxShadow: '0 0 8px var(--neon-green)' }} />
          </div>

          {/* Identity */}
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.3em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>
              // OPERATOR PROFILE //
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.4rem, 3vw, 2.2rem)', fontWeight: 900, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '-0.01em', margin: 0 }}>
              {user.username ?? user.name}
            </h1>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--neon-cyan)', letterSpacing: '0.15em', marginTop: 4 }}>
              {user.rankTier} // LVL {xpData.current.level} — {xpData.current.label.toUpperCase()}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', letterSpacing: '0.1em', color: 'var(--text-muted)', background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.1)', padding: '2px 8px' }}>
                SINCE {new Date(user.createdAt).getFullYear()}
              </span>
              {user.currentStreak > 0 && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', letterSpacing: '0.1em', color: 'var(--neon-orange)', background: 'rgba(255,153,0,0.05)', border: '1px solid rgba(255,153,0,0.2)', padding: '2px 8px' }}>
                  🔥 {user.currentStreak} DAY STREAK
                </span>
              )}
            </div>
          </div>

          {/* Rank Badge */}
          <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 120, height: 120, background: 'rgba(0,0,0,0.4)', border: `2px solid ${rankColor}30`, clipPath: 'polygon(12px 0%,100% 0%,calc(100% - 12px) 100%,0% 100%)' }}>
            <div style={{ fontSize: '2.5rem' }}>⚡</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.55rem', fontWeight: 900, color: rankColor, letterSpacing: '0.1em', textAlign: 'center', marginTop: 4 }}>
              {user.rankTier.replace('_', '\n')}
            </div>
          </div>
        </div>

        {/* ── STATS ROW ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
          {[
            { label: 'TOTAL POINTS', value: user.totalPoints.toLocaleString(), color: 'var(--neon-cyan)' },
            { label: 'FLAGS CAPTURED', value: user._count.capturedFlags, color: 'var(--neon-green)' },
            { label: 'MISSIONS DONE', value: completedCount, color: 'var(--text-primary)' },
            { label: 'STREAK DAYS', value: user.currentStreak, color: 'var(--neon-orange)' },
            { label: 'MATCHES PLAYED', value: user._count.teamMembers, color: 'var(--text-secondary)' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ ...panel, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 6 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* ── PROGRESS BARS ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {/* XP */}
          <div style={{ ...panel, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)' }}>XP PROGRESSION</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>
              <span style={{ color: 'var(--neon-cyan)' }}>LVL {xpData.current.level} — {xpData.current.label.toUpperCase()}</span>
              <span style={{ color: 'var(--text-muted)' }}>{xpData.next ? `LVL ${xpData.next.level}` : 'MAX'}</span>
            </div>
            <div style={{ height: 6, background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.1)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${xpData.progress}%`, background: 'linear-gradient(90deg, var(--neon-cyan), var(--neon-blue))', transition: 'width 1s ease', boxShadow: '0 0 8px rgba(0,212,255,0.5)' }} />
            </div>
            {xpData.next && <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'right' }}>{xpData.xpToNext.toLocaleString()} XP to next level</div>}
          </div>

          {/* Rank */}
          <div style={{ ...panel, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)' }}>RANK PROGRESSION</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>
              <span style={{ color: rankColor }}>{user.rankTier}</span>
              <span style={{ color: 'var(--text-muted)' }}>{rankData.next ? rankData.next.id : 'MAX TIER'}</span>
            </div>
            <div style={{ height: 6, background: `${rankColor}15`, border: `1px solid ${rankColor}20`, borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${rankData.progress}%`, background: `linear-gradient(90deg, ${rankColor}, ${rankColor}88)`, transition: 'width 1s ease', boxShadow: `0 0 8px ${rankColor}50` }} />
            </div>
            {rankData.next && <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'right' }}>{(rankData.next.minPoints - user.totalPoints).toLocaleString()} PTS to promotion</div>}
          </div>
        </div>

        {/* ── SPECIALIZATIONS + ACHIEVEMENTS ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
          {/* Specializations */}
          <div style={{ ...panel, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)', borderBottom: '1px solid rgba(0,212,255,0.08)', paddingBottom: 10 }}>
              SPECIALIZATIONS
            </div>
            {Object.keys(catStats).length === 0
              ? <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No missions completed yet.</div>
              : Object.entries(catStats).map(([cat, count]) => {
                  const cfg = CATEGORY_CONFIG[cat as keyof typeof CATEGORY_CONFIG]
                  return (
                    <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.65rem' }}>
                        <span style={{ color: cfg?.color ?? 'var(--text-secondary)' }}>{cfg?.icon} {cfg?.label ?? cat}</span>
                        <span style={{ color: 'var(--text-muted)' }}>{count}</span>
                      </div>
                      <div style={{ height: 4, background: 'rgba(0,0,0,0.3)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(count / maxCat) * 100}%`, background: cfg?.color ?? 'var(--neon-cyan)', transition: 'width 1s ease' }} />
                      </div>
                    </div>
                  )
                })
            }
          </div>

          {/* Achievements */}
          <div style={{ ...panel, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)', borderBottom: '1px solid rgba(0,212,255,0.08)', paddingBottom: 10 }}>
              ACHIEVEMENTS ({user.userAchievements.length})
            </div>
            {user.userAchievements.length === 0
              ? <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No achievements unlocked yet.</div>
              : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {user.userAchievements.map(ua => {
                    const catColor = ACH_CAT_COLORS[ua.achievement.category]
                    return (
                      <div key={ua.id} style={{ background: `${catColor}08`, border: `1px solid ${catColor}25`, padding: '0.75rem', display: 'flex', gap: 8, alignItems: 'flex-start', transition: 'border-color 0.2s' }}>
                        <div style={{ fontSize: '1.4rem', flexShrink: 0, filter: `drop-shadow(0 0 4px ${catColor})` }}>{ua.achievement.icon}</div>
                        <div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-primary)', fontWeight: 700, marginBottom: 2 }}>{ua.achievement.name}</div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--text-muted)' }}>{new Date(ua.unlockedAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
            }
          </div>
        </div>

        {/* ── RECENT ACTIVITY ── */}
        <div style={panel}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--text-muted)', borderBottom: '1px solid rgba(0,212,255,0.08)', paddingBottom: 10, marginBottom: 14 }}>
            RECENT MISSIONS
          </div>
          {user.challengeSessions.length === 0
            ? <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No missions completed yet.</div>
            : user.challengeSessions.map(s => {
                const dc = DIFFICULTY_CONFIG[s.challenge.difficulty]
                const cc = CATEGORY_CONFIG[s.challenge.category as keyof typeof CATEGORY_CONFIG]
                return (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', borderBottom: '1px solid rgba(0,212,255,0.05)', transition: 'background 0.2s' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ color: 'var(--neon-green)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>✓</div>
                      <div>
                        <a href={`/challenges/${s.challenge.slug}`} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-primary)', textDecoration: 'none' }}>{s.challenge.name}</a>
                        <div style={{ display: 'flex', gap: 6, marginTop: 3 }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: cc?.color ?? 'var(--neon-cyan)' }}>{cc?.icon} {cc?.label ?? s.challenge.category}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: dc.color }}>{dc.label}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--neon-cyan)' }}>{s.completions.length} objectives</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.55rem', color: 'var(--text-muted)' }}>{s.completedAt ? new Date(s.completedAt).toLocaleDateString() : ''}</div>
                    </div>
                  </div>
                )
              })
          }
        </div>

      </div>
    </div>
  )
}
