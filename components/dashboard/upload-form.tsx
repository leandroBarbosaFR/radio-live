"use client";

import { upload } from "@vercel/blob/client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/utils";

type UploadStage = "idle" | "audio" | "artwork" | "saving" | "done";

export function UploadForm() {
  const router = useRouter();
  const audioRef = useRef<HTMLInputElement>(null);
  const artworkRef = useRef<HTMLInputElement>(null);

  const [stage, setStage] = useState<UploadStage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [audioName, setAudioName] = useState<string | null>(null);
  const [artworkName, setArtworkName] = useState<string | null>(null);
  const [fields, setFields] = useState({
    title: "",
    artist: "",
    genre: "",
    description: "",
  });

  const isUploading = stage !== "idle" && stage !== "done";
  const progressMap: Record<UploadStage, number> = {
    idle: 0,
    audio: 30,
    artwork: 60,
    saving: 85,
    done: 100,
  };

  function setField(key: keyof typeof fields) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setFields((f) => ({ ...f, [key]: e.target.value }));
  }

  async function uploadFile(file: File, folder: string): Promise<string> {
    const ext = file.name.split(".").pop() ?? "bin";
    const pathname = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const blob = await upload(pathname, file, {
      access: "public",
      handleUploadUrl: "/api/upload",
    });
    return blob.url;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const audioFile = audioRef.current?.files?.[0];
    if (!audioFile) return setError("Please select an audio file.");
    if (!fields.title.trim() || !fields.artist.trim())
      return setError("Title and artist are required.");

    try {
      setStage("audio");
      const audioUrl = await uploadFile(audioFile, "audio");

      let artworkUrl: string | undefined;
      const artworkFile = artworkRef.current?.files?.[0];
      if (artworkFile) {
        setStage("artwork");
        artworkUrl = await uploadFile(artworkFile, "artwork");
      }

      setStage("saving");
      const slug = `${slugify(fields.artist, fields.title)}-${Date.now()}`;
      const res = await fetch("/api/tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, slug, audioUrl, artworkUrl }),
      });
      if (!res.ok) throw new Error("Failed to save track");

      setStage("done");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setStage("idle");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      {/* Audio file drop zone */}
      <FileZone
        label="Audio File"
        required
        accept="audio/*"
        hint="MP3 · WAV · FLAC · up to 500 MB"
        selected={audioName}
        inputRef={audioRef}
        onSelect={(name) => setAudioName(name)}
      />

      {/* Artwork drop zone */}
      <FileZone
        label="Artwork"
        accept="image/*"
        hint="JPG · PNG · Square recommended"
        selected={artworkName}
        inputRef={artworkRef}
        onSelect={(name) => setArtworkName(name)}
      />

      {/* Text fields */}
      <Field label="Title" required value={fields.title} onChange={setField("title")} placeholder="Mix title" />
      <Field label="DJ / Artist" required value={fields.artist} onChange={setField("artist")} placeholder="Artist name" />
      <Field label="Genre" value={fields.genre} onChange={setField("genre")} placeholder="e.g. House, Techno, Ambient" />

      {/* Description */}
      <div>
        <Label text="Description" />
        <textarea
          value={fields.description}
          onChange={setField("description")}
          rows={4}
          placeholder="Tracklist, notes, context…"
          className="w-full bg-transparent border border-border px-4 py-3 text-sm focus:outline-none focus:border-foreground placeholder:text-muted-foreground/40 resize-none transition-colors"
        />
      </div>

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400 border border-red-900/50 bg-red-950/20 px-4 py-3">
          {error}
        </p>
      )}

      {/* Progress */}
      {isUploading && (
        <div>
          <div className="h-[1px] bg-border w-full overflow-hidden">
            <div
              className="h-full bg-foreground transition-all duration-500"
              style={{ width: `${progressMap[stage]}%` }}
            />
          </div>
          <p className="text-[10px] font-mono text-muted-foreground mt-1.5 capitalize">
            {stage === "audio" && "Uploading audio…"}
            {stage === "artwork" && "Uploading artwork…"}
            {stage === "saving" && "Saving track…"}
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={isUploading}
        className="w-full border border-foreground py-3.5 text-[10px] tracking-[0.25em] uppercase hover:bg-foreground hover:text-background transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {isUploading ? "Uploading…" : "Upload Mix"}
      </button>
    </form>
  );
}

/* ── Sub-components ── */

function Label({ text, required }: { text: string; required?: boolean }) {
  return (
    <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2">
      {text} {required && <span className="text-foreground">*</span>}
    </p>
  );
}

function Field({
  label,
  required,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <Label text={label} required={required} />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-transparent border border-border px-4 py-3 text-sm focus:outline-none focus:border-foreground placeholder:text-muted-foreground/40 transition-colors"
      />
    </div>
  );
}

function FileZone({
  label,
  required,
  accept,
  hint,
  selected,
  inputRef,
  onSelect,
}: {
  label: string;
  required?: boolean;
  accept: string;
  hint: string;
  selected: string | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onSelect: (name: string) => void;
}) {
  return (
    <div>
      <Label text={label} required={required} />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full border border-dashed border-border hover:border-foreground transition-colors px-6 py-8 text-center group"
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onSelect(f.name);
          }}
        />
        {selected ? (
          <p className="text-sm text-foreground font-medium truncate">{selected}</p>
        ) : (
          <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
            Click to select · {hint}
          </p>
        )}
      </button>
    </div>
  );
}
