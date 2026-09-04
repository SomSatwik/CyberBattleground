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

<img src="https://readme-typing-svg.herokuapp.com?font=Share+Tech+Mono&size=22&duration=3000&pause=500&color=00D4FF&center=true&vCenter=true&multiline=true&width=700&height=100&lines=%5B+SYSTEM+ONLINE+%5D+%E2%80%94+ARENA+ACTIVE;Real+Vulnerabilities.+Live+Combat.+No+Mercy.;Hack+The+Box+%C3%97+Valorant+%C3%97+CTF+%C3%97+SOC;Solo+Labs+%C2%B7+Ranked+Arena+%C2%B7+Global+Cyber+Combat" alt="Typing SVG" />

<br/>

[![Status](https://img.shields.io/badge/STATUS-OPERATIONAL-00ff88?style=for-the-badge&logo=statuspage&logoColor=black&labelColor=0a1220)](/)
[![Version](https://img.shields.io/badge/VERSION-0.2.0-00d4ff?style=for-the-badge&logo=git&logoColor=black&labelColor=0a1220)](/)
[![Stack](https://img.shields.io/badge/NEXT.JS-16.1.6-ffffff?style=for-the-badge&logo=nextdotjs&logoColor=black&labelColor=0a1220)](/)
[![React](https://img.shields.io/badge/REACT-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black&labelColor=0a1220)](/)
[![TypeScript](https://img.shields.io/badge/TYPESCRIPT-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0a1220)](/)
[![Docker](https://img.shields.io/badge/DOCKER-CONTAINERS-2496ED?style=for-the-badge&logo=docker&logoColor=white&labelColor=0a1220)](/)
[![License](https://img.shields.io/badge/LICENSE-MIT-ff2244?style=for-the-badge&logoColor=white&labelColor=0a1220)](/)

<br/>

> **Hack The Box × Valorant × CTF × SOC**  
> Real environments. Real exploits. Real rankings. Built for operators who want more than static theory.

<br/>

---

</div>

## `// TABLE OF CONTENTS`

```
[01] → Mission & Product Vision
[02] → Core Gameplay Modes
[03] → Architecture & Security Boundaries
[04] → Challenge Library & Seeding
[05] → Progression, XP & Rank Tiers
[06] → Tech Stack & Specifications
[07] → Quickstart & Local Setup
[08] → Environment Variables
[09] → Project Structure
[10] → Roadmap & Next Horizons
[11] → Contributing & Community
```

---

## `[01]` ⚡ Mission & Product Vision

**CyberBattleground** is an esports-style cybersecurity competition platform engineered for hackers, students, CTF players, and security operations analysts.

Instead of reading dry PDFs or answering static multiple-choice quizzes, operators jump straight into live, sandboxed vulnerable targets. Every kill is an exploit, every clutch is a patched CVE, and every operation leaves a verifiable attack trail on the SOC timeline.

```
┌─────────────────────────────────────────────────────────────────┐
│                      CORE PLATFORM PILLARS                      │
│                                                                 │
│   🎮 ESPORTS FEEL               🛡️ DEFENSIVE & OFFENSIVE        │
│   Cyberpunk aesthetic, live     Red Team attacks, Blue Team     │
│   socket feeds, real-time       defends, SOC incident stream    │
│   scoreboards, and ranks        monitors all events             │
│                                                                 │
│   🐳 DOCKER SANDBOXING          🏆 SERVER-AUTHORITATIVE         │
│   Ephemeral isolated networks   Zero client-side score trust,   │
│   per match and per solo lab    SHA-256 hashed flags, strictly   │
│   with resource boundaries      rate-limited flag submissions   │
└─────────────────────────────────────────────────────────────────┘
```

---

## `[02]` 🎮 Core Gameplay Modes

CyberBattleground supports both **Solo Operations** (jump in and hack immediately) and **Multiplayer Arenas** (competitive team combat):

### 1. Solo Cyber Labs (`/challenges`, `/lab/[sessionId]`)
- **Instant Deployment**: No teammates needed. Click "Deploy Target" and an isolated container spins up just for you.
- **Sequential Attack Chains**: Complete structured objectives from reconnaissance and enumeration to privilege escalation and exfiltration.
- **Dynamic Hints**: Unlock progressive tactical intel using earned Cyber Credits.
- **Live SOC Feed**: Watch real-time events (`TARGET_DEPLOYED`, `FLAG_CAPTURED`, `HINT_USED`, `CHALLENGE_COMPLETE`) logged as you progress.
- **Server-Side Flag Verification**: Flags are validated via SHA-256 hashes on the server with strict rate-limiting.

### 2. Competitive Match Arena (`/arena/[matchId]`)
- **Fast Matchmaking**: Supports 1v1 Practice duels (instant at 2 players) and full 3v3 team battles.
- **Red Team vs Blue Team**: Attackers infiltrate and capture objectives; Defenders patch vulnerabilities and detect intrusion.
- **Web Terminal Uplink**: Integrated xterm.js terminal stream directly into target environments via secure server-side Docker exec.
- **Live Network Topology**: Real-time visual network node graph with state updates over Socket.io.
- **In-Match Team Comms**: Sanitized, real-time team chat with XSS prevention.

---

## `[03]` 🔒 Architecture & Security Boundaries

```
                 [ OPERATOR BROWSER ]
                          │
         ┌────────────────┴────────────────┐
         │ HTTP / REST            WebSocket │
         ▼                                 ▼
   [ Next.js 16 App ]              [ Socket.io Server ]
  (Auth, API, UI SSR)              (Terminal, Events)
         │                                 │
         ├─── PostgreSQL 15 (Prisma ORM)   │
         ├─── Redis 7 (Queue & Pub/Sub) ───┤
         └─── Docker SDK (Dockerode)
                     │
                     ▼
       [ CONTAINER ISOLATION LAYER ]
  ┌─────────────────────────────────────────┐
  │  Isolated Bridge Networks               │
  │  ▸ ICC Disabled (No inter-container)    │
  │  ▸ Resource Limits (512MB RAM, 50% CPU) │
  │  ▸ Strict Image Allowlist               │
  │  ▸ 200 PIDs limit per container         │
  └─────────────────────────────────────────┘
```

### Security Highlights
- **Terminal Ownership Verification**: Container IDs are never accepted blindly from clients; the server resolves container instances by verifying user ownership and match participation.
- **Flag Storage Security**: Raw flags are never stored or returned in client payloads. Only SHA-256 hashes are compared server-side.
- **Rate-Limiting Guards**: Pre-configured Upstash sliding-window limiters guard flag submissions (5/min), queue joins (10/min), and general API endpoints.
- **Unified JWT Sessions**: NextAuth v5 runs on a unified JWT session strategy, ensuring seamless auth between Edge middleware and Node.js server runtimes.

---

## `[04]` 🎯 Challenge Library & Seeding

The platform comes pre-seeded with 4 real, production-ready vulnerable challenge environments:

| Challenge | Category | Difficulty | Target Image | Points | Skill Focus |
|---|---|---|---|---|---|
| **SQL Injection 101** | Web | `EASY` | `vulnerables/web-dvwa` | 300 | SQLi, Auth Bypass, DB Dump, Hash Cracking |
| **Broken Authentication** | Web | `EASY` | `bkimminich/juice-shop` | 350 | User Enumeration, Session Hijack, Default Creds |
| **IDOR: Access Control** | Web | `MEDIUM` | `vulnerables/web-dvwa` | 400 | Parameter Tampering, Horizontal PrivEsc, API Abuse |
| **JWT: Weak Token Signing** | API | `MEDIUM` | `bkimminich/juice-shop` | 500 | JWT Forgery, Secret Cracking, Alg Confusion |

To re-seed or populate challenges, rank tiers, and achievements:
```bash
npm run seed
```

---

## `[05]` 🏆 Progression, XP & Rank Tiers

### 6 Competitive Rank Tiers

| Rank | Badge | Points Required | Theme Color |
|---|:---:|:---:|:---:|
| **ROOKIE** | 🔰 | 0 – 999 | `#6a9ab0` |
| **SCOUT** | 🎯 | 1,000 – 4,999 | `#00ff88` |
| **OPERATOR** | ⚙️ | 5,000 – 14,999 | `#00d4ff` |
| **SPECIALIST** | 🔷 | 15,000 – 39,999 | `#0066ff` |
| **ELITE** | 💠 | 40,000 – 99,999 | `#8800ff` |
| **CYBER WARLORD** | ⚡ | 100,000+ | `#ff2244` |

### 19 Unlockable Achievements
- 🩸 **First Blood**: Capture your first flag
- 🎯 **Double Tap**: Capture 2 flags in a single session
- ⛓ **Chain Breaker**: Complete a full attack chain
- 0️⃣ **Zero Day**: Complete a challenge without using any hints
- ⚡ **Speed Demon**: Clear a mission in under 5 minutes
- 🔥 **Weekly Warrior**: Maintain a 7-day activity streak
- ...and 13 more achievements tracked in `/profile`.

---

## `[06]` 🛠️ Tech Stack & Specifications

- **Framework**: Next.js 16.1.6 (App Router + Turbopack)
- **Language**: TypeScript 5 + React 19.2
- **Database & ORM**: PostgreSQL 15 + Prisma ORM 6.19
- **Caching & Real-Time**: Redis 7 (ioredis) + Socket.io 4.8
- **Containerization**: Dockerode + isolated Docker bridge networks
- **Authentication**: NextAuth v5 (Beta 30) with GitHub OAuth + Instant Guest Mode
- **Terminal Emulator**: xterm.js + node-pty
- **Styling**: Cyberpunk design tokens + TailwindCSS v4 + Google Orbitron / Share Tech Mono fonts
- **Testing**: Playwright End-to-End test suite

---

## `[07]` 🚀 Quickstart & Local Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)
- [Docker](https://www.docker.com/) & Docker Compose
- Git

### 2. Clone & Install
```bash
git clone https://github.com/SomSatwik/CyberBattleground.git
cd CyberBattleground
npm install
```

### 3. Configure Environment
Copy the sample environment file:
```bash
cp .env.example .env
```
*(Optionally provide your GitHub OAuth credentials or use the built-in **Guest Mode** for zero-setup instant testing).*

### 4. Start Infrastructure Containers
Launch PostgreSQL (port `5433`) and Redis (port `6380`):
```bash
docker-compose up -d
```

### 5. Synchronize Database & Seed Content
```bash
npx prisma db push
npm run seed
```

### 6. Pull Challenge Docker Images (One-Time)
```bash
docker pull vulnerables/web-dvwa:latest
docker pull bkimminich/juice-shop:latest
docker pull webgoat/webgoat:latest
```

### 7. Launch Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## `[08]` 🔑 Environment Variables

| Variable | Description | Default / Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5433/cyberbg` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6380` |
| `AUTH_SECRET` | 32-byte secret for NextAuth JWT session encryption | `openssl rand -base64 32` |
| `AUTH_URL` | Base URL for authentication callbacks | `http://localhost:3000` |
| `GITHUB_CLIENT_ID` | GitHub OAuth App Client ID | *(Optional if using Guest Mode)* |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App Client Secret | *(Optional if using Guest Mode)* |
| `ENVIRONMENT_HOST` | Host address reachable by users for Docker labs | `http://localhost` |
| `UPSTASH_REDIS_REST_URL` | Optional Upstash URL for cloud rate-limiting | *(Falls back to no-op locally)* |
| `UPSTASH_REDIS_REST_TOKEN` | Optional Upstash Token | *(Falls back to no-op locally)* |

---

## `[09]` 📁 Project Structure

```
cyberbattleground/
├── server.ts                    # Custom HTTP + Socket.io Server
├── auth.config.ts               # NextAuth edge-safe provider configuration
├── docker-compose.yml           # Local services (PostgreSQL :5433, Redis :6380)
├── prisma/
│   ├── schema.prisma            # Database models & enums
│   └── seed.ts                  # Seed script for ranks, achievements & challenges
├── docs/
│   └── PRODUCT_ARCHITECTURE.md  # Deep technical architecture documentation
├── src/
│   ├── middleware.ts            # Route protection & session guard
│   ├── app/
│   │   ├── page.tsx             # Cyberpunk landing showcase
│   │   ├── login/               # GitHub OAuth + Instant Guest sign-in
│   │   ├── dashboard/           # Operator hub (Solo & Arena launchpad)
│   │   ├── challenges/          # Mission browser (Category/Difficulty filters)
│   │   │   └── [slug]/          # Mission briefing & target deployment
│   │   ├── lab/
│   │   │   └── [sessionId]/     # Active solo hacking session & flag submission
│   │   ├── arena/
│   │   │   └── [matchId]/       # Real-time multiplayer combat arena
│   │   ├── profile/             # Hacker dossier, XP bar & achievements
│   │   ├── leaderboard/         # Global rankings & podium
│   │   ├── admin/               # Restricted administrator operations console
│   │   └── api/                 # Secure server-authoritative API routes
│   ├── components/
│   │   ├── landing/             # Hero, features, gameplay, ranks
│   │   ├── challenges/          # Challenge cards, grids, launch triggers
│   │   ├── lab/                 # Flag submitter, hint reveal panel, SOC feed
│   │   ├── arena/               # Scoreboard, topology map, terminal widget
│   │   └── leaderboard/         # Podium, filterable operator table
│   └── lib/
│       ├── auth.ts              # NextAuth JWT session engine
│       ├── db.ts                # Prisma singleton instance
│       ├── docker.ts            # Dockerode sandbox container manager
│       ├── lab.ts               # Solo lab session lifecycle manager
│       ├── challenges.ts        # Challenge query helpers & config
│       ├── xp.ts                # Level thresholds & XP calculation
│       ├── achievements.ts      # Data-driven achievement unlock engine
│       ├── matchmaker.ts        # Redis matchmaking queue (1v1 & 3v3)
│       ├── ranks.ts             # Rank tier boundaries & progression
│       └── ratelimit.ts         # Upstash rate limiters
└── tests/
    └── e2e/                     # Playwright integration & API tests
```

---

## `[10]` 🗺️ Roadmap & Next Horizons

- [x] **Phase 1: Foundation & Security Fixes** (Server-side terminal validation, JWT session stability, route protection).
- [x] **Phase 2: Challenge System & Solo Labs** (Interactive briefing, container spawning, flag checking, progressive hints).
- [x] **Phase 3: Player Progression** (30 XP levels, 6 rank tiers, 19 achievements, global leaderboard).
- [x] **Phase 4: Instant Guest Mode & 1v1 Matchmaking** (Zero-barrier entry, 2-player quickstart arena).
- [ ] **Phase 5: Post-Match SOC Report & AI Analysis** (Gemini-powered attack path breakdown and defensive remediation tips).
- [ ] **Phase 6: Custom Challenge Dockerfile Importer** (Admin interface to register and build custom target images).
- [ ] **Phase 7: Live Tournament Engine** (Double-elimination brackets, spectator stream mode, live cast overlays).

---

## `[11]` 🤝 Contributing & Community

Contributions from hackers, developers, and security educators are warmly welcomed.

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/quantum-crypto-lab`)
3. Test your changes (`npm run build` and `npx tsc --noEmit`)
4. Commit your changes (`git commit -m "feat: add quantum crypto challenge"`)
5. Push to the branch (`git push origin feat/quantum-crypto-lab`)
6. Open a Pull Request

<br/>

<div align="center">

```
// BUILT FOR OPERATORS. BY OPERATORS. NO MERCY. //
```

**[⭐ Star the repository](https://github.com/SomSatwik/CyberBattleground) · [🐛 Report Bug](https://github.com/SomSatwik/CyberBattleground/issues) · [💡 Request Mission](https://github.com/SomSatwik/CyberBattleground/issues)**

</div>
