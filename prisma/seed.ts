/**
 * Prisma Seed — CyberBattleground
 * Run: npx prisma db seed  (or npm run seed)
 *
 * Seeds:
 * - RankTiers (6 tiers)
 * - Achievements (19 achievements)
 * - Challenges / Rooms (8 multi-task TryHackMe-style rooms)
 * - Learning Paths (2 ordered paths)
 */

import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'
import { ROOM_SEEDS, LEARNING_PATH_SEEDS, ChallengeRoomSeed } from './seed-data'

const db = new PrismaClient()

function hashFlag(value: string) {
  return crypto.createHash('sha256').update(value.trim()).digest('hex')
}

function hashTaskAnswer(answer: string, caseSensitive = false) {
  const normalized = caseSensitive ? answer.trim() : answer.trim().toLowerCase()
  return crypto.createHash('sha256').update(normalized).digest('hex')
}

async function seedRoom(room: ChallengeRoomSeed): Promise<string> {
  const challenge = await db.challenge.upsert({
    where: { slug: room.slug },
    create: {
      slug: room.slug,
      name: room.name,
      tagline: room.tagline,
      description: room.description,
      story: room.story,
      category: room.category,
      difficulty: room.difficulty,
      points: room.points,
      xpReward: room.xpReward,
      timeLimitMin: room.timeLimitMin,
      dockerImage: room.dockerImage,
      internalPort: room.internalPort,
      status: 'PUBLISHED',
      skillTags: room.skillTags,
      version: '2.0.0',
    },
    update: {
      name: room.name,
      tagline: room.tagline,
      description: room.description,
      story: room.story,
      category: room.category,
      difficulty: room.difficulty,
      points: room.points,
      xpReward: room.xpReward,
      timeLimitMin: room.timeLimitMin,
      dockerImage: room.dockerImage,
      internalPort: room.internalPort,
      status: 'PUBLISHED',
      skillTags: room.skillTags,
      version: '2.0.0',
    },
  })

  // Refresh legacy objectives + hints (preserving completions? Only refresh if count changed or clean re-seed)
  // Using upsert-by-(challengeId, order) preserves foreign keys on existing user completions!
  for (const obj of room.objectives) {
    await db.objective.upsert({
      where: { challengeId_order: { challengeId: challenge.id, order: obj.order } },
      create: {
        challengeId: challenge.id,
        order: obj.order,
        title: obj.title,
        description: obj.description,
        type: 'FLAG',
        points: obj.points,
        flagValue: hashFlag(obj.flagValue),
      },
      update: {
        title: obj.title,
        description: obj.description,
        points: obj.points,
        flagValue: hashFlag(obj.flagValue),
      },
    })
  }

  for (const h of room.hints) {
    await db.hint.upsert({
      where: { challengeId_order: { challengeId: challenge.id, order: h.order } },
      create: {
        challengeId: challenge.id,
        order: h.order,
        text: h.text,
        creditCost: h.creditCost,
      },
      update: {
        text: h.text,
        creditCost: h.creditCost,
      },
    })
  }

  // Upsert TryHackMe-style RoomTasks & TaskQuestions safely (preserving existing completions!)
  for (const t of room.tasks) {
    const task = await db.roomTask.upsert({
      where: { challengeId_order: { challengeId: challenge.id, order: t.order } },
      create: {
        challengeId: challenge.id,
        order: t.order,
        title: t.title,
        theoryMarkdown: t.theoryMarkdown,
        hint: t.hint ?? null,
        hintCreditCost: t.hintCreditCost ?? 0,
      },
      update: {
        title: t.title,
        theoryMarkdown: t.theoryMarkdown,
        hint: t.hint ?? null,
        hintCreditCost: t.hintCreditCost ?? 0,
      },
    })

    for (const q of t.questions) {
      const answerHash = q.isReadOnly
        ? null
        : q.answer
        ? hashTaskAnswer(q.answer, q.caseSensitive ?? false)
        : null

      await db.taskQuestion.upsert({
        where: { taskId_order: { taskId: task.id, order: q.order } },
        create: {
          taskId: task.id,
          order: q.order,
          prompt: q.prompt,
          placeholder: q.placeholder ?? null,
          answerFormatHint: q.answerFormatHint ?? null,
          answerHash,
          caseSensitive: q.caseSensitive ?? false,
          isReadOnly: q.isReadOnly ?? false,
          points: q.points,
          xpReward: q.xpReward,
        },
        update: {
          prompt: q.prompt,
          placeholder: q.placeholder ?? null,
          answerFormatHint: q.answerFormatHint ?? null,
          answerHash,
          caseSensitive: q.caseSensitive ?? false,
          isReadOnly: q.isReadOnly ?? false,
          points: q.points,
          xpReward: q.xpReward,
        },
      })
    }
  }

  return challenge.id
}

async function main() {
  console.log('🌱 Seeding CyberBattleground...\n')

  // ─── Rank Tiers ───────────────────────────────────────────────────────────
  const rankTiers = [
    { name: 'ROOKIE',        label: 'Rookie',        badge: '🔰', minPoints: 0,      maxPoints: 999,   color: '#6a9ab0' },
    { name: 'SCOUT',         label: 'Scout',         badge: '🎯', minPoints: 1000,   maxPoints: 4999,  color: '#00ff88' },
    { name: 'OPERATOR',      label: 'Operator',      badge: '⚙️', minPoints: 5000,   maxPoints: 14999, color: '#00d4ff' },
    { name: 'SPECIALIST',    label: 'Specialist',    badge: '🔷', minPoints: 15000,  maxPoints: 39999, color: '#0066ff' },
    { name: 'ELITE',         label: 'Elite',         badge: '💠', minPoints: 40000,  maxPoints: 99999, color: '#8800ff' },
    { name: 'CYBER_WARLORD', label: 'Cyber Warlord', badge: '⚡', minPoints: 100000, maxPoints: null,  color: '#ff2244' },
  ]

  for (const tier of rankTiers) {
    await db.rankTier.upsert({
      where: { name: tier.name },
      create: tier,
      update: tier,
    })
  }
  console.log(`  ✅ Rank tiers seeded (${rankTiers.length})`)

  // ─── Achievements ─────────────────────────────────────────────────────────
  const achievements = [
    { slug: 'first-blood',      name: 'First Blood',        icon: '🩸', category: 'COMBAT',  description: 'Capture your first flag.',                         xpReward: 100 },
    { slug: 'double-tap',       name: 'Double Tap',         icon: '🎯', category: 'COMBAT',  description: 'Capture 2 flags in a single session.',             xpReward: 150 },
    { slug: 'chain-breaker',    name: 'Chain Breaker',      icon: '⛓',  category: 'COMBAT',  description: 'Complete a full attack chain.',                    xpReward: 200 },
    { slug: 'rooted',           name: 'Rooted',             icon: '🔓', category: 'COMBAT',  description: 'Complete a privilege escalation challenge.',       xpReward: 200 },
    { slug: 'data-exfil',       name: 'Data Exfiltration',  icon: '📤', category: 'COMBAT',  description: 'Complete a data exfiltration objective.',          xpReward: 150 },
    { slug: 'scripted',         name: 'Scripted',           icon: '💻', category: 'MASTERY', description: 'Complete 5 challenges.',                           xpReward: 150 },
    { slug: 'ten-flags',        name: 'Flag Collector',     icon: '🏴', category: 'MASTERY', description: 'Capture 10 flags total.',                          xpReward: 200 },
    { slug: 'web-expert',       name: 'Web Expert',         icon: '🕸', category: 'MASTERY', description: 'Complete all web category challenges.',            xpReward: 300 },
    { slug: 'all-categories',   name: 'Purple Teamer',      icon: '💜', category: 'MASTERY', description: 'Complete challenges in 3+ different categories.',  xpReward: 300 },
    { slug: 'century',          name: 'The Century',        icon: '💯', category: 'MASTERY', description: 'Reach 10,000 total points.',                       xpReward: 500 },
    { slug: 'speed-demon',      name: 'Speed Demon',        icon: '⚡', category: 'SPEED',   description: 'Complete a challenge in under 5 minutes.',         xpReward: 150 },
    { slug: 'lightning',        name: 'Lightning',          icon: '🌩', category: 'SPEED',   description: 'Complete a challenge in under 2 minutes.',         xpReward: 250 },
    { slug: 'zero-day',         name: 'Zero Day',           icon: '0️⃣', category: 'MASTERY', description: 'Complete a challenge without using any hints.',    xpReward: 175 },
    { slug: 'hintless-hard',    name: 'No Mercy',           icon: '😤', category: 'MASTERY', description: 'Complete a HARD challenge without hints.',         xpReward: 300 },
    { slug: 'seven-day',        name: 'Weekly Warrior',     icon: '🔥', category: 'STREAK',  description: 'Maintain a 7-day activity streak.',                xpReward: 200 },
    { slug: 'thirty-day',       name: 'Dedicated Operator', icon: '🔥', category: 'STREAK',  description: 'Maintain a 30-day activity streak.',               xpReward: 400 },
    { slug: 'night-owl',        name: 'Night Owl',          icon: '🦉', category: 'STREAK',  description: 'Complete 10 challenges between midnight and 4 AM.', xpReward: 150 },
    { slug: 'welcome-operator', name: 'Welcome, Operator',  icon: '🎖', category: 'SOCIAL',  description: 'Create your account.',                             xpReward: 50 },
    { slug: 'ranked-up',        name: 'Ranked Up',          icon: '⬆',  category: 'SOCIAL',  description: 'Reach a new rank tier.',                           xpReward: 100 },
  ]

  for (const ach of achievements) {
    await db.achievement.upsert({
      where: { slug: ach.slug },
      create: ach as any,
      update: ach as any,
    })
  }
  console.log(`  ✅ Achievements seeded (${achievements.length})`)

  // ─── Rooms / Challenges (Multi-Task) ──────────────────────────────────────
  const slugToId: Record<string, string> = {}
  for (const room of ROOM_SEEDS) {
    const id = await seedRoom(room)
    slugToId[room.slug] = id
    console.log(`  ✅ Room seeded: ${room.name} (${room.tasks.length} tasks)`)
  }

  // ─── Learning Paths ───────────────────────────────────────────────────────
  for (const p of LEARNING_PATH_SEEDS) {
    const path = await db.learningPath.upsert({
      where: { slug: p.slug },
      create: {
        slug: p.slug,
        title: p.title,
        tagline: p.tagline,
        description: p.description,
        difficulty: p.difficulty,
        category: p.category,
        estimatedHours: p.estimatedHours,
        badgeIcon: p.badgeIcon,
        accentColor: p.accentColor,
        status: 'PUBLISHED',
      },
      update: {
        title: p.title,
        tagline: p.tagline,
        description: p.description,
        difficulty: p.difficulty,
        category: p.category,
        estimatedHours: p.estimatedHours,
        badgeIcon: p.badgeIcon,
        accentColor: p.accentColor,
        status: 'PUBLISHED',
      },
    })

    await db.learningPathRoom.deleteMany({ where: { pathId: path.id } })
    await db.learningPathRoom.createMany({
      data: p.rooms.map(r => ({
        pathId: path.id,
        challengeId: slugToId[r.challengeSlug],
        order: r.order,
        note: r.note,
      })),
    })

    console.log(`  ✅ Learning Path seeded: ${p.title} (${p.rooms.length} rooms)`)
  }

  console.log('\n✨ Seed complete! CyberBattleground rooms & learning paths are ready.\n')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => db.$disconnect())
