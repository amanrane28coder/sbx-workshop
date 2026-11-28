import Redis from "ioredis";

const globalRedis = globalThis as unknown as { nowShowingRedis?: Redis };

export function getRedis(): Redis {
  if (!globalRedis.nowShowingRedis) {
    globalRedis.nowShowingRedis = new Redis(
      process.env.REDIS_URL ?? "redis://127.0.0.1:6379",
      { lazyConnect: true, maxRetriesPerRequest: 1 },
    );
  }
  return globalRedis.nowShowingRedis;
}
