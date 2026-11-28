import { NextResponse } from "next/server";
import { getTrendingMovies } from "../../../lib/tmdb";

export async function GET() {
  try {
    return NextResponse.json(await getTrendingMovies());
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load trending movies.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
