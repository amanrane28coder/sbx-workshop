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
