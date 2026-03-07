export const RANK_TIERS = [
  { id: 'ROOKIE',        label: 'Rookie',        badge: '🔰', minPoints: 0,      maxPoints: 999,   color: '#6a9ab0' },
  { id: 'SCOUT',         label: 'Scout',          badge: '🎯', minPoints: 1000,   maxPoints: 4999,  color: '#00ff88' },
  { id: 'OPERATOR',      label: 'Operator',       badge: '⚙️',  minPoints: 5000,   maxPoints: 14999, color: '#00d4ff' },
  { id: 'SPECIALIST',    label: 'Specialist',     badge: '🔷', minPoints: 15000,  maxPoints: 39999, color: '#0066ff' },
  { id: 'ELITE',         label: 'Elite',          badge: '💠', minPoints: 40000,  maxPoints: 99999, color: '#8800ff' },
  { id: 'CYBER_WARLORD', label: 'Cyber Warlord',  badge: '⚡', minPoints: 100000, maxPoints: null,  color: '#ff2244' },
] as const

export type RankTierId = typeof RANK_TIERS[number]['id']

export function getRankForPoints(points: number) {
  for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
    if (points >= RANK_TIERS[i].minPoints) {
      return RANK_TIERS[i]
    }
  }
  return RANK_TIERS[0]
}

export function getProgressToNextRank(points: number) {
  const current = getRankForPoints(points)
  const currentIdx = RANK_TIERS.findIndex(t => t.id === current.id)
  const next = RANK_TIERS[currentIdx + 1]

  if (!next) return { current, next: null, progress: 100, pointsToNext: 0 }

  const range = next.minPoints - current.minPoints
  const earned = points - current.minPoints
  const progress = Math.min(100, Math.round((earned / range) * 100))
  const pointsToNext = next.minPoints - points

  return { current, next, progress, pointsToNext }
}
