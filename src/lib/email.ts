import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM   = process.env.RESEND_FROM_EMAIL || 'arena@cyberbattleground.gg'

// ─── Email helpers ─────────────────────────────────────────────────────────────

export async function sendMatchStartEmail(opts: {
  to:       string
  name:     string
  matchId:  string
  side:     'RED' | 'BLUE'
  envUrl:   string
}) {
  return resend.emails.send({
    from:    FROM,
    to:      opts.to,
    subject: '⚔ Your Match is Starting — CyberBattleground',
    html: `
      <div style="background:#050d18;color:#e2e8f0;font-family:monospace;padding:32px;max-width:600px">
        <div style="color:#00d4ff;font-size:12px;letter-spacing:4px;text-transform:uppercase;margin-bottom:16px">// MISSION BRIEFING //</div>
        <h1 style="color:#fff;font-size:24px;margin:0 0 8px">OPERATOR ${opts.name.toUpperCase()}</h1>
        <p style="color:#94a3b8">Your match is <strong style="color:#00ff88">LIVE</strong>. You are on the
          <strong style="color:${opts.side === 'RED' ? '#ff2244' : '#00d4ff'}">${opts.side} TEAM</strong>.
        </p>
        <a href="${opts.envUrl}" style="display:inline-block;margin:24px 0;padding:12px 28px;background:#00d4ff;color:#050d18;font-weight:900;letter-spacing:2px;text-transform:uppercase;text-decoration:none">
          ENTER ARENA
        </a>
        <p style="color:#64748b;font-size:12px">Match ID: ${opts.matchId}</p>
      </div>
    `,
  })
}

export async function sendRankUpEmail(opts: {
  to:      string
  name:    string
  oldRank: string
  newRank: string
}) {
  return resend.emails.send({
    from:    FROM,
    to:      opts.to,
    subject: `🏆 RANK UP — You are now ${opts.newRank}`,
    html: `
      <div style="background:#050d18;color:#e2e8f0;font-family:monospace;padding:32px;max-width:600px">
        <div style="color:#ff6600;font-size:12px;letter-spacing:4px;text-transform:uppercase;margin-bottom:16px">// PROMOTION //</div>
        <h1 style="color:#fff;font-size:24px;margin:0 0 8px">OPERATOR ${opts.name.toUpperCase()}</h1>
        <p style="color:#94a3b8">
          <span style="color:#64748b;text-decoration:line-through">${opts.oldRank}</span>
          &nbsp;→&nbsp;
          <strong style="color:#00d4ff;font-size:18px">${opts.newRank}</strong>
        </p>
        <p style="color:#94a3b8">You have proven yourself on the battlefield. The arena awaits.</p>
        <a href="${process.env.NEXTAUTH_URL}/dashboard" style="display:inline-block;margin:24px 0;padding:12px 28px;background:#ff6600;color:#fff;font-weight:900;letter-spacing:2px;text-transform:uppercase;text-decoration:none">
          VIEW PROFILE
        </a>
      </div>
    `,
  })
}

export async function sendWeeklyRankSummaryEmail(opts: {
  to:          string
  name:        string
  rank:        string
  totalPoints: number
  weekWins:    number
  weekMatches: number
}) {
  return resend.emails.send({
    from:    FROM,
    to:      opts.to,
    subject: '📊 Your Weekly Arena Report — CyberBattleground',
    html: `
      <div style="background:#050d18;color:#e2e8f0;font-family:monospace;padding:32px;max-width:600px">
        <div style="color:#00d4ff;font-size:12px;letter-spacing:4px;text-transform:uppercase;margin-bottom:16px">// WEEKLY SITREP //</div>
        <h1 style="color:#fff;font-size:24px;margin:0 0 8px">OPERATOR ${opts.name.toUpperCase()}</h1>
        <table style="width:100%;border-collapse:collapse;margin:24px 0">
          ${[
            ['Current Rank', opts.rank],
            ['Total Points', opts.totalPoints.toLocaleString()],
            ['Wins (7d)', String(opts.weekWins)],
            ['Matches (7d)', String(opts.weekMatches)],
            ['Win Rate (7d)', opts.weekMatches ? `${Math.round(opts.weekWins / opts.weekMatches * 100)}%` : '—'],
          ].map(([label, value]) => `
            <tr style="border-bottom:1px solid #1e293b">
              <td style="padding:8px 0;color:#64748b;font-size:13px">${label}</td>
              <td style="padding:8px 0;color:#00d4ff;font-size:13px;text-align:right">${value}</td>
            </tr>
          `).join('')}
        </table>
        <a href="${process.env.NEXTAUTH_URL}/dashboard" style="display:inline-block;margin:16px 0;padding:12px 28px;background:#00d4ff;color:#050d18;font-weight:900;letter-spacing:2px;text-transform:uppercase;text-decoration:none">
          BACK TO ARENA
        </a>
      </div>
    `,
  })
}
