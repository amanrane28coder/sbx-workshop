import { NextResponse } from "next/server";
import {
  getFavorites,
  toggleFavorite,
} from "../../../lib/favorites";
import { getRedis } from "../../../lib/redis";

export async function GET() {
  try {
    const favorites = await getFavorites(getRedis());
    return NextResponse.json({ favorites: [...favorites] });
  } catch {
    return NextResponse.json({ favorites: [] });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { movieId?: number };
    if (!Number.isInteger(body.movieId)) {
      return NextResponse.json({ error: "movieId is required" }, { status: 400 });
    }

    const favorite = await toggleFavorite(getRedis(), body.movieId as number);
    return NextResponse.json({ favorite });
  } catch {
    return NextResponse.json(
      { error: "Favorites unavailable because Redis is not reachable." },
      { status: 503 },
    );
  }
}
