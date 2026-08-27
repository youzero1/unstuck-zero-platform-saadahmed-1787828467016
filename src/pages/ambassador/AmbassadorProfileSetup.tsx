import { useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Ambassador } from "@/hooks/useAmbassador";

const MAX_BYTES = 5 * 1024 * 1024;

export default function AmbassadorProfileSetup({
  ambassador,
  onDone,
  mode = "setup",
  onCancel,
}: {
  ambassador: Ambassador;
  onDone: () => void;
  mode?: "setup" | "edit";
  onCancel?: (() => void) | undefined;
}) {
  const isEdit = mode === "edit";
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(ambassador.avatar_url ?? null);
  const [displayName, setDisplayName] = useState(ambassador.display_name ?? "");
  const [handle, setHandle] = useState(ambassador.handle ?? "");
  const [bio, setBio] = useState(ambassador.bio ?? "");
  const [city, setCity] = useState(ambassador.city ?? "");
  const [country, setCountry] = useState(ambassador.country ?? "");

  const pickPhoto = async (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Pick an image file for your profile photo.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Keep the photo under 5MB.");
      return;
    }
    setUploading(true);
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${ambassador.user_id}/avatar-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("ambassador-uploads")
      .upload(path, file, { upsert: true, contentType: file.type });
    if (upErr) {
      setUploading(false);
      toast.error(upErr.message);
      return;
    }
    const { data } = await supabase.storage
      .from("ambassador-uploads")
      .createSignedUrl(path, 60 * 60 * 24 * 365);
    setUploading(false);
    if (!data?.signedUrl) {
      toast.error("Could not read the uploaded photo. Try again.");
      return;
    }
    setAvatarUrl(data.signedUrl);
  };

  const ready =
    !!avatarUrl && displayName.trim().length > 1 && handle.trim().length > 1 && bio.trim().length > 20;

  const save = async () => {
    if (!ready) return;
    setSaving(true);
    const { error } = await supabase
      .from("ambassadors")
      .update({
        avatar_url: avatarUrl,
        display_name: displayName.trim(),
        handle: handle.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-"),
        bio: bio.trim(),
        city: city.trim() || null,
        country: country.trim() || null,
      })
      .eq("id", ambassador.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(isEdit ? "Profile updated" : "Profile published to the ambassador wall");
    onDone();
  };

  return (
    <div className="mx-auto max-w-2xl p-6 md:p-8">
      <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">
        {isEdit ? "Ambassador profile" : "Step 1 of 1"}
      </p>
      <h1 className="mt-2 font-pixel text-3xl font-bold">
        {isEdit ? "Edit your ambassador profile" : "Set up your ambassador profile"}
      </h1>
      <p className="mt-3 text-muted-foreground">
        Your photo and bio go on your public page and the ambassador wall. A real photo is required,
        it is how people know a real human is running events in their city.
      </p>

      <div className="mt-8 flex items-center gap-5">
        <div className="flex h-28 w-28 items-center justify-center overflow-hidden border-2 border-border bg-card">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Your ambassador profile photo" className="h-full w-full object-cover" />
          ) : (
            <Camera className="h-7 w-7 text-muted-foreground" />
          )}
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => pickPhoto(e.target.files?.[0])}
          />
          <Button
            variant="outline"
            className="rounded-none border-2 font-pixel"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading
              </>
            ) : avatarUrl ? (
              "Replace photo"
            ) : (
              "Upload photo"
            )}
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">Required. JPG or PNG, up to 5MB.</p>
        </div>
      </div>

      <div className="mt-8 grid gap-5">
        <div className="grid gap-2">
          <Label>Display name</Label>
          <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label>Public handle</Label>
          <Input value={handle} onChange={(e) => setHandle(e.target.value)} />
          <p className="text-xs text-muted-foreground">Your page will live at /a/{handle || "your-handle"}</p>
        </div>
        <div className="grid gap-2">
          <Label>Short bio</Label>
          <Textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Who you are, what you build, and the people you gather."
          />
          <p className="text-xs text-muted-foreground">At least 20 characters.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="grid gap-2">
            <Label>City</Label>
            <Input value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Country</Label>
            <Input value={country} onChange={(e) => setCountry(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button
          className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
          disabled={!ready || saving}
          onClick={save}
        >
          {saving ? "Saving..." : isEdit ? "Save changes" : "Publish profile and open my center"}
        </Button>
        {onCancel && (
          <Button variant="outline" className="rounded-none border-2 font-pixel" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
      {!ready && (
        <p className="mt-3 text-xs text-muted-foreground">
          Add a photo, a name, a handle, and a bio to continue.
        </p>
      )}
    </div>
  );
}
