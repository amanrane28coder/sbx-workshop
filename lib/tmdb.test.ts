import { afterEach, describe, expect, it, vi } from "vitest";
import { getTrendingMovies } from "./tmdb";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("getTrendingMovies", () => {
  it("uses mock movies only for the explicit dummy preview key", async () => {
    vi.stubEnv("TMDB_API_KEY", "dummy-preview-key");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const movies = await getTrendingMovies();

    expect(movies).toHaveLength(6);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends a sandbox secret placeholder through the proxy", async () => {
    vi.stubEnv("TMDB_API_KEY", "sbx-cs-example-placeholder");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ results: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await getTrendingMovies();

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.themoviedb.org/3/trending/movie/week",
      expect.objectContaining({
        headers: { Authorization: "Bearer sbx-cs-example-placeholder" },
      }),
    );
  });
});
