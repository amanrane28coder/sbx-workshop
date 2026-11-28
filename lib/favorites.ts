import type Redis from "ioredis";

export const favoritesKey = "now-showing:favorites";

export async function getFavorites(redis: Redis): Promise<Set<number>> {
  const ids = await redis.smembers(favoritesKey);
  return new Set(ids.map(Number));
}

export async function isFavorite(
  redis: Redis,
  movieId: number,
): Promise<boolean> {
  return (await redis.sismember(favoritesKey, String(movieId))) === 1;
}

export async function toggleFavorite(
  redis: Redis,
  movieId: number,
): Promise<boolean> {
  const removed = await redis.srem(favoritesKey, String(movieId));
  if (removed === 1) return false;
  await redis.sadd(favoritesKey, String(movieId));
  return true;
}
