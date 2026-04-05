"use client";

import { usePlayer, type PlayerTrack } from "@/components/player/use-player";
import type { Track } from "@/lib/types";

export function PlayButton({ track }: { track: Track }) {
  const { setTrack, track: currentTrack, isPlaying, setPlaying } = usePlayer();
  const isActive = currentTrack?.id === track.id;

  const handleClick = () => {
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
  };

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-3 border border-foreground px-8 py-3 text-[10px] tracking-[0.25em] uppercase hover:bg-foreground hover:text-background transition-colors"
    >
      {isActive && isPlaying ? (
        <>
          <span className="flex gap-[2px] items-end h-3">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-[2px] bg-current animate-pulse inline-block"
                style={{ height: `${50 + i * 25}%`, animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </span>
          Pause
        </>
      ) : (
        "Play"
      )}
    </button>
  );
}
