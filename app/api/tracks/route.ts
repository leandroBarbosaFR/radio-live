import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getTracks, createTrack, ensureSchema } from "@/lib/db";

export async function GET() {
  try {
    const tracks = await getTracks();
    return NextResponse.json(tracks);
  } catch {
    return NextResponse.json({ error: "Failed to fetch tracks" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureSchema();
    const body = await req.json();

    if (!body.title || !body.artist || !body.slug || !body.audioUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const track = await createTrack({
      title: body.title,
      artist: body.artist,
      slug: body.slug,
      audioUrl: body.audioUrl,
      artworkUrl: body.artworkUrl ?? null,
      duration: body.duration ?? null,
      genre: body.genre || null,
      description: body.description || null,
    });

    return NextResponse.json(track, { status: 201 });
  } catch (err) {
    console.error(JSON.stringify({ level: "error", route: "POST /api/tracks", error: String(err) }));
    return NextResponse.json({ error: "Failed to create track" }, { status: 500 });
  }
}
