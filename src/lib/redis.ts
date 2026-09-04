import Redis from 'ioredis'

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined
}

export const redis =
  globalForRedis.redis ??
  new Redis(process.env.REDIS_URL || 'redis://localhost:6380', {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  })

// Prevent unhandled error events when Redis is starting or offline in local development
redis.on('error', (err) => {
  if (process.env.NODE_ENV === 'development') {
    // Suppress noisy reconnection logs in dev
    return
  }
  console.warn('[Redis] Connection issue:', err.message)
})

if (process.env.NODE_ENV !== 'production') globalForRedis.redis = redis

export default redis
