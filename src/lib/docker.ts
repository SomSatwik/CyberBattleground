import Docker from 'dockerode'
import { db } from './db'

/**
 * Docker network and container manager for CyberBattleground.
 *
 * Security model:
 * - Every match gets its own isolated Docker bridge network: `cbg-{matchId}`
 * - All containers for that match are attached ONLY to that network
 * - Players can only reach containers in their own match network
 * - Networks (and all attached containers) are destroyed when the match ends
 *
 * Requirements:
 * - Docker daemon must be running on the host
 * - The Next.js / Node process must have permission to talk to the Docker socket
 *   (either run as root, or add the process user to the `docker` group)
 * - DOCKER_SOCKET env var (default: /var/run/docker.sock on Linux,
 *   npipe:////./pipe/docker_engine on Windows)
 */

export const docker = new Docker(
  process.env.DOCKER_SOCKET
    ? { socketPath: process.env.DOCKER_SOCKET }
    : undefined  // auto-detect from env (DOCKER_HOST etc.)
)

// ─── Supported environment images ─────────────────────────────────────────────
export const ENVIRONMENT_IMAGES = {
  DVWA:       'vulnerables/web-dvwa:latest',
  JUICE_SHOP: 'bkimminich/juice-shop:latest',
  WEBGOAT:    'webgoat/webgoat:latest',
} as const

export type EnvironmentType = keyof typeof ENVIRONMENT_IMAGES

// ─── Network helpers ───────────────────────────────────────────────────────────

/** Create an isolated bridge network for a match. Idempotent. */
export async function createMatchNetwork(matchId: string): Promise<string> {
  const name = `cbg-${matchId}`
  try {
    const existing = await docker.listNetworks({ filters: JSON.stringify({ name: [name] }) })
    if (existing.length > 0) return existing[0].Id
  } catch { /* ignore */ }

  const network = await docker.createNetwork({
    Name:           name,
    Driver:         'bridge',
    Internal:       false,   // containers can reach the internet (for apt etc.) but NOT each other's host networks
    EnableIPv6:     false,
    CheckDuplicate: true,
    Labels:         { 'cbg.matchId': matchId, 'cbg.managed': 'true' },
    Options:        {
      'com.docker.network.bridge.enable_icc': 'false', // disable inter-container comms WITHIN the network
    },
  })
  return network.id
}

/** Destroy the match network and all containers attached to it. */
export async function destroyMatchNetwork(matchId: string): Promise<void> {
  const name = `cbg-${matchId}`
  const networks = await docker.listNetworks({ filters: JSON.stringify({ name: [name] }) })

  for (const n of networks) {
    const network = docker.getNetwork(n.Id)
    const info    = await network.inspect()

    // Stop and remove all containers in this network
    for (const containerId of Object.keys(info.Containers ?? {})) {
      try {
        const c = docker.getContainer(containerId)
        await c.stop({ t: 5 }).catch(() => {})
        await c.remove().catch(() => {})
      } catch { /* already removed */ }
    }

    await network.remove()
  }
}

// ─── Container spawning ────────────────────────────────────────────────────────

/**
 * Spawn a vulnerable environment container for a match.
 * Returns { containerId, port } so the game dashboard can give players a URL.
 */
export async function spawnEnvironment(
  matchId: string,
  type:    EnvironmentType,
): Promise<{ containerId: string; port: number }> {
  const image    = ENVIRONMENT_IMAGES[type]
  const nameNet  = `cbg-${matchId}`

  // Pick a random host port in the range 20000–29999
  const hostPort = 20000 + Math.floor(Math.random() * 10000)

  const container = await docker.createContainer({
    Image:        image,
    name:         `cbg-env-${matchId}-${type.toLowerCase()}-${Date.now()}`,
    ExposedPorts: { '80/tcp': {}, '8080/tcp': {} },
    HostConfig: {
      NetworkMode: nameNet,
      PortBindings: {
        '80/tcp':   [{ HostPort: String(hostPort) }],
        '8080/tcp': [{ HostPort: String(hostPort) }],
      },
      // Resource limits — prevent runaway containers
      Memory:     512 * 1024 * 1024,  // 512 MB
      CpuQuota:   50000,               // 50% of one core
      PidsLimit:  200,
      RestartPolicy: { Name: 'no' },
    },
    Labels: { 'cbg.matchId': matchId, 'cbg.type': type, 'cbg.managed': 'true' },
  })

  await container.start()

  // Record in DB
  await db.environment.create({
    data: {
      matchId,
      containerId: container.id,
      status:      'RUNNING',
      port:        hostPort,
      imageUrl:    image,
      resetCount:  0,
    },
  })

  return { containerId: container.id, port: hostPort }
}

/**
 * Reset a running environment container (stops, removes, respawns same image).
 * Flags remain so players must recapture them.
 */
export async function resetEnvironment(containerId: string, matchId: string, type: EnvironmentType): Promise<{ port: number }> {
  try {
    const old = docker.getContainer(containerId)
    await old.stop({ t: 5 }).catch(() => {})
    await old.remove().catch(() => {})
  } catch { /* already removed */ }

  await db.environment.updateMany({
    where:  { containerId },
    data:   { status: 'RESETTING', resetCount: { increment: 1 } },
  })

  const { port } = await spawnEnvironment(matchId, type)

  await db.environment.updateMany({
    where: { matchId, status: 'RESETTING' },
    data:  { status: 'RUNNING', port },
  })

  return { port }
}

// ─── Health check ──────────────────────────────────────────────────────────────

/** Check if a container is still running. */
export async function isContainerRunning(containerId: string): Promise<boolean> {
  try {
    const c    = docker.getContainer(containerId)
    const info = await c.inspect()
    return info.State.Running
  } catch {
    return false
  }
}

/** List all managed containers (for admin health panel). */
export async function listManagedContainers() {
  const containers = await docker.listContainers({
    all:     true,
    filters: JSON.stringify({ label: ['cbg.managed=true'] }),
  })
  return containers.map(c => ({
    id:      c.Id.slice(0, 12),
    matchId: c.Labels['cbg.matchId'],
    type:    c.Labels['cbg.type'],
    status:  c.State,
    ports:   c.Ports,
    created: c.Created,
  }))
}
