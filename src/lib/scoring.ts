import { MatchSide } from '@prisma/client'
import { db } from './db'

// ─── Point Values per Action ──────────────────────────────────────────────────
export const SCORE_ACTIONS = {
  // Red Team (Attackers)
  exploit_vuln:     { points: 150, side: MatchSide.RED,  label: 'Exploited Vulnerability' },
  capture_flag:     { points: 200, side: MatchSide.RED,  label: 'Captured Flag' },
  privilege_esc:    { points: 300, side: MatchSide.RED,  label: 'Privilege Escalation' },
  lateral_move:     { points: 100, side: MatchSide.RED,  label: 'Lateral Movement' },
  data_exfil:       { points: 250, side: MatchSide.RED,  label: 'Data Exfiltration' },
  // Blue Team (Defenders)
  patch_vuln:       { points: 120, side: MatchSide.BLUE, label: 'Patched Vulnerability' },
  detect_attack:    { points: 80,  side: MatchSide.BLUE, label: 'Detected Attack' },
  restore_service:  { points: 180, side: MatchSide.BLUE, label: 'Restored Service' },
  isolate_node:     { points: 100, side: MatchSide.BLUE, label: 'Isolated Compromised Node' },
  revoke_access:    { points: 130, side: MatchSide.BLUE, label: 'Revoked Attacker Access' },
} as const

export type ScoreAction = keyof typeof SCORE_ACTIONS

export async function awardPoints(
  userId: string,
  matchId: string,
  action: ScoreAction
) {
  const actionDef = SCORE_ACTIONS[action]
  if (!actionDef) throw new Error(`Unknown action: ${action}`)

  const [score] = await Promise.all([
    db.score.create({
      data: { userId, matchId, action, points: actionDef.points, side: actionDef.side },
    }),
    db.user.update({
      where: { id: userId },
      data:  { totalPoints: { increment: actionDef.points } },
    }),
  ])

  return score
}

export async function getMatchScores(matchId: string) {
  const scores = await db.score.findMany({
    where: { matchId },
    include: { user: { select: { id: true, name: true, username: true } } },
  })

  const red  = scores.filter(s => s.side === MatchSide.RED).reduce((a, s) => a + s.points, 0)
  const blue = scores.filter(s => s.side === MatchSide.BLUE).reduce((a, s) => a + s.points, 0)

  return { scores, totals: { red, blue } }
}

export async function checkRoundWin(matchId: string, roundNumber: number) {
  const round = await db.round.findUnique({
    where: { matchId_roundNumber: { matchId, roundNumber } },
  })
  if (!round) return null

  // Round winner = highest scorer at end of round
  if (round.redScore > round.blueScore) return MatchSide.RED
  if (round.blueScore > round.redScore) return MatchSide.BLUE
  return null // draw — no round winner
}

export async function checkMatchWin(matchId: string): Promise<MatchSide | null> {
  const rounds = await db.round.findMany({
    where: { matchId, winningSide: { not: null } },
  })

  const redWins  = rounds.filter(r => r.winningSide === MatchSide.RED).length
  const blueWins = rounds.filter(r => r.winningSide === MatchSide.BLUE).length

  if (redWins  >= 7) return MatchSide.RED
  if (blueWins >= 7) return MatchSide.BLUE
  return null
}
