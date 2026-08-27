import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, RotateCcw, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const MAX_BYTES = 5 * 1024 * 1024;

interface Props {
  value: string;
  onChange: (url: string) => void;
  bucket?: string;
  label?: string;
  hint?: string;
}

export default function HeadshotUpload({
  value,
  onChange,
  bucket = "ambassador-uploads",
  label = "Your headshot",
  hint = "A clear photo of your face. We use it on your ambassador profile.",
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please pick an image file.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("That image is over 5MB. Please pick a smaller one.");
      return;
    }
    setUploading(true);
    try {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `headshot/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(bucket).upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (upErr) throw upErr;
      const { data, error: signErr } = await supabase.storage
        .from(bucket)
        .createSignedUrl(path, 60 * 60 * 24 * 365);
      if (signErr) throw signErr;
      onChange(data?.signedUrl || "");
      toast.success("Headshot saved");
    } catch (err: any) {
      setError("Upload failed: " + (err?.message || "unknown error"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="border-2 border-border p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-pixel text-xs uppercase tracking-[0.14em]">{label}</span>
        {value ? (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CheckCircle2 className="h-3 w-3" /> Saved
          </span>
        ) : null}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>

      <div className="mt-3 flex items-center gap-4">
        <div className="h-24 w-24 shrink-0 border-2 border-border bg-muted">
          {value ? (
            <img src={value} alt="Your headshot preview" className="h-full w-full object-cover" />
          ) : null}
        </div>
        <div className="space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => pick(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="rounded-none border-2 font-pixel"
          >
            {value ? <RotateCcw className="mr-2 h-4 w-4" /> : <Upload className="mr-2 h-4 w-4" />}
            {uploading ? "Uploading..." : value ? "Replace photo" : "Upload photo"}
          </Button>
          <p className="text-xs text-muted-foreground">JPG or PNG, up to 5MB.</p>
        </div>
      </div>

      {error ? <p className="mt-2 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
