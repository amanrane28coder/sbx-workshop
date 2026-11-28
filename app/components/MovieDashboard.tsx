"use client";

import { useEffect, useMemo, useState } from "react";
import type { Movie } from "../../lib/tmdb";

function ratingClass(rating: number) {
  if (rating >= 7.5) return "rating rating-green";
  if (rating >= 6) return "rating rating-amber";
  return "rating rating-red";
}

export default function MovieDashboard() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/movies").then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error);
        return body as Movie[];
      }),
      fetch("/api/favorites")
        .then((response) => response.json())
        .then((body: { favorites: number[] }) => new Set(body.favorites)),
    ])
      .then(([trending, savedFavorites]) => {
        setMovies(trending);
        setFavorites(savedFavorites);
      })
      .catch((cause) => setError(cause.message));
  }, []);

  const visibleMovies = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return movies;
    return movies.filter((movie) => movie.title.toLowerCase().includes(normalized));
  }, [movies, query]);

  async function toggleFavorite(movieId: number) {
    const response = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ movieId }),
    });
    if (!response.ok) return;
    const body = (await response.json()) as { favorite: boolean };
    setFavorites((current) => {
      const next = new Set(current);
      if (body.favorite) next.add(movieId);
      else next.delete(movieId);
      return next;
    });
  }

  return (
    <main>
      <header className="header">
        <div>
          <p className="eyebrow">This week</p>
          <h1>Now Showing</h1>
        </div>
        <input
          aria-label="Search movies"
          type="search"
          placeholder="Search movies"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </header>

      {error ? (
        <section className="error" role="alert">
          <h2>Couldn&apos;t load movies</h2>
          <p>{error}</p>
        </section>
      ) : (
        <section className="grid" aria-label="Trending movies">
          {visibleMovies.map((movie) => {
            const year = movie.release_date?.slice(0, 4) || "TBA";
            const rating = movie.vote_average;
            const favorite = favorites.has(movie.id);
            return (
              <article className="card" key={movie.id}>
                <div className="poster-wrap">
                  {movie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                      alt={`Poster for ${movie.title}`}
                    />
                  ) : (
                    <div className="poster-fallback">No poster</div>
                  )}
                  {movie.overview ? (
                    <span
                      className="tooltip"
                      role="tooltip"
                      aria-label="Did you know?"
                    >
                      Did you know? {movie.overview.slice(0, 140)}
                      {movie.overview.length > 140 ? "…" : ""}
                    </span>
                  ) : null}
                  <button
                    className={favorite ? "star favorite" : "star"}
                    type="button"
                    aria-label={
                      favorite
                        ? `Remove ${movie.title} from favorites`
                        : `Add ${movie.title} to favorites`
                    }
                    onClick={() => toggleFavorite(movie.id)}
                  >
                    ★
                  </button>
                  <span className={ratingClass(rating)}>
                    {rating.toFixed(1)}
                  </span>
                </div>
                <h2>{movie.title}</h2>
                <p>{year}</p>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
