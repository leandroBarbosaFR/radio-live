import Link from "next/link";
import { getAllTracks } from "@/lib/db";
import { formatDurationLabel } from "@/lib/utils";
import type { Track } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  let tracks: Track[] = [];
  try {
    tracks = await getAllTracks();
  } catch {
    // DB not configured yet
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-base font-bold tracking-tight">Tracks</h1>
        <Link
          href="/dashboard/upload"
          className="text-[10px] tracking-[0.2em] uppercase border border-foreground px-4 py-2 hover:bg-foreground hover:text-background transition-colors"
        >
          Upload New
        </Link>
      </div>

      {tracks.length > 0 ? (
        <TrackTable tracks={tracks} />
      ) : (
        <EmptyTable />
      )}
    </div>
  );
}

function TrackTable({ tracks }: { tracks: Track[] }) {
  const cols = ["Title", "Artist", "Genre", "Duration", "Date", "Status"];
  return (
    <table className="w-full">
      <thead>
        <tr className="border-b border-border">
          {cols.map((h) => (
            <th
              key={h}
              className="text-left text-[9px] tracking-[0.2em] uppercase text-muted-foreground pb-3 font-normal pr-6"
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tracks.map((track) => (
          <tr
            key={track.id}
            className="border-b border-border/40 hover:bg-muted/30 transition-colors"
          >
            <td className="py-3 pr-6 text-sm font-medium">{track.title}</td>
            <td className="py-3 pr-6 text-sm text-muted-foreground">{track.artist}</td>
            <td className="py-3 pr-6 text-xs text-muted-foreground">{track.genre ?? "—"}</td>
            <td className="py-3 pr-6 text-[10px] font-mono text-muted-foreground tabular-nums">
              {formatDurationLabel(track.duration) || "—"}
            </td>
            <td className="py-3 pr-6 text-[10px] font-mono text-muted-foreground tabular-nums">
              {new Date(track.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </td>
            <td className="py-3">
              <span
                className={`text-[9px] tracking-[0.15em] uppercase px-1.5 py-0.5 border ${
                  track.published
                    ? "border-emerald-800 text-emerald-500"
                    : "border-border text-muted-foreground"
                }`}
              >
                {track.published ? "Live" : "Draft"}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function EmptyTable() {
  return (
    <div className="border border-border py-20 text-center">
      <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-5">
        No tracks yet
      </p>
      <Link
        href="/dashboard/upload"
        className="text-[10px] tracking-[0.2em] uppercase border border-border px-4 py-2 text-muted-foreground hover:border-foreground hover:text-foreground transition-colors"
      >
        Upload your first mix
      </Link>
    </div>
  );
}
