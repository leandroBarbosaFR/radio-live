"use client";

import Image from "next/image";
import Link from "next/link";
import { usePlayer, type PlayerTrack } from "@/components/player/use-player";
import { formatDurationLabel } from "@/lib/utils";
import type { Track } from "@/lib/types";

export function TrackCard({ track }: { track: Track }) {
  const { setTrack, track: current, isPlaying, setPlaying } = usePlayer();
  const isActive = current?.id === track.id;

  function handlePlay(e: React.MouseEvent) {
    e.preventDefault();
    if (isActive) {
      setPlaying(!isPlaying);
      return;
    }
    const t: PlayerTrack = {
      id: track.id,
      title: track.title,
      artist: track.artist,
      audioUrl: track.audioUrl,
      artworkUrl: track.artworkUrl,
      slug: track.slug,
    };
    setTrack(t);
  }

  return (
    <Link href={`/shows/${track.slug}`} className="group block">
      {/* Artwork */}
      <div className="relative aspect-square bg-card overflow-hidden mb-3">
        {track.artworkUrl ? (
          <Image
            src={track.artworkUrl}
            alt={track.title}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Waveform />
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <button
            onClick={handlePlay}
            aria-label={isActive && isPlaying ? "Pause" : "Play"}
            className="w-11 h-11 border border-white flex items-center justify-center hover:bg-white hover:text-black transition-colors"
          >
            {isActive && isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
        </div>

        {/* Now playing bars */}
        {isActive && isPlaying && (
          <div className="absolute top-2.5 left-2.5 flex gap-[2px] items-end h-3.5">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="w-[2px] bg-white animate-pulse inline-block"
                style={{
                  height: `${35 + i * 20}%`,
                  animationDelay: `${i * 0.13}s`,
                  animationDuration: "0.8s",
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Meta */}
      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium leading-snug truncate group-hover:text-muted-foreground transition-colors">
              {track.title}
            </p>
            <p className="text-xs text-muted-foreground truncate">{track.artist}</p>
          </div>
          {track.duration && (
            <span className="text-[10px] font-mono text-muted-foreground shrink-0 tabular-nums mt-px">
              {formatDurationLabel(track.duration)}
            </span>
          )}
        </div>
        {track.genre && (
          <span className="inline-block text-[9px] tracking-[0.15em] uppercase text-muted-foreground border border-border px-1.5 py-0.5">
            {track.genre}
          </span>
        )}
      </div>
    </Link>
  );
}

function PlayIcon() {
  return (
    <svg width="11" height="13" viewBox="0 0 11 13" fill="currentColor" aria-hidden>
      <path d="M0 0L11 6.5L0 13V0Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="11" height="13" viewBox="0 0 11 13" fill="currentColor" aria-hidden>
      <rect x="0" y="0" width="3.5" height="13" />
      <rect x="7.5" y="0" width="3.5" height="13" />
    </svg>
  );
}

function Waveform() {
  return (
    <div className="flex gap-[3px] items-end h-8" aria-hidden>
      {[14, 22, 32, 20, 28, 16, 24].map((h, i) => (
        <span
          key={i}
          className="w-[3px] bg-muted-foreground/20 inline-block"
          style={{ height: `${h}px` }}
        />
      ))}
    </div>
  );
}
