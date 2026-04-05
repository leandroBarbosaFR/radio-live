import { notFound } from "next/navigation";
import Image from "next/image";
import { Nav } from "@/components/nav";
import { PlayButton } from "@/components/play-button";
import { getTrackBySlug } from "@/lib/db";
import { formatDurationLabel } from "@/lib/utils";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ShowPage({ params }: Props) {
  const { slug } = await params;

  let track;
  try {
    track = await getTrackBySlug(slug);
  } catch {
    return notFound();
  }

  if (!track) return notFound();

  return (
    <main>
      <Nav />
      <div className="px-6 py-12 max-w-screen-xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-10 items-start">
          {/* Artwork */}
          <div className="w-full sm:w-60 aspect-square sm:aspect-auto sm:h-60 bg-card shrink-0 relative overflow-hidden">
            {track.artworkUrl ? (
              <Image
                src={track.artworkUrl}
                alt={track.title}
                fill
                sizes="240px"
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full bg-muted" />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 pt-1">
            {track.genre && (
              <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground mb-4">
                {track.genre}
              </p>
            )}
            <h1 className="text-2xl font-bold mb-1 leading-tight">{track.title}</h1>
            <p className="text-muted-foreground mb-7">{track.artist}</p>

            <div className="flex items-center gap-5 mb-8">
              <PlayButton track={track} />
              {track.duration && (
                <span className="text-xs font-mono text-muted-foreground tabular-nums">
                  {formatDurationLabel(track.duration)}
                </span>
              )}
            </div>

            {track.description && (
              <p className="text-sm text-muted-foreground leading-relaxed max-w-lg whitespace-pre-line">
                {track.description}
              </p>
            )}

            <p className="text-[10px] font-mono text-muted-foreground/50 mt-8 uppercase tracking-widest">
              {new Date(track.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
