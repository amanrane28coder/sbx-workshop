import Redis from "ioredis";
import { RedisContainer, type StartedRedisContainer } from "@testcontainers/redis";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  favoritesKey,
  getFavorites,
  toggleFavorite,
} from "./favorites";

let redis: Redis;
let container: StartedRedisContainer;

beforeAll(async () => {
  container = await new RedisContainer("redis:7-alpine").start();
  redis = new Redis(container.getConnectionUrl());
});

afterAll(async () => {
  redis?.disconnect();
  await container?.stop();
});

describe("favorites", () => {
  it("starts empty", async () => {
    expect(await getFavorites(redis)).toEqual(new Set());
  });

  it("toggles a movie on and off", async () => {
    expect(await toggleFavorite(redis, 101)).toBe(true);
    expect(await toggleFavorite(redis, 101)).toBe(false);
  });

  it("keeps several favorites", async () => {
    await redis.del(favoritesKey);
    await toggleFavorite(redis, 101);
    await toggleFavorite(redis, 202);
    await toggleFavorite(redis, 303);
    expect(await getFavorites(redis)).toEqual(new Set([101, 202, 303]));
  });
});
