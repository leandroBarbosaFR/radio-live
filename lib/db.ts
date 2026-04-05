import "server-only";
import { neon } from "@neondatabase/serverless";
import type { Track } from "./types";

function getSql() {
  return neon(process.env.DATABASE_URL!);
}

export async function ensureSchema() {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS tracks (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title       TEXT NOT NULL,
      artist      TEXT NOT NULL,
      slug        TEXT UNIQUE NOT NULL,
      audio_url   TEXT NOT NULL,
      artwork_url TEXT,
      duration    INTEGER,
      genre       TEXT,
      description TEXT,
      published   BOOLEAN DEFAULT true,
      created_at  TIMESTAMPTZ DEFAULT now()
    )
  `;
}

export async function getTracks(): Promise<Track[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM tracks
    WHERE published = true
    ORDER BY created_at DESC
  `;
  return rows.map(mapRow);
}

export async function getAllTracks(): Promise<Track[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM tracks ORDER BY created_at DESC
  `;
  return rows.map(mapRow);
}

export async function getTrackBySlug(slug: string): Promise<Track | null> {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM tracks
    WHERE slug = ${slug} AND published = true
    LIMIT 1
  `;
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function createTrack(data: {
  title: string;
  artist: string;
  slug: string;
  audioUrl: string;
  artworkUrl?: string | null;
  duration?: number | null;
  genre?: string | null;
  description?: string | null;
}): Promise<Track> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO tracks
      (title, artist, slug, audio_url, artwork_url, duration, genre, description)
    VALUES
      (${data.title}, ${data.artist}, ${data.slug}, ${data.audioUrl},
       ${data.artworkUrl ?? null}, ${data.duration ?? null},
       ${data.genre ?? null}, ${data.description ?? null})
    RETURNING *
  `;
  return mapRow(rows[0]);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(row: any): Track {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    slug: row.slug,
    audioUrl: row.audio_url,
    artworkUrl: row.artwork_url ?? null,
    duration: row.duration ?? null,
    genre: row.genre ?? null,
    description: row.description ?? null,
    published: row.published,
    createdAt: row.created_at,
  };
}
