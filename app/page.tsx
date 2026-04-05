import { Nav } from "@/components/nav";
import { TrackCard } from "@/components/track-card";
import { getTracks } from "@/lib/db";
import type { Track } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let tracks: Track[] = [];
  try {
    tracks = await getTracks();
  } catch {
    // DB not configured yet
  }

  return (
    <main>
      <Nav />
      <div className="px-6 py-10 max-w-screen-2xl mx-auto">
        <PageHeader />
        {tracks.length > 0 ? <TrackGrid tracks={tracks} /> : <EmptyState />}
      </div>
    </main>
  );
}

function PageHeader() {
  return (
    <div className="border-b border-border pb-8 mb-10">
      <p className="text-[10px] tracking-[0.35em] uppercase text-muted-foreground mb-2">
        Broadcasting from everywhere
      </p>
      <h1 className="text-3xl font-bold tracking-tight">Archive</h1>
    </div>
  );
}

function TrackGrid({ tracks }: { tracks: Track[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-5 gap-y-10">
      {tracks.map((track) => (
        <TrackCard key={track.id} track={track} />
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-40 text-center">
      <div className="flex gap-[3px] items-end h-10 mb-8" aria-hidden>
        {[14, 20, 32, 24, 18, 28, 16].map((h, i) => (
          <span
            key={i}
            className="w-[3px] bg-border inline-block"
            style={{ height: `${h}px` }}
          />
        ))}
      </div>
      <p className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
        No mixes yet
      </p>
      <p className="text-xs text-muted-foreground/60">
        Sign in and upload your first set to get started.
      </p>
    </div>
  );
}
