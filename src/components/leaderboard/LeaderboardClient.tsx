'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'

interface ApiPlayer {
  rank: number
  user: {
    id: string
    username: string
    image: string | null
    rankTier: string
  }
  points: number
  actions?: number
}

interface LeaderboardUser {
  id: string
  username: string
  image: string | null
  rankTier: string
  totalPoints: number
  flags: number
  streak: number
}

type Period = 'alltime' | 'weekly' | 'monthly'

export default function LeaderboardClient({ initialData, currentUserId }: { initialData: LeaderboardUser[], currentUserId?: string }) {
  const [period, setPeriod] = useState<Period>('alltime')
  const [data, setData] = useState<LeaderboardUser[]>(initialData)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (period === 'alltime' && data === initialData) return // Skip initial fetch

    const fetchLeaderboard = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/leaderboard?period=${period}&limit=100`)
        if (res.ok) {
          const json = await res.json()
          // Map API response to our UI model
          if (json.players) {
            const mapped: LeaderboardUser[] = json.players.map((p: ApiPlayer) => ({
              id: p.user.id,
              username: p.user.username || 'Unknown',
              image: p.user.image,
              rankTier: p.user.rankTier,
              totalPoints: p.points,
              flags: p.actions || 0, // Fallback as flags aren't explicitly returned
              streak: 0 // Fallback as streak isn't explicitly returned
            }))
            setData(mapped)
          }
        }
      } catch (e) {
        console.error(e)
      }
      setLoading(false)
    }

    fetchLeaderboard()
  }, [period, initialData, data])

  const top3 = data.slice(0, 3)

  return (
    <div className="flex flex-col gap-8">
      {/* HEADER & TABS */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-text-muted/30 pb-4">
        <div>
          <h1 className="text-3xl font-display text-text-primary uppercase tracking-widest">GLOBAL LEADERBOARD</h1>
          <p className="text-text-muted font-mono text-sm">Top operators ranked by total points</p>
        </div>
        <div className="flex bg-bg-deep border border-text-muted/30 p-1">
          {(['alltime', 'monthly', 'weekly'] as Period[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 font-mono text-xs transition-colors ${
                period === p 
                  ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan' 
                  : 'text-text-muted hover:text-text-primary border border-transparent'
              }`}
            >
              {p.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center min-h-[400px]">
          <div className="text-neon-cyan font-mono animate-pulse">FETCHING INTEL...</div>
        </div>
      ) : (
        <>
          {/* TOP 3 PODIUM */}
          {top3.length > 0 && (
            <div className="flex justify-center items-end gap-2 md:gap-6 mt-8 mb-12 h-64">
              {/* Rank 2 (Silver) */}
              {top3[1] && <PodiumPosition user={top3[1]} rank={2} color="text-slate-300" border="border-slate-300" height="h-32" />}
              {/* Rank 1 (Gold) */}
              {top3[0] && <PodiumPosition user={top3[0]} rank={1} color="text-yellow-400" border="border-yellow-400" height="h-44" glow="shadow-[0_0_30px_rgba(250,204,21,0.3)]" />}
              {/* Rank 3 (Bronze) */}
              {top3[2] && <PodiumPosition user={top3[2]} rank={3} color="text-amber-600" border="border-amber-600" height="h-24" />}
            </div>
          )}

          {/* FULL TABLE */}
          <div className="bg-panel border border-text-muted/30 overflow-hidden">
            <div className="grid grid-cols-12 gap-4 p-4 bg-bg-deep border-b border-text-muted/30 font-mono text-xs text-text-muted">
              <div className="col-span-1 text-center">RANK</div>
              <div className="col-span-5">OPERATOR</div>
              <div className="col-span-2 text-center">TIER</div>
              <div className="col-span-2 text-right">POINTS</div>
              <div className="col-span-1 text-center hidden md:block">FLAGS</div>
              <div className="col-span-1 text-center hidden md:block">STREAK</div>
            </div>
            
            <div className="flex flex-col">
              {data.map((user, idx) => {
                const isCurrentUser = user.id === currentUserId
                return (
                  <Link 
                    href={`/profile?userId=${user.id}`}
                    key={user.id} 
                    className={`grid grid-cols-12 gap-4 p-4 border-b border-text-muted/10 font-mono text-sm items-center transition-all animate-fade-up hover:bg-bg-deep ${
                      isCurrentUser ? 'bg-neon-cyan/5 border-l-2 border-l-neon-cyan' : 'even:bg-text-muted/5'
                    }`}
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div className={`col-span-1 text-center font-bold ${idx < 3 ? 'text-neon-cyan' : 'text-text-muted'}`}>
                      #{idx + 1}
                    </div>
                    <div className="col-span-5 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full border border-text-muted overflow-hidden shrink-0 relative">
                        {user.image ? (
                          <Image src={user.image} alt={user.username} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full bg-void flex items-center justify-center text-text-primary text-xs">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <span className={`truncate ${isCurrentUser ? 'text-neon-cyan font-bold' : 'text-text-primary'}`}>
                        {user.username}
                      </span>
                    </div>
                    <div className="col-span-2 text-center text-xs text-text-secondary">{user.rankTier}</div>
                    <div className="col-span-2 text-right text-neon-cyan">{user.totalPoints}</div>
                    <div className="col-span-1 text-center text-text-muted hidden md:block">{user.flags}</div>
                    <div className="col-span-1 text-center text-neon-orange hidden md:block">{user.streak > 0 ? `${user.streak}🔥` : '-'}</div>
                  </Link>
                )
              })}
              {data.length === 0 && (
                <div className="p-8 text-center text-text-muted font-mono">NO DATA AVAILABLE</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function PodiumPosition({ user, rank, color, border, height, glow = '' }: { user: LeaderboardUser, rank: number, color: string, border: string, height: string, glow?: string }) {
  return (
    <div className="flex flex-col items-center animate-fade-up">
      <Link href={`/profile?userId=${user.id}`} className="flex flex-col items-center hover:scale-105 transition-transform mb-2">
        <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full border-2 ${border} overflow-hidden mb-2 relative ${glow}`}>
          {user.image ? (
            <Image src={user.image} alt={user.username} fill className="object-cover" />
          ) : (
            <div className="w-full h-full bg-void flex items-center justify-center text-text-primary text-xl">
              {user.username.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="font-mono text-sm text-text-primary max-w-[100px] truncate text-center">{user.username}</div>
        <div className={`font-mono text-xs font-bold ${color}`}>{user.totalPoints} PTS</div>
      </Link>
      <div className={`w-20 md:w-28 ${height} ${border} border-t-4 bg-bg-deep flex items-start justify-center pt-2 text-2xl font-display ${color} ${glow}`}>
        #{rank}
      </div>
    </div>
  )
}
