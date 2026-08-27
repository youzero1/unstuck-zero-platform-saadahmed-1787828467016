import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Link } from "@/lib/router-compat";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";
import {
  PixelRobot, PixelKey, PixelStar, PixelCompass, PixelHammer,
} from "@/components/PixelIcons";
import { Bug, Lightbulb, MessageCircle, Loader2, LogOut, Camera, ShieldCheck } from "lucide-react";
import PixelAvatarGenerator from "@/components/PixelAvatarGenerator";

type FeedbackCategory = "bug" | "feature" | "general";

export default function Settings() {
  const { user, profile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();

  // Profile
  const [fullName, setFullName] = useState(profile?.['full_name'] || "");
  const [savingProfile, setSavingProfile] = useState(false);
  
  // Avatar
  const [avatarUrl, setAvatarUrl] = useState(profile?.['avatar_url'] || "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [showPixelGen, setShowPixelGen] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    setAvatarFile(file);
    setShowPixelGen(true);
  };

  const uploadAvatar = async (blob: Blob) => {
    if (!user) return;
    setUploadingAvatar(true);
    setShowPixelGen(false);
    setAvatarFile(null);
    try {
      const ext = "png";
      const path = `avatars/${user.id}-${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("avatars")
        .upload(path, blob, { contentType: "image/png", upsert: true });
      if (uploadErr) throw uploadErr;
      
      const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
      const publicUrl = urlData.publicUrl;
      
      const { error: updateErr } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", user.id);
      if (updateErr) throw updateErr;
      
      setAvatarUrl(publicUrl);
      toast.success("Avatar updated! Looking retro 🟧");
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleUseOriginal = async () => {
    if (!avatarFile || !user) return;
    setShowPixelGen(false);
    setUploadingAvatar(true);
    try {
      const ext = avatarFile.name.split(".").pop() || "jpg";
      const path = `avatars/${user.id}-${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("avatars")
        .upload(path, avatarFile, { contentType: avatarFile.type, upsert: true });
      if (uploadErr) throw uploadErr;
      
      const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
      const publicUrl = urlData.publicUrl;
      
      const { error: updateErr } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", user.id);
      if (updateErr) throw updateErr;
      
      setAvatarUrl(publicUrl);
      toast.success("Avatar updated!");
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploadingAvatar(false);
      setAvatarFile(null);
    }
  };

  // Password
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Feedback
  const [feedbackCategory, setFeedbackCategory] = useState<FeedbackCategory>("general");
  const [feedbackText, setFeedbackText] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSavingProfile(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName.trim() })
        .eq("id", user.id);
      if (error) throw error;
      toast.success("Profile updated");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    setSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast.success("Password updated");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleFeedback = async () => {
    if (!feedbackText.trim() || !user) return;
    setSubmittingFeedback(true);
    try {
      const { error } = await supabase
        .from("user_feedback")
        .insert({
          user_id: user.id,
          feedback_type: feedbackCategory,
          comment: feedbackText.trim(),
          page_url: "/settings",
        } as any);
      if (error) throw error;
      toast.success("Thanks for the feedback! 🧡");
      setFeedbackText("");
      setFeedbackCategory("general");
    } catch {
      toast.error("Failed to submit");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const themes = [
    { key: "light", label: "Light" },
    { key: "dark", label: "Dark" },
    { key: "retro", label: "Retro" },
    { key: "terminal", label: "Terminal" },
    { key: "calm", label: "Calm" },
  ];

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8 space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-pixel text-2xl md:text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your account, theme, and preferences</p>
      </motion.div>

      {/* Profile */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <PixelRobot size={18} />
          <h2 className="font-pixel text-lg font-bold text-foreground">Profile</h2>
        </div>
        
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="w-20 h-20 rounded-xl overflow-hidden border-2 border-border bg-secondary flex items-center justify-center"
                 style={{ imageRendering: avatarUrl ? "pixelated" : "auto" }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" style={{ imageRendering: "pixelated" }} />
              ) : (
                <PixelRobot size={32} />
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute inset-0 rounded-xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            >
              {uploadingAvatar ? (
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              ) : (
                <Camera className="w-5 h-5 text-white" />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarFileChange}
              className="hidden"
            />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">Profile Photo</p>
            <p className="text-xs text-muted-foreground">Upload a pic, we'll pixelate it into retro 8-bit art</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="text-xs text-accent hover:underline mt-1"
            >
              {uploadingAvatar ? "Uploading..." : "Change photo"}
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">Email</label>
          <Input value={user?.email || ""} disabled className="opacity-60" />
        </div>
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">Display Name</label>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
        </div>
        <Button onClick={handleSaveProfile} disabled={savingProfile} className="bg-accent hover:bg-accent/90 text-white">
          {savingProfile ? "Saving..." : "Save Profile"}
        </Button>
      </section>

      {/* Theme */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <PixelStar size={18} />
          <h2 className="font-pixel text-lg font-bold text-foreground">Theme</h2>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {themes.map((t) => (
            <button
              key={t.key}
              onClick={() => setTheme(t.key as any)}
              className={`py-2 px-3 rounded-lg text-xs font-bold border-2 transition-all ${
                theme === t.key
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border text-muted-foreground hover:border-accent/50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {/* Password */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <PixelKey size={18} />
          <h2 className="font-pixel text-lg font-bold text-foreground">Change Password</h2>
        </div>
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">New Password</label>
          <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" />
        </div>
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">Confirm Password</label>
          <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" />
        </div>
        <Button onClick={handleChangePassword} disabled={savingPassword || !newPassword} className="bg-accent hover:bg-accent/90 text-white">
          {savingPassword ? "Updating..." : "Update Password"}
        </Button>
      </section>

      {/* Feedback */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <PixelCompass size={18} />
          <h2 className="font-pixel text-lg font-bold text-foreground">Send Feedback</h2>
        </div>
        <Select value={feedbackCategory} onValueChange={(v) => setFeedbackCategory(v as FeedbackCategory)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bug"><div className="flex items-center gap-2"><Bug className="h-4 w-4 text-red-500" />Bug Report</div></SelectItem>
            <SelectItem value="feature"><div className="flex items-center gap-2"><Lightbulb className="h-4 w-4 text-yellow-500" />Feature Request</div></SelectItem>
            <SelectItem value="general"><div className="flex items-center gap-2"><MessageCircle className="h-4 w-4 text-blue-500" />General</div></SelectItem>
          </SelectContent>
        </Select>
        <Textarea
          value={feedbackText}
          onChange={(e) => setFeedbackText(e.target.value)}
          placeholder="Tell us what's on your mind..."
          rows={4}
          className="resize-none"
        />
        <Button onClick={handleFeedback} disabled={submittingFeedback || !feedbackText.trim()} className="bg-accent hover:bg-accent/90 text-white">
          {submittingFeedback ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Sending...</> : "Send Feedback"}
        </Button>
      </section>

      {/* Legal & Records */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-accent" />
          <h2 className="font-pixel text-lg font-bold text-foreground">Legal & Records</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          View your signed master agreements, task orders, and trust records.
        </p>
        <Link to="/legal-records">
          <Button variant="outline" className="w-full">
            Open Legal & Records
          </Button>
        </Link>
      </section>

      {/* Sign Out */}
      <section className="editorial-card p-5">
        <Button variant="outline" onClick={signOut} className="w-full text-red-500 border-red-500/30 hover:bg-red-500/10">
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </section>

      {/* Pixel Avatar Generator, rendered via portal to escape overflow containers */}
      {showPixelGen && avatarFile && createPortal(
        <PixelAvatarGenerator
          file={avatarFile}
          onSelect={uploadAvatar}
          onCancel={handleUseOriginal}
        />,
        document.body
      )}
    </div>
  );
}
