import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Video, Square, RotateCcw, CheckCircle2, Circle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const MAX_SECONDS = 60;

interface Props {
  value: string;
  onChange: (url: string) => void;
  prompt?: string;
  bucket?: string;
}

export default function VideoIntroRecorder({
  value,
  onChange,
  prompt = "Say your name, where you are based, what you build, and one project you shipped.",
  bucket = "dev-uploads",
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startedAt = useRef(0);
  const [isRecording, setIsRecording] = useState(false);
  const [left, setLeft] = useState(MAX_SECONDS);
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    if (!isRecording) return;
    setLeft(MAX_SECONDS);
    const t = setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          clearInterval(t);
          if (recorderRef.current?.state === "recording") recorderRef.current.stop();
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isRecording]);

  const upload = async (blob: Blob) => {
    setUploading(true);
    try {
      const path = `video-intro/${crypto.randomUUID()}.webm`;
      const { error: upErr } = await supabase.storage.from(bucket).upload(path, blob, {
        contentType: blob.type || "video/webm",
        upsert: false,
      });
      if (upErr) throw upErr;
      const { data, error: signErr } = await supabase.storage
        .from(bucket)
        .createSignedUrl(path, 60 * 60 * 24 * 365);
      if (signErr) throw signErr;
      onChange(data?.signedUrl || "");
      toast.success("Video intro saved");
    } catch (err: any) {
      setError("Upload failed: " + (err?.message || "unknown error"));
    } finally {
      setUploading(false);
    }
  };

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        await videoRef.current.play().catch(() => {});
      }
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : MediaRecorder.isTypeSupported("video/webm")
          ? "video/webm"
          : "";
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: mime || "video/webm" });
        const seconds = Math.round((Date.now() - startedAt.current) / 1000);
        setLocalUrl(URL.createObjectURL(blob));
        setIsRecording(false);
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
        if (seconds < 5) {
          setError("That clip was too short. Record at least 5 seconds.");
          return;
        }
        void upload(blob);
      };
      recorderRef.current = rec;
      startedAt.current = Date.now();
      rec.start();
      setIsRecording(true);
    } catch {
      setError("We could not reach your camera. Check browser permissions and try again.");
    }
  };

  const stop = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  return (
    <div className="border border-border bg-card/60 p-5 rounded-lg">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">
            Video intro (required)
          </p>
          <p className="mt-2 text-sm leading-relaxed">{prompt}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Up to {MAX_SECONDS} seconds. This confirms a real person is applying. Retake as many times as you like, we keep the last one.
          </p>
        </div>
        {value ? (
          <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-accent" />
        ) : (
          <Circle className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
        )}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="relative aspect-video w-full overflow-hidden border border-border bg-background/70 rounded-md">
          {localUrl && !isRecording ? (
            <video src={localUrl} controls playsInline className="h-full w-full object-cover" />
          ) : (
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
          )}
          {isRecording && (
            <div className="absolute left-3 top-3 flex items-center gap-2 border border-accent/60 bg-background/80 px-2 py-1">
              <span className="h-2 w-2 animate-pulse bg-accent" />
              <span className="font-mono text-xs text-accent">{left}s left</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 md:flex-col">
          {isRecording ? (
            <Button type="button" onClick={stop} variant="outline" className="rounded-full">
              <Square className="mr-1 h-4 w-4" /> Stop
            </Button>
          ) : (
            <Button
              type="button"
              onClick={start}
              disabled={uploading}
              className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
            >
              {localUrl ? <RotateCcw className="mr-1 h-4 w-4" /> : <Video className="mr-1 h-4 w-4" />}
              {uploading ? "Saving..." : localUrl ? "Retake" : "Record intro"}
            </Button>
          )}
        </div>
      </div>

      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
    </div>
  );
}
