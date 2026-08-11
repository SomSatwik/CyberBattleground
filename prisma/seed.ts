/**
 * Prisma Seed — CyberBattleground
 * Run: npx prisma db seed
 *
 * Seeds:
 * - RankTiers
 * - Achievements
 * - Challenges (3 real challenges with objectives and hints)
 */

import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'

const db = new PrismaClient()

function hashFlag(value: string) {
  return crypto.createHash('sha256').update(value.trim()).digest('hex')
}

async function main() {
  console.log('🌱 Seeding CyberBattleground...\n')

  // ─── Rank Tiers ───────────────────────────────────────────────────────────
  const rankTiers = [
    { name: 'ROOKIE',        label: 'Rookie',        badge: '🔰', minPoints: 0,      maxPoints: 999,   color: '#6a9ab0' },
    { name: 'SCOUT',         label: 'Scout',          badge: '🎯', minPoints: 1000,   maxPoints: 4999,  color: '#00ff88' },
    { name: 'OPERATOR',      label: 'Operator',       badge: '⚙️',  minPoints: 5000,   maxPoints: 14999, color: '#00d4ff' },
    { name: 'SPECIALIST',    label: 'Specialist',     badge: '🔷', minPoints: 15000,  maxPoints: 39999, color: '#0066ff' },
    { name: 'ELITE',         label: 'Elite',          badge: '💠', minPoints: 40000,  maxPoints: 99999, color: '#8800ff' },
    { name: 'CYBER_WARLORD', label: 'Cyber Warlord',  badge: '⚡', minPoints: 100000, maxPoints: null,  color: '#ff2244' },
  ]

  for (const tier of rankTiers) {
    await db.rankTier.upsert({
      where:  { name: tier.name },
      create: tier,
      update: tier,
    })
  }
  console.log(`  ✅ Rank tiers seeded (${rankTiers.length})`)

  // ─── Achievements ─────────────────────────────────────────────────────────
  const achievements = [
    { slug: 'first-blood',       name: 'First Blood',         icon: '🩸', category: 'COMBAT',  description: 'Capture your first flag.',                        xpReward: 100 },
    { slug: 'double-tap',        name: 'Double Tap',           icon: '🎯', category: 'COMBAT',  description: 'Capture 2 flags in a single session.',            xpReward: 150 },
    { slug: 'chain-breaker',     name: 'Chain Breaker',        icon: '⛓',  category: 'COMBAT',  description: 'Complete a full attack chain.',                    xpReward: 200 },
    { slug: 'rooted',            name: 'Rooted',               icon: '🔓', category: 'COMBAT',  description: 'Complete a privilege escalation challenge.',       xpReward: 200 },
    { slug: 'data-exfil',        name: 'Data Exfiltration',    icon: '📤', category: 'COMBAT',  description: 'Complete a data exfiltration objective.',          xpReward: 150 },
    { slug: 'scripted',          name: 'Scripted',             icon: '💻', category: 'MASTERY', description: 'Complete 5 challenges.',                           xpReward: 150 },
    { slug: 'ten-flags',         name: 'Flag Collector',       icon: '🏴', category: 'MASTERY', description: 'Capture 10 flags total.',                          xpReward: 200 },
    { slug: 'web-expert',        name: 'Web Expert',           icon: '🕸', category: 'MASTERY', description: 'Complete all web category challenges.',            xpReward: 300 },
    { slug: 'all-categories',    name: 'Purple Teamer',        icon: '💜', category: 'MASTERY', description: 'Complete challenges in 3+ different categories.',  xpReward: 300 },
    { slug: 'century',           name: 'The Century',          icon: '💯', category: 'MASTERY', description: 'Reach 10,000 total points.',                       xpReward: 500 },
    { slug: 'speed-demon',       name: 'Speed Demon',          icon: '⚡', category: 'SPEED',   description: 'Complete a challenge in under 5 minutes.',         xpReward: 150 },
    { slug: 'lightning',         name: 'Lightning',            icon: '🌩', category: 'SPEED',   description: 'Complete a challenge in under 2 minutes.',         xpReward: 250 },
    { slug: 'zero-day',          name: 'Zero Day',             icon: '0️⃣', category: 'MASTERY', description: 'Complete a challenge without using any hints.',     xpReward: 175 },
    { slug: 'hintless-hard',     name: 'No Mercy',             icon: '😤', category: 'MASTERY', description: 'Complete a HARD challenge without hints.',          xpReward: 300 },
    { slug: 'seven-day',         name: 'Weekly Warrior',       icon: '🔥', category: 'STREAK',  description: 'Maintain a 7-day activity streak.',                xpReward: 200 },
    { slug: 'thirty-day',        name: 'Dedicated Operator',   icon: '🔥', category: 'STREAK',  description: 'Maintain a 30-day activity streak.',               xpReward: 400 },
    { slug: 'night-owl',         name: 'Night Owl',            icon: '🦉', category: 'STREAK',  description: 'Complete 10 challenges between midnight and 4 AM.', xpReward: 150 },
    { slug: 'welcome-operator',  name: 'Welcome, Operator',    icon: '🎖', category: 'SOCIAL',  description: 'Create your account.',                              xpReward: 50  },
    { slug: 'ranked-up',         name: 'Ranked Up',            icon: '⬆',  category: 'SOCIAL',  description: 'Reach a new rank tier.',                           xpReward: 100 },
  ]

  for (const ach of achievements) {
    await db.achievement.upsert({
      where:  { slug: ach.slug },
      create: ach as any,
      update: ach as any,
    })
  }
  console.log(`  ✅ Achievements seeded (${achievements.length})`)

  // ─── Challenges ───────────────────────────────────────────────────────────

  // ── Challenge 1: SQL Injection Fundamentals ──
  const challenge1 = await db.challenge.upsert({
    where:  { slug: 'sql-injection-101' },
    create: {
      slug:        'sql-injection-101',
      name:        'SQL Injection Fundamentals',
      tagline:     'The database has secrets. Extract them.',
      description: 'A financial application is running on the target server with a classic SQL injection vulnerability in its login form. Your mission: bypass authentication, enumerate the database, and extract the administrator credentials.',
      story:       `MISSION BRIEFING

CLASSIFICATION: SECRET
TARGET: FinanceCorp Internal Portal
VECTOR: Web Application
THREAT LEVEL: ⚡ MODERATE

Intelligence reports indicate that FinanceCorp's internal portal was deployed with default development credentials and an unparameterized login query. A former developer left a backdoor that was never patched.

Your objective is to penetrate the authentication system, enumerate the database, and exfiltrate the administrator account. This is a time-sensitive operation.

Good luck, operator.`,
      category:    'WEB',
      difficulty:  'EASY',
      points:      300,
      xpReward:    150,
      timeLimitMin: 30,
      dockerImage: 'vulnerables/web-dvwa:latest',
      internalPort: 80,
      status:      'PUBLISHED',
      skillTags:   ['SQL Injection', 'Authentication Bypass', 'Database Enumeration', 'Web Recon'],
      version:     '1.0.0',
    },
    update: { status: 'PUBLISHED' },
  })

  await db.objective.deleteMany({ where: { challengeId: challenge1.id } })
  await db.objective.createMany({
    data: [
      {
        challengeId: challenge1.id,
        order:       1,
        title:       'Gain Target Access',
        description: 'Navigate to the target URL and confirm the login form is accessible. Submit the flag to record your initial recon.',
        type:        'FLAG',
        points:      50,
        flagValue:   hashFlag('CBG{DVWA_TARGET_ONLINE_RECON}'),
      },
      {
        challengeId: challenge1.id,
        order:       2,
        title:       'Bypass Authentication',
        description: 'Use a SQL injection payload to bypass the login form and gain access as the admin user without knowing their password.',
        type:        'FLAG',
        points:      100,
        flagValue:   hashFlag('CBG{AUTH_BYPASS_SQL_UNION}'),
      },
      {
        challengeId: challenge1.id,
        order:       3,
        title:       'Extract Password Hash',
        description: 'Use blind or union-based SQL injection to dump the users table. Find the admin password hash.',
        type:        'FLAG',
        points:      100,
        // DVWA admin password is "password" → MD5: 5f4dcc3b5aa765d61d8327deb882cf99
        flagValue:   hashFlag('CBG{5f4dcc3b5aa765d61d8327deb882cf99}'),
      },
      {
        challengeId: challenge1.id,
        order:       4,
        title:       'Crack & Login as Admin',
        description: 'Crack the hash (it is a common hash) and use it to log in as the admin. What does the admin dashboard say?',
        type:        'FLAG',
        points:      50,
        flagValue:   hashFlag('CBG{ADMIN_DASHBOARD_COMPROMISED}'),
      },
    ],
  })

  await db.hint.deleteMany({ where: { challengeId: challenge1.id } })
  await db.hint.createMany({
    data: [
      {
        challengeId: challenge1.id,
        order:       1,
        text:        "The application may be trusting user-supplied input in a login query. Think about what happens if you close a string early with a single quote (').",
        creditCost:  25,
      },
      {
        challengeId: challenge1.id,
        order:       2,
        text:        "A classic SQLi bypass payload: `' OR '1'='1' --` in the username field. The double-dash (--) comments out the rest of the query.",
        creditCost:  50,
      },
      {
        challengeId: challenge1.id,
        order:       3,
        text:        "To dump the users table, try a UNION-based injection. The query likely selects 2 columns. Try: `' UNION SELECT user, password FROM users --`",
        creditCost:  75,
      },
      {
        challengeId: challenge1.id,
        order:       4,
        text:        "The hash format is MD5. The password is one of the most common passwords in history. Try cracking it with CrackStation or Hashcat.",
        creditCost:  25,
      },
    ],
  })
  console.log(`  ✅ Challenge 1: SQL Injection Fundamentals`)

  // ── Challenge 2: Broken Authentication ──
  const challenge2 = await db.challenge.upsert({
    where:  { slug: 'broken-authentication' },
    create: {
      slug:        'broken-authentication',
      name:        'Broken Authentication',
      tagline:     'Trust is a vulnerability. Exploit it.',
      description: 'A modern e-commerce platform is using weak session management and predictable password reset tokens. Your mission: enumerate users, hijack a session, and access the administrator panel.',
      story:       `MISSION BRIEFING

CLASSIFICATION: CONFIDENTIAL  
TARGET: ShopSecure E-Commerce Platform
VECTOR: Authentication & Session Management
THREAT LEVEL: ⚡⚡ ELEVATED

ShopSecure deployed their platform with several OWASP authentication anti-patterns still in place from their MVP build. The dev team "forgot" to fix them before launch.

Intelligence indicates:
- User enumeration is possible via the login response
- Password reset tokens are predictable  
- Admin account uses a common password

Infiltrate the platform. Access the admin panel. Complete all objectives.`,
      category:    'WEB',
      difficulty:  'EASY',
      points:      350,
      xpReward:    175,
      timeLimitMin: 45,
      dockerImage: 'bkimminich/juice-shop:latest',
      internalPort: 3000,
      status:      'PUBLISHED',
      skillTags:   ['Broken Authentication', 'User Enumeration', 'Session Hijacking', 'OWASP Top 10'],
      version:     '1.0.0',
    },
    update: { status: 'PUBLISHED' },
  })

  await db.objective.deleteMany({ where: { challengeId: challenge2.id } })
  await db.objective.createMany({
    data: [
      {
        challengeId: challenge2.id,
        order:       1,
        title:       'Enumerate the Target',
        description: 'Access the application and map the login flow. Confirm the application is running and submit the initial recon flag.',
        type:        'FLAG',
        points:      50,
        flagValue:   hashFlag('CBG{JUICE_SHOP_TARGET_ONLINE}'),
      },
      {
        challengeId: challenge2.id,
        order:       2,
        title:       'Find Admin Account',
        description: 'Enumerate valid user accounts. The admin account is registered with the application. Find the admin email address.',
        type:        'FLAG',
        points:      100,
        // Juice Shop admin email
        flagValue:   hashFlag('CBG{admin@juice-sh.op}'),
      },
      {
        challengeId: challenge2.id,
        order:       3,
        title:       'Login as Administrator',
        description: 'Use what you know about the admin email and exploit the authentication mechanism to log in as the administrator.',
        type:        'FLAG',
        points:      150,
        flagValue:   hashFlag('CBG{JUICE_SHOP_ADMIN_PWNED}'),
      },
      {
        challengeId: challenge2.id,
        order:       4,
        title:       'Exfiltrate Customer Data',
        description: 'Access the admin area and find the customer list. How many customers does ShopSecure have?',
        type:        'FLAG',
        points:      50,
        flagValue:   hashFlag('CBG{CUSTOMER_DATA_EXTRACTED}'),
      },
    ],
  })

  await db.hint.deleteMany({ where: { challengeId: challenge2.id } })
  await db.hint.createMany({
    data: [
      {
        challengeId: challenge2.id,
        order:       1,
        text:        'OWASP Juice Shop is well-documented. The admin email follows the pattern: admin@{app-domain}. What is this app called?',
        creditCost:  25,
      },
      {
        challengeId: challenge2.id,
        order:       2,
        text:        "The login endpoint may be vulnerable to SQL injection. Try entering `' OR 1=1--` in the email field with any password.",
        creditCost:  50,
      },
      {
        challengeId: challenge2.id,
        order:       3,
        text:        "Admin credentials: admin@juice-sh.op with password `admin123`. Sometimes it's that simple — default credentials are a real vulnerability.",
        creditCost:  100,
      },
    ],
  })
  console.log(`  ✅ Challenge 2: Broken Authentication`)

  // ── Challenge 3: IDOR — Insecure Direct Object References ──
  const challenge3 = await db.challenge.upsert({
    where:  { slug: 'idor-access-control' },
    create: {
      slug:        'idor-access-control',
      name:        'IDOR: Access Control Failure',
      tagline:     'Can you access what you\'re not supposed to?',
      description: 'A web application trusts user-supplied IDs without verifying ownership. Your mission: identify the IDOR vulnerability, access another user\'s data, and escalate to the admin profile.',
      story:       `MISSION BRIEFING

CLASSIFICATION: SECRET
TARGET: MedRecord Patient Portal  
VECTOR: Access Control / IDOR
THREAT LEVEL: ⚡⚡ ELEVATED

The MedRecord patient portal exposes patient IDs directly in API endpoints. The developers assumed no one would guess another patient's ID. They were wrong.

Your mission: exploit the Insecure Direct Object Reference vulnerability to access patient records you should not be authorized to view, then find the administrator profile.

This is an access control failure — one of the most common and dangerous web vulnerabilities.`,
      category:    'WEB',
      difficulty:  'MEDIUM',
      points:      400,
      xpReward:    200,
      timeLimitMin: 45,
      dockerImage: 'vulnerables/web-dvwa:latest',
      internalPort: 80,
      status:      'PUBLISHED',
      skillTags:   ['IDOR', 'Access Control', 'API Abuse', 'Parameter Tampering', 'OWASP Top 10'],
      version:     '1.0.0',
    },
    update: { status: 'PUBLISHED' },
  })

  await db.objective.deleteMany({ where: { challengeId: challenge3.id } })
  await db.objective.createMany({
    data: [
      {
        challengeId: challenge3.id,
        order:       1,
        title:       'Map the Attack Surface',
        description: 'Log in with your test account and identify endpoints that accept user-controlled IDs. Submit the flag to confirm your recon.',
        type:        'FLAG',
        points:      75,
        flagValue:   hashFlag('CBG{IDOR_RECON_ATTACK_SURFACE_MAPPED}'),
      },
      {
        challengeId: challenge3.id,
        order:       2,
        title:       'Exploit IDOR — Access User #1',
        description: 'Modify a user ID parameter in an API request to access the data of another registered user (ID: 1). What is their username?',
        type:        'FLAG',
        points:      125,
        flagValue:   hashFlag('CBG{IDOR_USER_GORDONB}'),
      },
      {
        challengeId: challenge3.id,
        order:       3,
        title:       'Escalate to Admin Profile',
        description: 'The admin account has a special ID. Find it and access the admin profile via the IDOR vulnerability.',
        type:        'FLAG',
        points:      150,
        flagValue:   hashFlag('CBG{IDOR_ADMIN_PROFILE_ACCESSED}'),
      },
      {
        challengeId: challenge3.id,
        order:       4,
        title:       'Demonstrate Horizontal Privilege Escalation',
        description: 'Use the IDOR to access a user file or sensitive attribute that confirms full horizontal privilege escalation.',
        type:        'FLAG',
        points:      50,
        flagValue:   hashFlag('CBG{HORIZONTAL_PRIV_ESC_COMPLETE}'),
      },
    ],
  })

  await db.hint.deleteMany({ where: { challengeId: challenge3.id } })
  await db.hint.createMany({
    data: [
      {
        challengeId: challenge3.id,
        order:       1,
        text:        'IDOR vulnerabilities are found in endpoints that accept an object identifier (like ?id=5 or /user/5) and return data without checking if you own it.',
        creditCost:  25,
      },
      {
        challengeId: challenge3.id,
        order:       2,
        text:        "Look at the URL when viewing your own profile. Try changing the numeric ID to 1, 2, 3... Does the server return other users' data?",
        creditCost:  50,
      },
      {
        challengeId: challenge3.id,
        order:       3,
        text:        'DVWA has users in the users table with IDs 1-5. User 1 is gordonb. The admin account may be at a different ID or accessible via the admin panel with default credentials.',
        creditCost:  75,
      },
    ],
  })
  console.log(`  ✅ Challenge 3: IDOR Access Control Failure`)

  // ── Challenge 4: JWT Misconfiguration ──
  const challenge4 = await db.challenge.upsert({
    where:  { slug: 'jwt-misconfiguration' },
    create: {
      slug:        'jwt-misconfiguration',
      name:        'JWT: Weak Token Signing',
      tagline:     'The token lies. Make it tell the truth.',
      description: 'The application uses JWTs for authentication but has a critical misconfiguration that allows token forgery. Forge an admin token and access the privileged API.',
      story:       `MISSION BRIEFING

CLASSIFICATION: TOP SECRET
TARGET: TokenAPI Financial Gateway
VECTOR: JWT Misconfiguration / Algorithm Confusion
THREAT LEVEL: ⚡⚡⚡ CRITICAL

TokenAPI's development team deployed their financial gateway with a weak JWT implementation. The token signing mechanism has a well-known vulnerability that allows an attacker to forge valid tokens.

Known vulnerabilities:
- Weak secret key (brute-forceable)
- Algorithm confusion attack possible
- No token expiry enforcement

Forge an administrator JWT and access the privileged financial data endpoint.`,
      category:    'API',
      difficulty:  'MEDIUM',
      points:      500,
      xpReward:    250,
      timeLimitMin: 60,
      dockerImage: 'bkimminich/juice-shop:latest',
      internalPort: 3000,
      status:      'PUBLISHED',
      skillTags:   ['JWT', 'Token Forgery', 'Algorithm Confusion', 'API Security', 'Authentication'],
      version:     '1.0.0',
    },
    update: { status: 'PUBLISHED' },
  })

  await db.objective.deleteMany({ where: { challengeId: challenge4.id } })
  await db.objective.createMany({
    data: [
      {
        challengeId: challenge4.id,
        order:       1,
        title:       'Intercept a Valid Token',
        description: 'Log in to the application and capture your JWT. Decode it to understand its structure.',
        type:        'FLAG',
        points:      100,
        flagValue:   hashFlag('CBG{JWT_DECODED_HEADER_HS256}'),
      },
      {
        challengeId: challenge4.id,
        order:       2,
        title:       'Crack the Signing Secret',
        description: 'The JWT is signed with HS256. Attempt to brute-force the signing secret using a wordlist.',
        type:        'FLAG',
        points:      150,
        flagValue:   hashFlag('CBG{JWT_SECRET_CRACKED_s3cr3t}'),
      },
      {
        challengeId: challenge4.id,
        order:       3,
        title:       'Forge an Admin Token',
        description: 'Use the cracked secret to forge a new token with admin: true in the payload. Access the admin API endpoint.',
        type:        'FLAG',
        points:      200,
        flagValue:   hashFlag('CBG{JWT_FORGED_ADMIN_ACCESS_GRANTED}'),
      },
      {
        challengeId: challenge4.id,
        order:       4,
        title:       'Exfiltrate Privileged Data',
        description: 'With your forged admin token, access the privileged financial data endpoint and retrieve the secret.',
        type:        'FLAG',
        points:      50,
        flagValue:   hashFlag('CBG{PRIVILEGED_DATA_EXFILTRATED}'),
      },
    ],
  })

  await db.hint.deleteMany({ where: { challengeId: challenge4.id } })
  await db.hint.createMany({
    data: [
      {
        challengeId: challenge4.id,
        order:       1,
        text:        'Use jwt.io to decode your token without verification. Look at the header and payload. The algorithm field is important.',
        creditCost:  25,
      },
      {
        challengeId: challenge4.id,
        order:       2,
        text:        "Use hashcat or jwt-cracker to brute-force the HS256 secret. Try common secrets like 'secret', 'password', 's3cr3t'. The secret is short.",
        creditCost:  75,
      },
      {
        challengeId: challenge4.id,
        order:       3,
        text:        "Once you have the secret, use jwt.io or a Python script with PyJWT to forge a new token. Change the 'email' field to the admin email and set 'isAdmin' or 'role' to admin.",
        creditCost:  100,
      },
    ],
  })
  console.log(`  ✅ Challenge 4: JWT Misconfiguration`)

  console.log('\n✨ Seed complete! CyberBattleground is ready.\n')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => db.$disconnect())
