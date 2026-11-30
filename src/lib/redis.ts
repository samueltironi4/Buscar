import Redis from 'ioredis';

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

function getRedisClient(): Redis {
  if (!globalForRedis.redis) {
    const url = process.env.REDIS_URL || 'redis://localhost:6379';
    globalForRedis.redis = new Redis(url, {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });
    globalForRedis.redis.on('error', (err) => {
      console.warn('Redis connection error (cache disabled):', err.message);
    });
  }
  return globalForRedis.redis;
}

export const redis = getRedisClient();

export async function getCached<T>(key: string, ttlSeconds: number, fetcher: () => Promise<T>): Promise<T> {
  try {
    const cached = await redis.get(key);
    if (cached) {
      return JSON.parse(cached) as T;
    }
  } catch {
    // Redis unavailable, proceed without cache
  }

  const data = await fetcher();

  try {
    await redis.setex(key, ttlSeconds, JSON.stringify(data));
  } catch {
    // Redis unavailable, skip caching
  }

  return data;
}
