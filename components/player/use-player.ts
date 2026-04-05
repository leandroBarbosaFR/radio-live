import { create } from "zustand";

export interface PlayerTrack {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  artworkUrl?: string | null;
  slug: string;
}

interface PlayerState {
  track: PlayerTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  setTrack: (track: PlayerTrack) => void;
  setPlaying: (v: boolean) => void;
  setCurrentTime: (t: number) => void;
  setDuration: (d: number) => void;
  setVolume: (v: number) => void;
}

export const usePlayer = create<PlayerState>((set) => ({
  track: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  setTrack: (track) => set({ track, isPlaying: true, currentTime: 0 }),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
}));
