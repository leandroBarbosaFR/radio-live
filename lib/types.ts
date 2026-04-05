export interface Track {
  id: string;
  title: string;
  artist: string;
  slug: string;
  audioUrl: string;
  artworkUrl: string | null;
  duration: number | null;
  genre: string | null;
  description: string | null;
  published: boolean;
  createdAt: string;
}
