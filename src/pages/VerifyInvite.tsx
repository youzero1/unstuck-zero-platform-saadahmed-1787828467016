import { useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import PixelMascot from "@/components/PixelMascot";
import { PixelKey } from "@/components/PixelIcons";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabaseClient";

export default function VerifyInvite() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error("Please enter an invite code");
      return;
    }
    setLoading(true);

    try {
      // Check if invite code is valid
      const { data: invite, error: invErr } = await supabase
        .from("invite_codes")
        .select("*")
        .eq("code", code.trim().toUpperCase())
        .single();

      if (invErr || !invite) {
        toast.error("Invalid invite code");
        setLoading(false);
        return;
      }

      if (invite.max_uses && invite.current_uses >= invite.max_uses) {
        toast.error("This invite code has reached its limit");
        setLoading(false);
        return;
      }

      // Consume the invite code
      await supabase.rpc("increment_invite_use", { invite_code: code.trim().toUpperCase() });

      // Mark profile as verified
      await supabase
        .from("profiles")
        .update({ invite_verified: true })
        .eq("id", user?.id);

      await refreshProfile();
      toast.success("Welcome to SUMMON! 🚀");
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinWaitlist = () => {
    // Sign out and redirect to waitlist
    signOut();
    navigate("/waitlist");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <span className="font-logo text-2xl font-bold text-foreground">SUMMON</span>
          <p className="text-muted-foreground mt-2">Private Beta</p>
        </div>
        <div className="editorial-card p-6 sm:p-8 space-y-6">
          <div className="flex justify-center">
            <PixelMascot size="sm" mood="happy" />
          </div>
          <div className="text-center">
            <h2 className="font-pixel text-lg font-bold mb-2">Enter Invite Code</h2>
            <p className="text-sm text-muted-foreground">
              SUMMON is in private beta. Enter your invite code to access the platform.
            </p>
          </div>
          <form onSubmit={handleVerify} className="space-y-4">
            <div className="relative">
              <PixelKey size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="SUMMON-XXXX"
                className="rounded-xl py-3 pl-10 pr-4 text-center font-mono uppercase tracking-wider"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                disabled={loading}
                autoFocus
              />
            </div>
            <Button
              type="submit"
              disabled={loading || !code.trim()}
              className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...</>
              ) : (
                "Enter SUMMON"
              )}
            </Button>
          </form>
          <div className="text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Don't have an invite code?
            </p>
            <Button variant="ghost" size="sm" className="text-accent" onClick={handleJoinWaitlist}>
              Join the Waitlist
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
