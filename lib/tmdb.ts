export type Movie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  vote_average: number;
  release_date: string;
};

export type MovieResponse = {
  results: Movie[];
};

export async function getTrendingMovies(): Promise<Movie[]> {
  const token = process.env.TMDB_API_KEY;
  if (!token) {
    throw new Error(
      "TMDB_API_KEY is missing. Set the custom secret before creating the sandbox.",
    );
  }

  if (token.startsWith("dummy-") || token.startsWith("sbx-cs-")) {
    return [
      {
        id: 101,
        title: "The Last Horizon",
        overview: "A crew crosses the edge of known space to save a fading colony.",
        poster_path: null,
        vote_average: 8.4,
        release_date: "2026-05-14",
      },
      {
        id: 102,
        title: "Neon Run",
        overview: "A courier discovers one night that can change an entire city.",
        poster_path: null,
        vote_average: 7.7,
        release_date: "2026-03-21",
      },
      {
        id: 103,
        title: "Saltwater",
        overview: "A family reunion becomes a race against a relentless storm.",
        poster_path: null,
        vote_average: 6.8,
        release_date: "2026-08-09",
      },
      {
        id: 104,
        title: "Paper Tigers",
        overview: "Three former rivals return to the ring for one final match.",
        poster_path: null,
        vote_average: 5.9,
        release_date: "2025-11-18",
      },
      {
        id: 105,
        title: "Small Hours",
        overview: "An overnight radio host receives calls from tomorrow.",
        poster_path: null,
        vote_average: 7.2,
        release_date: "2026-02-06",
      },
      {
        id: 106,
        title: "Winter Atlas",
        overview: "Two strangers follow an unfinished map across the mountains.",
        poster_path: null,
        vote_average: 8.1,
        release_date: "2026-01-30",
      },
    ];
  }

  const response = await fetch(
    "https://api.themoviedb.org/3/trending/movie/week",
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      `TMDB request failed (${response.status}). Check TMDB_API_KEY and the network policy.`,
    );
  }

  const data = (await response.json()) as MovieResponse;
  return data.results;
}
