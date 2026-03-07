<!-- CYBERBATTLEGROUND README -->
<!-- ============================================================ -->

<div align="center">

```
 ██████╗██╗   ██╗██████╗ ███████╗██████╗ 
██╔════╝╚██╗ ██╔╝██╔══██╗██╔════╝██╔══██╗
██║      ╚████╔╝ ██████╔╝█████╗  ██████╔╝
██║       ╚██╔╝  ██╔══██╗██╔══╝  ██╔══██╗
╚██████╗   ██║   ██████╔╝███████╗██║  ██║
 ╚═════╝   ╚═╝   ╚═════╝ ╚══════╝╚═╝  ╚═╝
                                           
██████╗  █████╗ ████████╗████████╗██╗     ███████╗ ██████╗ ██████╗  ██████╗ ██╗   ██╗███╗   ██╗██████╗ 
██╔══██╗██╔══██╗╚══██╔══╝╚══██╔══╝██║     ██╔════╝██╔════╝ ██╔══██╗██╔═══██╗██║   ██║████╗  ██║██╔══██╗
██████╔╝███████║   ██║      ██║   ██║     █████╗  ██║  ███╗██████╔╝██║   ██║██║   ██║██╔██╗ ██║██║  ██║
██╔══██╗██╔══██║   ██║      ██║   ██║     ██╔══╝  ██║   ██║██╔══██╗██║   ██║██║   ██║██║╚██╗██║██║  ██║
██████╔╝██║  ██║   ██║      ██║   ███████╗███████╗╚██████╔╝██║  ██║╚██████╔╝╚██████╔╝██║ ╚████║██████╔╝
╚═════╝ ╚═╝  ╚═╝   ╚═╝      ╚═╝   ╚══════╝╚══════╝ ╚═════╝ ╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═══╝╚═════╝ 
```

<img src="https://readme-typing-svg.herokuapp.com?font=Share+Tech+Mono&size=22&duration=3000&pause=500&color=00D4FF&center=true&vCenter=true&multiline=true&width=700&height=100&lines=%5B+SYSTEM+ONLINE+%5D+%E2%80%94+ARENA+ACTIVE;Real+Vulnerabilities.+Live+Combat.+No+Mercy.;3v3+Red+Team+vs+Blue+Team+%C2%B7+Ranked+Leagues+%C2%B7+Global+Cyber+War" alt="Typing SVG" />

<br/>

[![Status](https://img.shields.io/badge/STATUS-ACTIVE-00ff88?style=for-the-badge&logo=statuspage&logoColor=black&labelColor=0a1220)](/)
[![Phase](https://img.shields.io/badge/PHASE-MVP_BUILD-00d4ff?style=for-the-badge&logo=rocket&logoColor=black&labelColor=0a1220)](/)
[![Stack](https://img.shields.io/badge/STACK-Next.js_14-ffffff?style=for-the-badge&logo=nextdotjs&logoColor=black&labelColor=0a1220)](/)
[![License](https://img.shields.io/badge/LICENSE-MIT-ff2244?style=for-the-badge&logoColor=white&labelColor=0a1220)](/)
[![PRs](https://img.shields.io/badge/PRs-WELCOME-8800ff?style=for-the-badge&logoColor=white&labelColor=0a1220)](/)

<br/>

> **The world's most advanced competitive cybersecurity platform.**  
> Real environments. Real exploits. Real rankings. Built for operators who want more than theory.

<br/>

---

</div>

## `// NAVIGATION`

```
[01] → What Is This          [06] → Scoring System
[02] → How It Works          [07] → Tech Stack
[03] → Features              [08] → Getting Started
[04] → Game Mechanics        [09] → Roadmap
[05] → Monetization          [10] → Contributing
```

---

## `[01]` ⚡ What Is CyberBattleground

**CyberBattleground** is a competitive, real-time cybersecurity combat platform where players fight in **3v3 Red Team vs Blue Team** matches inside live, isolated vulnerable environments.

Think **Hack The Box** had a baby with **Valorant** — except every kill is an exploit and every clutch is a patched CVE.

```
┌─────────────────────────────────────────────────────────────────┐
│                      MATCH ARCHITECTURE                         │
│                                                                 │
│   RED TEAM (Attackers)          BLUE TEAM (Defenders)          │
│   ─────────────────────         ──────────────────────         │
│   ▸ Exploit vulnerabilities     ▸ Detect intrusions            │
│   ▸ Escalate privileges         ▸ Patch vulnerabilities        │
│   ▸ Exfiltrate data/flags       ▸ Remove backdoors             │
│   ▸ Plant backdoors             ▸ Restore compromised systems  │
│                                                                 │
│              [ ISOLATED DOCKER ENVIRONMENT ]                    │
│   webapps · databases · APIs · servers · hidden flags          │
│                                                                 │
│              First to WIN 7 ROUNDS wins the match              │
└─────────────────────────────────────────────────────────────────┘
```

---

## `[02]` 🎮 How It Works

### The Match Loop

```
USER JOINS QUEUE
      │
      ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  MATCHMAKER │────▶│  LOBBY      │────▶│  ROUND      │
│  3v3 teams  │     │  Countdown  │     │  STARTS     │
└─────────────┘     └─────────────┘     └─────────────┘
                                               │
                          ┌────────────────────┤
                          │                    │
                    ┌─────▼────┐         ┌─────▼────┐
                    │ RED WINS │         │BLUE WINS │
                    │ Round +1 │         │ Round +1 │
                    └──────────┘         └──────────┘
                          │
                    ┌─────▼────────────────────────┐
                    │   FIRST TO 7 ROUNDS WINS     │
                    │   Match ends · Points awarded │
                    └──────────────────────────────┘
```

### Environment Lifecycle

```
ROUND START                                              ROUND END
    │                                                       │
    ▼                                                       ▼
[Docker Compose spins up]──▶[Vulnerable env live]──▶[Auto-reset/destroy]
    │                              │                        │
    ├─ DVWA (Web vulns)            ├─ Flags hidden          └─ Scores committed
    ├─ Juice Shop (APIs)           ├─ WebSocket events fire    to database
    └─ Custom challenge            └─ Real-time dashboard
```

---

## `[03]` 🔥 Platform Features

<table>
<tr>
<td width="50%">

### ⚔️ Combat System
- 3v3 Red vs Blue team format
- 7-round match structure
- Live sandboxed Docker environments
- Real CVE-based challenge library
- Flag capture & verification system
- Round auto-reset between fights

</td>
<td width="50%">

### 📡 Real-Time Everything
- WebSocket-powered live event stream
- Animated network topology map
- Live scoreboard & round tracker
- Active alerts & intrusion detection
- Team comms (in-match chat)
- Operator roster with live status

</td>
</tr>
<tr>
<td width="50%">

### 🏆 Progression & Ranking
- 6 rank tiers (Rookie → Cyber Warlord)
- Daily / Weekly / All-time leaderboards
- Season-based competitive ranking
- Weekly prize pool ($10K+ planned)
- Badges, certs, and credentials

</td>
<td width="50%">

### 💰 Monetization Engine
- Free / Pro / Enterprise tiers
- Daily streak system (100-day → free Pro)
- Cyber Credits (⚡) in-match economy
- Stripe subscriptions (INR + USD)
- Cosmetics shop
- University & corporate licensing

</td>
</tr>
</table>

---

## `[04]` 🎯 Game Mechanics

### Point System

```
╔══════════════════════════════════════════════════════════╗
║                    RED TEAM (Attack)                     ║
╠══════════════════════════════════════════════════════════╣
║  Remote Code Execution (RCE)          →  +500 pts       ║
║  Privilege Escalation                 →  +350 pts       ║
║  Flag Exfiltration                    →  +400 pts       ║
║  Backdoor Persistence                 →  +250 pts       ║
║  SQL Injection / XSS                  →  +150 pts       ║
║  Lateral Movement                     →  +200 pts       ║
╚══════════════════════════════════════════════════════════╝

╔══════════════════════════════════════════════════════════╗
║                   BLUE TEAM (Defense)                    ║
╠══════════════════════════════════════════════════════════╣
║  Patch Critical Vulnerability         →  +700 pts       ║
║  Detect & Block Intrusion             →  +600 pts       ║
║  Remove Backdoor                      →  +550 pts       ║
║  Restore Compromised Service          →  +450 pts       ║
║  Update Firewall Rule                 →  +300 pts       ║
║  Successful Incident Response         →  +400 pts       ║
╚══════════════════════════════════════════════════════════╝

NOTE: Blue Team earns higher points to balance attack/defense asymmetry.
```

### Rank Tiers

| Rank | Badge | Points Required | Percentile |
|------|-------|----------------|------------|
| 🔰 Rookie | Entry | 0 – 999 | Everyone |
| 💻 Script Kiddie | Script | 1K – 4,999 | Top 60% |
| 🗡️ Pentester | Blade | 5K – 19,999 | Top 30% |
| 🔍 Security Analyst | Eye | 20K – 74,999 | Top 10% |
| ⚡ Elite Hacker | Bolt | 75K – 199,999 | Top 2% |
| 👑 **Cyber Warlord** | Crown | 200K+ | **Top 0.1%** |

---

## `[05]` 💳 Monetization Model

### Access Tiers

```
┌───────────────┬─────────────────┬──────────────────────┐
│   RECRUIT     │    OPERATOR     │      WARLORD         │
│   (Free)      │  ₹430/mo ($5)   │  ₹4,300/mo ($50)     │
├───────────────┼─────────────────┼──────────────────────┤
│ 3 matches/wk  │ Unlimited match │ Private environments │
│ 50 challenges │ 340+ challenges │ Custom challenges    │
│ Public boards │ Priority queue  │ Team admin panel     │
│               │ Prize eligible  │ Employee training    │
│               │ Ranked seasons  │ University license   │
│               │                 │ Dedicated support    │
└───────────────┴─────────────────┴──────────────────────┘
```

### Earn Your Way Up (Streak System)

```
DAY 1 ──────────── DAY 100 ─────────────────── DAY 365
  │                    │                           │
  ▼                    ▼                           ▼
[Start]        [1 FREE month Pro]       [1 FREE month Enterprise]
               No credit card.         No credit card.
               Just show up.           Just show up every day.
```

### Cyber Credits ⚡

```
500  ⚡  →  ₹99   ($1.20)   — Starter Pack
1500 ⚡  →  ₹249  ($3.00)   — Operator Pack  ← Best Value
5000 ⚡  →  ₹699  ($8.40)   — Warlord Pack
```
> Spend on: cosmetic skins, name tags, terminal themes, animated rank badges

---

## `[06]` 📊 Scoring & Win Conditions

```javascript
// Round Win Logic
function checkRoundWin(match) {
  const timeExpired = match.roundTimer <= 0;
  const criticalSystemsDown = match.blueNodes.filter(n => n.compromised).length >= 3;

  if (criticalSystemsDown && !match.blueCanRecover) {
    return 'RED_WINS_ROUND'; // Red captures round
  }

  if (timeExpired && !match.redScoredFlag) {
    return 'BLUE_WINS_ROUND'; // Blue successfully defended
  }
}

// Match Win Logic
function checkMatchWin(match) {
  if (match.redRounds >= 7) return 'RED_TEAM_WINS';
  if (match.blueRounds >= 7) return 'BLUE_TEAM_WINS';
  return 'IN_PROGRESS';
}
```

---

## `[07]` 🛠️ Tech Stack

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│  Next.js 14  ·  TailwindCSS  ·  Socket.io Client           │
│  Orbitron · Share Tech Mono · Rajdhani (fonts)              │
├─────────────────────────────────────────────────────────────┤
│                         BACKEND                             │
│  Node.js / Express  ·  Socket.io Server  ·  NextAuth.js     │
│  REST API  ·  Stripe  ·  Prisma ORM                        │
├─────────────────────────────────────────────────────────────┤
│                        DATABASE                             │
│  PostgreSQL (primary)  ·  Redis (sessions + match queue)    │
├─────────────────────────────────────────────────────────────┤
│                    ENVIRONMENTS                             │
│  Docker Compose (per match)  ·  DVWA  ·  Juice Shop         │
│  WebGoat  ·  Custom flag injection system                   │
├─────────────────────────────────────────────────────────────┤
│                     INFRASTRUCTURE                          │
│  AWS / GCP  ·  Kubernetes (Phase 2)  ·  Firecracker (P3)    │
│  Stripe (payments)  ·  PostHog (analytics)  ·  WireGuard    │
└─────────────────────────────────────────────────────────────┘
```

### Dependencies

```bash
# Core
next@14          react@18         tailwindcss@3
socket.io@4      prisma@5         next-auth@4

# Infrastructure  
dockerode        redis            @prisma/client

# Payments & Analytics
stripe           posthog-js       @stripe/stripe-js

# Security
express-rate-limit   bcryptjs     jsonwebtoken
```

---

## `[08]` 🚀 Getting Started

### Prerequisites

```bash
node >= 18.0.0
docker >= 24.0.0
docker-compose >= 2.0.0
postgresql >= 15
redis >= 7.0
```

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/yourusername/cyberbattleground.git
cd cyberbattleground

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
```

### Environment Variables

```bash
# .env.local

# App
NEXTAUTH_SECRET=your_secret_here
NEXTAUTH_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/cyberbattleground
REDIS_URL=redis://localhost:6379

# OAuth
GITHUB_CLIENT_ID=your_github_id
GITHUB_CLIENT_SECRET=your_github_secret
GOOGLE_CLIENT_ID=your_google_id
GOOGLE_CLIENT_SECRET=your_google_secret

# Stripe (INR)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Docker
DOCKER_SOCKET=/var/run/docker.sock
ENVIRONMENT_NETWORK=cyberbattleground_net
```

### Run It

```bash
# Start infrastructure
docker-compose up -d postgres redis

# Push DB schema
npx prisma db push
npx prisma db seed

# Start dev server
npm run dev

# Open the arena
open http://localhost:3000
```

---

## `[09]` 🗺️ Roadmap

```
2025 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 2026

Q1 2025                   Q3 2025                    Q1 2026
   │                         │                           │
   ▼                         ▼                           ▼
┌──────────┐           ┌──────────┐               ┌──────────┐
│  PHASE 1 │           │  PHASE 2 │               │  PHASE 3 │
│   MVP    │           │  RANKED  │               │  GLOBAL  │
│  LAUNCH  │           │ PLATFORM │               │  LEAGUE  │
├──────────┤           ├──────────┤               ├──────────┤
│ Auth     │           │ K8s +    │               │ $100K    │
│ 3v3 MM   │           │ Firecrk  │               │ Tourney  │
│ Docker   │           │ 200+ CVE │               │ AI Chals │
│ Dash     │           │ Season 1 │               │ Mobile   │
│ Scoring  │           │ Prizes   │               │ Certs    │
│ Stripe   │           │ Spectate │               │ Broadcast│
└──────────┘           └──────────┘               └──────────┘
 ✅ IN PROGRESS         🔵 PLANNED                  🔮 VISION
```

### Build Progress

| Phase | Feature | Status |
|-------|---------|--------|
| 0 | Foundation & Design System | ✅ Complete |
| 1 | Auth & Player Profiles | 🔄 In Progress |
| 2 | Database & Backend Core | 🔄 In Progress |
| 3 | Matchmaking System | ⏳ Queued |
| 4 | Game Dashboard (WebSockets) | ⏳ Queued |
| 5 | Environment Orchestration | ⏳ Queued |
| 6 | Scoring System | ⏳ Queued |
| 7 | Leaderboard & Ranks | ⏳ Queued |
| 8 | Monetization (Stripe + Credits) | ⏳ Queued |
| 9 | Landing Page (from prototype) | ⏳ Queued |
| 11 | Admin Panel | 📋 Planned |
| 12 | Security Hardening | 📋 Planned |
| 13 | Onboarding & Analytics | 📋 Planned |

---

## `[10]` 🤝 Contributing

```
WANT TO FIGHT FOR THE PLATFORM?
```

We're building in public and welcome operators who want to contribute.

### How to Contribute

```bash
# 1. Fork the repo
# 2. Create your feature branch
git checkout -b feat/your-feature-name

# 3. Commit your changes
git commit -m "feat: add [feature] — closes #[issue]"

# 4. Push to branch
git push origin feat/your-feature-name

# 5. Open a Pull Request
```

### Contribution Areas

| Area | Difficulty | What's Needed |
|------|-----------|---------------|
| 🐛 Bug fixes | Easy | Find issues, fix them |
| 🎨 UI components | Medium | Cyberpunk React components |
| ⚙️ API routes | Medium | REST endpoints |
| 🔒 Security | Hard | Sandboxing, isolation |
| 🐳 Docker images | Hard | New vulnerable environments |
| 🏗️ Infrastructure | Expert | K8s configs, Terraform |

### Code Style

```bash
# Lint before PR
npm run lint

# Type check
npm run type-check

# Tests
npm run test
```

---

## `[11]` 📁 Project Structure

```
cyberbattleground/
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── (auth)/             # Auth pages
│   │   ├── dashboard/          # Game dashboard
│   │   ├── leaderboard/        # Rankings
│   │   ├── profile/            # Player profiles
│   │   └── api/                # API routes
│   │       ├── auth/           # NextAuth
│   │       ├── match/          # Matchmaking
│   │       ├── flag/           # Flag submission
│   │       ├── score/          # Scoring engine
│   │       ├── credits/        # Cyber credits
│   │       └── stripe/         # Payments
│   ├── components/
│   │   ├── dashboard/          # Game UI components
│   │   ├── ui/                 # Shared components
│   │   └── layout/             # Nav, Footer
│   ├── lib/
│   │   ├── streaks.ts          # Streak system
│   │   ├── credits.ts          # Credits economy
│   │   ├── docker.ts           # Environment manager
│   │   ├── scoring.ts          # Points engine
│   │   └── matchmaker.ts       # Queue logic
│   └── types/                  # TypeScript types
├── prisma/
│   ├── schema.prisma           # Full DB schema
│   └── seed.ts                 # Seed data
├── docker/
│   ├── environments/           # Vulnerable app images
│   └── compose/                # Per-match templates
└── public/
    └── prototype/              # Original HTML prototype
```

---

## `[12]` 🗄️ Database Schema (Overview)

```sql
-- Core Tables
users           -- Player accounts, rank, credits, streak
sessions        -- NextAuth sessions
matches         -- Match metadata, status, winner
teams           -- Team composition per match
rounds          -- Individual round results
scores          -- Per-player action scores
environments    -- Docker environment tracking
flags           -- Flag definitions + submission log
subscriptions   -- Stripe subscription records
credit_txns     -- Credit purchase + spend history
```

---

## `[13]` 🔒 Security Model

```
PLAYER MACHINE
      │
      │ (WireGuard VPN tunnel)
      ▼
MATCH ENVIRONMENT (Isolated Docker Network)
      │
      ├── web-01 (DVWA)        ← Intentionally vulnerable
      ├── api-gw (Juice Shop)  ← Intentionally vulnerable  
      ├── db-main (MySQL)      ← Intentionally vulnerable
      └── file-srv             ← Intentionally vulnerable
      
      ↕ NETWORK ISOLATION — NO EGRESS TO REAL INTERNET
      ↕ RATE LIMITED API — FLAG BRUTE FORCE PREVENTED
      ↕ CONTAINER ESCAPE MONITORING — ALERTS TO ADMIN
```

> ⚠️ All exploits stay inside the arena. CyberBattleground takes zero-tolerance approach to real-world exploitation. Violators are permanently banned.

---

## `[14]` 📜 License

```
MIT License — Use it. Fork it. Build on it. 
Just don't claim you built the arena.
```

---

<div align="center">

```
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║    THE ARENA IS OPEN. THE QUESTION IS —                     ║
║                                                              ║
║           ARE YOU RED OR BLUE?                              ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
```

<img src="https://readme-typing-svg.herokuapp.com?font=Share+Tech+Mono&size=14&duration=4000&pause=1000&color=FF2244&center=true&vCenter=true&width=600&lines=%5B+SYSTEM+BREACH+DETECTED+%5D;%5B+INITIALIZING+COUNTERMEASURES+%5D;%5B+WELCOME+TO+THE+BATTLEGROUND+%5D" alt="Typing SVG" />

<br/>

[![Twitter](https://img.shields.io/badge/Twitter-@cyberbattlegnd-00d4ff?style=for-the-badge&logo=twitter&logoColor=white&labelColor=0a1220)](/)
[![Discord](https://img.shields.io/badge/Discord-Join_Server-8800ff?style=for-the-badge&logo=discord&logoColor=white&labelColor=0a1220)](/)
[![Website](https://img.shields.io/badge/Website-cyberbattleground.gg-ff2244?style=for-the-badge&logo=googlechrome&logoColor=white&labelColor=0a1220)](/)

<br/>

```
// Built by operators. For operators. No mercy. //
```

**[⭐ Star this repo](/) · [🐛 Report Bug](/) · [💡 Request Feature](/) · [🤝 Contribute](/)**

</div>
