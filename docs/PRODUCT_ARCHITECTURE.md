# CYBERBATTLEGROUND — PRODUCT ARCHITECTURE DOCUMENT

> **Audit Date:** 2026-08-11  
> **Auditor:** Antigravity AI  
> **Repository:** https://github.com/SomSatwik/CyberBattleground  
> **Status:** Phase 1 Complete — Deep Audit

---

## 1. CURRENT ARCHITECTURE

### Stack Overview

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript 5 |
| **Runtime** | Node.js (custom server via `tsx server.ts`) |
| **Styling** | TailwindCSS v4 + Vanilla CSS variables |
| **Fonts** | Orbitron (display), Share Tech Mono (mono), Rajdhani (body) via Google Fonts |
| **ORM** | Prisma 6 |
| **Database** | PostgreSQL 15 (docker-compose: port 5433) |
| **Cache / Pub-Sub** | ioredis → Redis 7 (docker-compose: port 6380) |
| **Rate Limiting** | @upstash/ratelimit (Upstash Redis) |
| **Real-time** | Socket.io 4 (custom server, `/api/socket`) |
| **Auth** | NextAuth v5 beta (Prisma adapter, GitHub OAuth, database sessions) |
| **Email** | Resend |
| **Payments** | Stripe + Lemon Squeezy |
| **Analytics** | PostHog + Microsoft Clarity |
| **Container mgmt** | Dockerode (Docker SDK for Node.js) |
| **Terminal** | xterm.js + node-pty |
| **Testing** | Playwright (E2E) |

### Directory Structure

```
cyberbattleground/
├── server.ts                    ← Custom HTTP + Socket.IO server
├── auth.config.ts               ← NextAuth provider config (GitHub OAuth)
├── docker-compose.yml           ← Local: postgres:5433 + redis:6380
├── prisma/schema.prisma         ← Full data model
├── src/
│   ├── middleware.ts            ← Route protection (auth guard)
│   ├── app/
│   │   ├── page.tsx             ← Landing page (marketing)
│   │   ├── login/               ← GitHub OAuth login page
│   │   ├── dashboard/           ← Player hub (matchmaking)
│   │   ├── arena/[matchId]/     ← Live match arena
│   │   ├── practice/            ← Solo sandbox (environment picker)
│   │   ├── admin/               ← Admin panel (stats, matches, users, envs)
│   │   └── api/
│   │       ├── auth/            ← NextAuth handlers
│   │       ├── match/queue/     ← Matchmaking queue (POST/GET/DELETE)
│   │       ├── match/environment/ ← Container spawn/destroy
│   │       ├── flag/submit/     ← Flag validation + scoring
│   │       ├── score/update/    ← Score award endpoint
│   │       └── leaderboard/     ← Leaderboard with Redis caching
│   ├── components/
│   │   ├── landing/             ← Marketing page components
│   │   ├── dashboard/           ← QueueSystem, TutorialOverlay
│   │   ├── arena/               ← Scoreboard, EventLog, NetworkTopology,
│   │   │                           AlertsPanel, TeamChat, OperatorRoster,
│   │   │                           TerminalWidget
│   │   ├── Analytics.tsx        ← PostHog + Clarity integration
│   │   └── NotificationToaster.tsx
│   ├── hooks/
│   │   └── useSocket.ts         ← Socket.IO client hook
│   ├── lib/
│   │   ├── auth.ts              ← NextAuth config + session callbacks
│   │   ├── db.ts                ← Prisma client singleton
│   │   ├── redis.ts             ← ioredis client singleton
│   │   ├── docker.ts            ← Container lifecycle + network isolation
│   │   ├── matchmaker.ts        ← Queue logic + match formation
│   │   ├── scoring.ts           ← Point awards + match win detection
│   │   ├── ranks.ts             ← Rank tier definitions + progress calc
│   │   ├── streaks.ts           ← Daily activity + milestone grants
│   │   ├── credits.ts           ← Cyber Credits economy
│   │   ├── admin.ts             ← requireAdmin guard + makeAdmin util
│   │   ├── ratelimit.ts         ← Upstash rate limiters per route type
│   │   └── email.ts             ← Resend email utility
│   └── types/
│       └── next-auth.d.ts       ← Session type augmentation
```

---

## 2. CURRENT DATA MODEL

### Implemented Models

| Model | Purpose | Status |
|---|---|---|
| `User` | Player account, profile, stats | ✅ Complete |
| `Account` | OAuth accounts (NextAuth) | ✅ Complete |
| `Session` | Database sessions (NextAuth) | ✅ Complete |
| `Match` | Game match entity | ✅ Complete |
| `Team` | Red/Blue teams per match | ✅ Complete |
| `TeamMember` | Player-to-team assignment | ✅ Complete |
| `Round` | Match rounds (7-round format) | ✅ Complete |
| `Score` | Per-action point records | ✅ Complete |
| `Environment` | Docker container record | ✅ Complete |
| `Flag` | Hashed flags per environment | ✅ Complete |
| `RankTier` | Rank tier configuration | ✅ Schema only |
| `CreditTransaction` | Credit economy ledger | ✅ Complete |
| `StreakMilestone` | Streak reward grants | ✅ Complete |

### Missing Models (needed for full platform)

| Model | Why Needed |
|---|---|
| `Challenge` | Structured challenge/lab system |
| `ChallengeSession` | Solo challenge play sessions |
| `Objective` | Per-challenge objectives |
| `ObjectiveCompletion` | Track which objectives a player completed |
| `Hint` | Challenge hints with cost |
| `HintUsage` | Track which hints a player used |
| `Achievement` | Achievement definitions |
| `UserAchievement` | Player-earned achievements |
| `MatchEvent` | Timestamped events for SOC timeline |

---

## 3. CURRENT FEATURES

### ✅ WORKING / IMPLEMENTED

**Authentication & Identity**
- GitHub OAuth login via NextAuth v5
- Database-backed sessions (Prisma adapter)
- Auto-generated usernames on first login
- Route protection middleware
- Admin flag (`isAdmin`) with `requireAdmin()` guard
- Ban system (`isBanned`, `bannedAt`, `banReason`)

**Matchmaking**
- Redis-backed queue (sorted set by timestamp)
- Role preference (RED/BLUE/AUTO)
- Environment voting
- 3v3 match formation (`tryFormMatch` — requires 6 players)
- Queue position tracking
- Frontend polling every 3s (QueueSystem component)

**Docker / Environments**
- Isolated per-match Docker bridge networks (`cbg-{matchId}`)
- ICC disabled (`com.docker.network.bridge.enable_icc: false`)
- Three supported images: DVWA, Juice Shop, WebGoat
- Container resource limits: 512MB RAM, 50% CPU, 200 PID
- Container spawn, stop, remove lifecycle
- Environment reset (stop → remove → respawn)
- DB records per environment

**Scoring System**
- 10 defined score actions (5 Red, 5 Blue)
- Server-side point awards only
- User `totalPoints` updated atomically
- Match-level score aggregation
- Round win detection
- Match win detection (first to 7 rounds)

**Rank System**
- 6 tiers: ROOKIE → SCOUT → OPERATOR → SPECIALIST → ELITE → CYBER_WARLORD
- Points-based progression
- Progress percentage calculation
- `getRankForPoints` utility

**Cyber Credits**
- Credits earned/spent/purchased/streak
- Ledger via `CreditTransaction`
- Award/spend functions

**Streak System**
- Daily activity tracking
- Streak increment/reset
- Milestone grants at 100 and 365 days
- Streak unlocks subscription tiers (PRO at 100 days, ENTERPRISE at 365 days)
- Automatic tier expiry

**Flag System**
- SHA-256 hashed flag values in DB
- Server-side validation only
- `capturedById` prevents double-capture
- Rate-limited (5 submissions/minute)
- Credits awarded on capture

**Rate Limiting**
- Flag: 5/min
- Queue: 10/min
- Score: 30/min
- General: 60/min
- Upstash backend (with local no-op fallback)

**Real-time (Socket.IO)**
- Match namespace (`/match`) — player ready events
- Arena namespace (`/arena`) — score updates, node state changes, team chat
- Global notifications via Redis pub/sub
- XSS-sanitized team chat (server-side stripping)
- Terminal stream (xterm.js ↔ Docker exec)

**Arena UI**
- Match scoreboard (Red vs Blue, rounds, timer)
- Network topology visualization
- Event log (live SOC feed)
- Alerts panel
- Team chat (per-team, sanitized)
- Operator roster
- Terminal widget (xterm.js connected to Docker)

**Landing Page**
- Full marketing page with hero, gameplay, features, ranks, pricing, leaderboard sections
- Scrolling ticker, glitch animations, scan lines
- Static stats (fake numbers — not live)

**Dashboard**
- Player profile panel (username, rank, points, streak)
- Queue system with role/environment selection
- Tutorial overlay for new users

**Admin Panel**
- Stats overview (users, matches, flags, etc.)
- Recent matches table
- Sub-pages for matches, users, environments (structure exists, content TBD)

**Leaderboard API**
- All-time, daily, weekly periods
- Redis-cached (5-minute TTL)
- Returns top 100 players

**Practice Page**
- Environment picker (DVWA, Juice Shop, WebGoat)
- Tutorial steps for new operators
- Static content only (no actual deployment button)

---

## 4. CURRENTLY BROKEN / INCOMPLETE

### 🔴 CRITICAL ISSUES

**1. Terminal Security Risk**
- The terminal `terminal:start` event accepts `containerId` from the **client** without verification
- A malicious user could supply any `containerId` to exec into another player's container
- **Fix required:** Validate that `containerId` belongs to the requesting user's match

**2. No Challenge System**
- The platform has no structured Challenge model
- Practice page is purely static (no actual environment launch button)
- Flags are created only by match logic, not challenges

**3. Auth Username Bug**
- `signIn` callback always runs `upsert` with `update: { username }` — this overwrites usernames on every login

**4. Match Formation Requires Exactly 6 Players**
- Solo play is impossible in the current architecture
- There's no Solo Lab mode
- Practice page links to `/dashboard` not an actual sandbox

**5. Scoreboard Has Hardcoded Default Values**
- `initialRedScore = 480, initialBlueScore = 320, initialRound = 3`
- These fake defaults show on first load before real data arrives

**6. No Leaderboard Page**
- The leaderboard API exists but there is no `/leaderboard` route
- Middleware protects `/leaderboard` but the page doesn't exist

**7. No Profile Page**  
- Middleware protects `/profile` but the page doesn't exist

**8. Admin Panel Incomplete**
- `/admin/environments`, `/admin/matches`, `/admin/users` route directories exist but no `page.tsx` files confirmed inside

**9. QueueSystem Polling Bug**
- When `position === 0` while `inQueue`, it redirects to `/dashboard` instead of the match — this is wrong when a match is formed

**10. No Solo/Challenge Mode**
- The entire `practice/` page is static UI with no backend integration
- No actual way to deploy a practice environment from the UI

**11. Stripe/Lemon Squeezy Not Connected**
- Both payment libraries are installed but no payment routes exist

**12. Username Never Settable by User**
- Auto-generated on signup, no profile editing

---

## 5. SECURITY RISKS

### Current Security Posture

| Risk | Severity | Status |
|---|---|---|
| Terminal `containerId` not server-verified | 🔴 CRITICAL | Must fix |
| Username overwritten on every login | 🟠 HIGH | Bug |
| Docker socket exposed to app process | 🟡 MEDIUM | Accepted (by design), must not escalate |
| No environment ownership verification for terminal | 🔴 CRITICAL | Must fix |
| `score/update` API not audited for server-only enforcement | 🟡 MEDIUM | Review needed |
| Stripe/Lemon Squeezy endpoints absent but packages installed | 🟢 LOW | No active risk |
| Admin panel has no `/admin` layout-level auth guard | 🟠 HIGH | Must add |
| CORS: `origin: '*'` on Socket.IO | 🟡 MEDIUM | Should restrict in prod |

### Good Security Already in Place

- SHA-256 hashed flags (server-side only)
- Rate limiting on flag submission (5/min)
- Per-match isolated Docker networks
- ICC disabled on container networks
- Resource limits on all containers
- Team chat XSS stripped server-side
- `requireAdmin()` guard utility
- Auth middleware on all sensitive routes
- All scoring is server-authoritative

---

## 6. CURRENT AUTHENTICATION FLOW

```
User visits /login
    ↓
GitHub OAuth redirect
    ↓
NextAuth callback
    ↓
signIn callback:
  - Upserts user with auto-generated username
    ↓
Database session created
    ↓
session callback:
  - Enriches session with game data (rank, credits, etc.)
  - recordDailyActivity (streak tracking)
    ↓
User redirected to /dashboard
```

---

## 7. CURRENT DATA FLOW (MATCH)

```
Player → POST /api/match/queue (join)
    ↓
Redis sorted set (QUEUE_KEY)
    ↓
tryFormMatch() when size >= 6
    ↓
Creates: Match + Teams + TeamMembers + Round in DB
    ↓
spawnEnvironment() → Docker API → container started
    ↓
Redis pub: sys:notifications → Socket.IO global emit
    ↓
Players poll GET /api/match/queue every 3s
    ↓
Redirect to /arena/[matchId]
    ↓
Socket.IO /arena namespace join
    ↓
Live events: score:update, node:stateChange, chat:message
    ↓
Flag submit → POST /api/flag/submit
    ↓
SHA-256 verify → DB flag update → awardPoints → awardCredits
```

---

## 8. RECOMMENDED ARCHITECTURE

### Principle: Extend, Don't Replace

The existing foundation is solid. The stack is excellent. The database schema is well thought-out. The Docker isolation model is correct.

**What needs to be added (not replaced):**
1. Challenge system (model + API + UI)
2. Solo lab mode (frontend + environment deploy)
3. Full profile page
4. Leaderboard page
5. Achievements system
6. Attack timeline / SOC report
7. Missing page routes (profile, leaderboard)
8. Fix auth username bug
9. Fix terminal security
10. Challenge-aware flag system

### Target Architecture (Phase 2+)

```
                    CyberBattleground
                         │
          ┌──────────────┼──────────────┐
          │              │              │
      LANDING        DASHBOARD        ADMIN
          │              │              │
          │      ┌───────┼───────┐      │
          │      │               │      │
        AUTH   SOLO LAB    MATCH ARENA  │
                  │               │     │
             Challenge       Red/Blue   │
             Session         Teams      │
                  │               │     │
             Objectives      Scoring    │
             Flags           Events     │
             Hints           Terminal   │
                  │               │     │
              PROFILE          SOC      │
                  │           REPORT    │
              Stats           Timeline  │
              Achievements    AI Summary│
                  │                     │
              LEADERBOARD               │
                  │                     │
             Global/Weekly/Monthly      │
```

---

## 9. IMPLEMENTATION ROADMAP

### PHASE 1 — FOUNDATION (Current State + Fixes) ✅
- [x] Next.js 16 App Router
- [x] GitHub OAuth
- [x] Prisma + PostgreSQL
- [x] Redis + Socket.IO
- [x] Docker isolation
- [x] Scoring system
- [x] Rate limiting
- [x] Rank system
- [ ] Fix username overwrite bug
- [ ] Fix terminal containerId verification
- [ ] Add admin layout auth guard

### PHASE 2 — CHALLENGE SYSTEM (Next Priority)
- [ ] `Challenge` model in Prisma schema
- [ ] `ChallengeSession` model
- [ ] `Objective` + `ObjectiveCompletion` models
- [ ] `Hint` + `HintUsage` models
- [ ] Challenge browser page `/challenges`
- [ ] Challenge detail page `/challenges/[slug]`
- [ ] Solo lab deploy API
- [ ] Objective tracking API
- [ ] Challenge-specific flag creation
- [ ] First 3 real challenges (SQLi, Auth, IDOR)

### PHASE 3 — PLAYER PROGRESSION
- [ ] XP system (separate from totalPoints)
- [ ] Level progression (1–50+)
- [ ] Profile page `/profile`
- [ ] Profile stats (challenges, flags, time)
- [ ] Achievement system (model + engine)
- [ ] Achievement unlock notifications
- [ ] Leaderboard page `/leaderboard`

### PHASE 4 — MATCH & COMPETITION
- [ ] Real-time match events stored in DB
- [ ] `MatchEvent` model
- [ ] Attack timeline construction
- [ ] Post-match SOC report
- [ ] Match history page

### PHASE 5 — SOC & ANALYSIS
- [ ] Live SOC feed (real events from session)
- [ ] Post-match attack timeline
- [ ] AI SOC report (Gemini-powered summary)
- [ ] Defensive lessons per challenge

### PHASE 6 — POLISH
- [ ] Sound system (optional, muted default)
- [ ] Notification micro-animations
- [ ] Loading states
- [ ] Error boundaries
- [ ] Mobile responsiveness

### PHASE 7 — SECURITY HARDENING
- [ ] Terminal ownership verification (CRITICAL)
- [ ] Admin layout auth guard
- [ ] CORS restriction in production
- [ ] Score manipulation tests
- [ ] Session ownership checks everywhere

---

## 10. CHALLENGE ARCHITECTURE DESIGN

### Challenge Model (to be added to schema)

```prisma
model Challenge {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String   @db.Text
  story       String?  @db.Text
  category    ChallengeCategory
  difficulty  ChallengeDifficulty
  points      Int
  timeLimitMin Int?
  authorId    String?
  status      ChallengeStatus @default(DRAFT)
  dockerImage String
  version     String   @default("1.0.0")
  skillTags   String[]
  
  objectives  Objective[]
  hints       Hint[]
  sessions    ChallengeSession[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

enum ChallengeCategory {
  WEB API NETWORK CRYPTO FORENSICS 
  REVERSE_ENGINEERING BINARY OSINT
}

enum ChallengeDifficulty {
  EASY MEDIUM HARD INSANE
}

enum ChallengeStatus {
  DRAFT PUBLISHED ARCHIVED
}
```

### Solo Lab Flow

```
Player → /challenges
    ↓
Browse challenges (filter by category/difficulty)
    ↓
Click challenge → /challenges/[slug]
    ↓
Mission briefing (story, objectives, hints)
    ↓
POST /api/lab/start → ChallengeSession created
    ↓
Docker container spawned for this session
    ↓
Player attacks target
    ↓
POST /api/lab/objective → ObjectiveCompletion created
    ↓
POST /api/flag/submit (challenge mode) → flag validated server-side
    ↓
All objectives complete → session ends → XP/credits awarded
    ↓
SOC report generated
```

---

## 11. ENVIRONMENT ISOLATION MODEL

### Current (Good)
```
Host
└── Docker daemon
    └── cbg-{matchId} network (bridge, ICC disabled)
        └── cbg-env-{matchId}-dvwa-{ts} container
            - Memory: 512MB cap
            - CPU: 50% cap
            - PID: 200 cap
            - No restart
```

### Risk: The app process has Docker socket access
- Accepted risk for server operation
- **Never** expose Docker socket to player-controlled code
- **Never** let players specify Docker images
- **Never** let players specify network configuration
- All image choices must be from a fixed server-side allowlist (`ENVIRONMENT_IMAGES`)

### Terminal Security Fix Required
The terminal currently accepts `containerId` from the client Socket.IO event.
**Fix:** Map `matchId` → validated `containerId` on the server, never trust the client.

---

## 12. SCORING FORMULA

### Current (Simple)
```
score = action_points (fixed per action type)
```

### Recommended (Phase 2+)
```
final_score = base_points
            + objective_bonus (per completed objective)
            + speed_bonus (if completed under time_limit / 2)
            + first_blood_bonus (if first to complete this week)
            - hint_penalty (25 * hints_used)
            + streak_bonus (currentStreak > 7 ? 50 : 0)
```

---

*This document will be updated as implementation progresses.*
