"use client";

import { useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePlayer } from "./use-player";
import { formatTime } from "@/lib/utils";

export function Player() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const {
    track,
    isPlaying,
    currentTime,
    duration,
    volume,
    setPlaying,
    setCurrentTime,
    setDuration,
    setVolume,
  } = usePlayer();

  // Load new track when it changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    audio.src = track.audioUrl;
    audio.volume = volume;
    audio.play().catch(() => setPlaying(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track?.id]);

  // Sync play / pause
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (isPlaying) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, track, setPlaying]);

  const onTimeUpdate = useCallback(() => {
    const audio = audioRef.current;
    if (audio) setCurrentTime(audio.currentTime);
  }, [setCurrentTime]);

  const onLoadedMetadata = useCallback(() => {
    const audio = audioRef.current;
    if (audio) setDuration(audio.duration);
  }, [setDuration]);

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    const t = parseFloat(e.target.value);
    if (audio) audio.currentTime = t;
    setCurrentTime(t);
  }

  function handleVolume(e: React.ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    const v = parseFloat(e.target.value);
    if (audio) audio.volume = v;
    setVolume(v);
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!track) return null;

  return (
    <>
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onEnded={() => setPlaying(false)}
        preload="metadata"
      />

      {/* Player bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border h-[72px]">
        <div className="flex items-center h-full px-5 gap-6 max-w-screen-2xl mx-auto">

          {/* Track info */}
          <div className="flex items-center gap-3 w-56 shrink-0">
            <div className="w-10 h-10 bg-card shrink-0 overflow-hidden">
              {track.artworkUrl ? (
                <Image
                  src={track.artworkUrl}
                  alt={track.title}
                  width={40}
                  height={40}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted" />
              )}
            </div>
            <div className="min-w-0">
              <Link
                href={`/shows/${track.slug}`}
                className="text-xs font-medium block truncate hover:text-muted-foreground transition-colors"
              >
                {track.title}
              </Link>
              <p className="text-[10px] text-muted-foreground truncate">{track.artist}</p>
            </div>
          </div>

          {/* Center: play + scrubber */}
          <div className="flex-1 flex flex-col items-center gap-2">
            {/* Play/Pause */}
            <button
              onClick={() => setPlaying(!isPlaying)}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="w-7 h-7 flex items-center justify-center border border-border hover:border-foreground transition-colors"
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>

            {/* Scrubber */}
            <div className="flex items-center gap-2.5 w-full max-w-lg">
              <span className="text-[10px] font-mono text-muted-foreground tabular-nums w-8 text-right">
                {formatTime(currentTime)}
              </span>
              <div className="flex-1 relative">
                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  value={currentTime}
                  step={0.5}
                  onChange={handleSeek}
                  aria-label="Seek"
                  className="w-full h-[2px] cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #fff ${progress}%, #2a2a2a ${progress}%)`,
                  }}
                />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground tabular-nums w-8">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Volume */}
          <div className="flex items-center gap-2 w-28 shrink-0 justify-end">
            <VolumeIcon level={volume} />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={handleVolume}
              aria-label="Volume"
              className="w-16 h-[2px]"
              style={{
                background: `linear-gradient(to right, #fff ${volume * 100}%, #2a2a2a ${volume * 100}%)`,
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

function PlayIcon() {
  return (
    <svg width="9" height="11" viewBox="0 0 9 11" fill="currentColor" aria-hidden>
      <path d="M0 0L9 5.5L0 11V0Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="9" height="11" viewBox="0 0 9 11" fill="currentColor" aria-hidden>
      <rect x="0" y="0" width="3" height="11" />
      <rect x="6" y="0" width="3" height="11" />
    </svg>
  );
}

function VolumeIcon({ level }: { level: number }) {
  return (
    <svg width="14" height="11" viewBox="0 0 14 11" className="text-muted-foreground shrink-0" aria-hidden>
      <path d="M0 3.5H2.5L6 0V11L2.5 7.5H0V3.5Z" fill="currentColor" />
      {level > 0.05 && (
        <path
          d="M8 2C9.2 3 9.8 4.4 9.8 5.5C9.8 6.6 9.2 8 8 9"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {level > 0.5 && (
        <path
          d="M10.5 0C12.4 1.5 13.5 3.4 13.5 5.5C13.5 7.6 12.4 9.5 10.5 11"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  );
}
