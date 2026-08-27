import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { toEmbedUrl, isDirectVideo } from "@/lib/videoEmbed";
import cover1 from "@/assets/ambassador-event-1.jpg.asset.json";
import cover2 from "@/assets/ambassador-event-2.jpg.asset.json";
import cover3 from "@/assets/ambassador-event-3.jpg.asset.json";

const BUCKET = "ambassador-uploads";
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export const PRESET_COVERS: { label: string; url: string }[] = [
  { label: "Build night", url: cover1.url },
  { label: "Campus jam", url: cover2.url },
  { label: "Community meetup", url: cover3.url },
];

async function uploadImage(file: File, folder: string) {
  if (!file.type.startsWith("image/")) throw new Error("Please pick an image file.");
  if (file.size > MAX_BYTES) throw new Error(`${file.name} is over 10MB.`);
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  const { data, error: signErr } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, 60 * 60 * 24 * 365);
  if (signErr) throw signErr;
  return data?.signedUrl || "";
}

async function uploadVideo(file: File) {
  if (!file.type.startsWith("video/")) throw new Error("Please pick a video file.");
  if (file.size > MAX_VIDEO_BYTES) throw new Error(`${file.name} is over 100MB.`);
  const ext = (file.name.split(".").pop() || "mp4").toLowerCase();
  const path = `event-video/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  const { data, error: signErr } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, 60 * 60 * 24 * 365);
  if (signErr) throw signErr;
  return data?.signedUrl || "";
}

export interface EventMedia {
  cover_url: string;
  logo_url: string;
  gallery_urls: string[];
  video_url: string;
}

interface Props {
  value: EventMedia;
  onChange: (next: EventMedia) => void;
  disabled?: boolean;
}

export default function EventMediaFields({ value, onChange, disabled }: Props) {
  const coverRef = useRef<HTMLInputElement | null>(null);
  const logoRef = useRef<HTMLInputElement | null>(null);
  const galleryRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLInputElement | null>(null);
  const [videoLink, setVideoLink] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } catch (e: any) {
      toast.error(e?.message || "Upload failed");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-pixel text-xs uppercase tracking-[0.14em]">Header image</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Pick one of ours or upload your own. This is the big image at the top of your event page.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {PRESET_COVERS.map((c) => (
            <button
              key={c.url}
              type="button"
              disabled={disabled}
              onClick={() => onChange({ ...value, cover_url: c.url })}
              className={`border-2 p-1 text-left ${
                value.cover_url === c.url ? "border-accent" : "border-border hover:border-accent/60"
              }`}
            >
              <img src={c.url} alt={c.label} className="h-24 w-full object-cover" loading="lazy" />
              <span className="mt-1 block px-1 pb-1 text-xs text-muted-foreground">{c.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            ref={coverRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              run("cover", async () => {
                const url = await uploadImage(file, "event-cover");
                onChange({ ...value, cover_url: url });
                toast.success("Header image saved");
              });
            }}
          />
          <Button
            type="button"
            variant="outline"
            disabled={disabled || busy === "cover"}
            onClick={() => coverRef.current?.click()}
            className="rounded-none border-2 font-pixel"
          >
            <Upload className="mr-2 h-4 w-4" />
            {busy === "cover" ? "Uploading..." : "Upload your own"}
          </Button>
          {value.cover_url && (
            <Button
              type="button"
              variant="ghost"
              disabled={disabled}
              className="rounded-none font-pixel text-xs"
              onClick={() => onChange({ ...value, cover_url: "" })}
            >
              Remove
            </Button>
          )}
        </div>

        {value.cover_url && !PRESET_COVERS.some((c) => c.url === value.cover_url) && (
          <img
            src={value.cover_url}
            alt="Event header preview"
            className="mt-3 h-40 w-full border-2 border-border object-cover"
          />
        )}
      </div>

      <div>
        <p className="font-pixel text-xs uppercase tracking-[0.14em]">City or school logo</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Optional. A university crest, city seal, or club logo shown next to your event name.
        </p>
        <div className="mt-3 flex items-center gap-4">
          <div className="h-20 w-20 shrink-0 border-2 border-border bg-muted">
            {value.logo_url ? (
              <img src={value.logo_url} alt="Logo preview" className="h-full w-full object-contain" />
            ) : null}
          </div>
          <div className="space-y-2">
            <input
              ref={logoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                run("logo", async () => {
                  const url = await uploadImage(file, "event-logo");
                  onChange({ ...value, logo_url: url });
                  toast.success("Logo saved");
                });
              }}
            />
            <Button
              type="button"
              variant="outline"
              disabled={disabled || busy === "logo"}
              onClick={() => logoRef.current?.click()}
              className="rounded-none border-2 font-pixel"
            >
              <Upload className="mr-2 h-4 w-4" />
              {busy === "logo" ? "Uploading..." : value.logo_url ? "Replace logo" : "Upload logo"}
            </Button>
            {value.logo_url && (
              <Button
                type="button"
                variant="ghost"
                disabled={disabled}
                className="rounded-none font-pixel text-xs"
                onClick={() => onChange({ ...value, logo_url: "" })}
              >
                Remove
              </Button>
            )}
          </div>
        </div>
      </div>

      <div>
        <p className="font-pixel text-xs uppercase tracking-[0.14em]">Video</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Optional. Paste a YouTube, Vimeo, or Loom link, or upload a video file up to 100MB.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Input
            value={videoLink}
            disabled={disabled}
            placeholder="https://youtube.com/watch?v=..."
            className="w-full rounded-none border-2 sm:w-80"
            onChange={(e) => setVideoLink(e.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            disabled={disabled || !videoLink.trim()}
            className="rounded-none border-2 font-pixel"
            onClick={() => {
              const link = videoLink.trim();
              if (!toEmbedUrl(link) && !isDirectVideo(link)) {
                toast.error("Use a YouTube, Vimeo, or Loom link, or a direct .mp4 link.");
                return;
              }
              onChange({ ...value, video_url: link });
              setVideoLink("");
              toast.success("Video link saved");
            }}
          >
            Use link
          </Button>
          <input
            ref={videoRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              run("video", async () => {
                const url = await uploadVideo(file);
                onChange({ ...value, video_url: url });
                toast.success("Video uploaded");
              });
            }}
          />
          <Button
            type="button"
            variant="outline"
            disabled={disabled || busy === "video"}
            onClick={() => videoRef.current?.click()}
            className="rounded-none border-2 font-pixel"
          >
            <Upload className="mr-2 h-4 w-4" />
            {busy === "video" ? "Uploading..." : "Upload video"}
          </Button>
          {value.video_url && (
            <Button
              type="button"
              variant="ghost"
              disabled={disabled}
              className="rounded-none font-pixel text-xs"
              onClick={() => onChange({ ...value, video_url: "" })}
            >
              Remove
            </Button>
          )}
        </div>
        {value.video_url && (
          <div className="mt-3 border-2 border-border">
            {toEmbedUrl(value.video_url) ? (
              <iframe
                src={toEmbedUrl(value.video_url) as string}
                title="Event video preview"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
                allowFullScreen
                className="aspect-video w-full"
              />
            ) : (
              <video src={value.video_url} controls className="aspect-video w-full bg-black" />
            )}
          </div>
        )}
      </div>

      <div>
        <p className="font-pixel text-xs uppercase tracking-[0.14em]">Photos</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Optional. Shots from past events, your venue, or your community.
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {value.gallery_urls.map((url) => (
            <div key={url} className="relative">
              <img src={url} alt="Event photo" className="h-20 w-28 border-2 border-border object-cover" />
              <button
                type="button"
                disabled={disabled}
                aria-label="Remove photo"
                onClick={() =>
                  onChange({ ...value, gallery_urls: value.gallery_urls.filter((u) => u !== url) })
                }
                className="absolute -right-2 -top-2 border-2 border-border bg-background p-1"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files || []).slice(0, 8);
            if (!files.length) return;
            run("gallery", async () => {
              const urls: string[] = [];
              for (const file of files) urls.push(await uploadImage(file, "event-photos"));
              onChange({ ...value, gallery_urls: [...value.gallery_urls, ...urls] });
              toast.success("Photos added");
            });
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={disabled || busy === "gallery"}
          onClick={() => galleryRef.current?.click()}
          className="mt-3 rounded-none border-2 font-pixel"
        >
          <Upload className="mr-2 h-4 w-4" />
          {busy === "gallery" ? "Uploading..." : "Add photos"}
        </Button>
      </div>
    </div>
  );
}
