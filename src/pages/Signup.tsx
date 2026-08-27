import { useEffect, useState } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { takePostAuthRedirect } from "@/components/auth/PostAuthRedirect";
import { motion } from "framer-motion";
import { ArrowLeft, Github, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import PixelMascot from "@/components/PixelMascot";
import { useAuth } from "@/contexts/AuthContext";
import { validateInviteCode } from "@/lib/inviteCode.functions";
import { redeemAccessCode } from "@/lib/earlyAccess.functions";

export default function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const { signUp, signInWithGoogle, signInWithGitHub } = useAuth();
  const navigate = useNavigate();

  // Invite links carry the email and access code in the URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("code");
    const e = params.get("email");
    if (c) setInviteCode(c.toUpperCase());
    if (e) setEmail(e);
  }, []);

  // A code is optional. With one you are let straight in, without one you get
  // an account right away and wait for approval.
  const checkCode = async () => {
    if (!inviteCode.trim()) return true;
    const result = await validateInviteCode({
      data: { code: inviteCode, audience: "builder" },
    });
    if (!result.valid) {
      toast.error(result.reason || "That code isn't valid");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Please fill in all fields"); return; }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setLoading(true);
    if (!(await checkCode())) { setLoading(false); return; }
    const { error } = await signUp(email, password, fullName);
    if (!error && inviteCode.trim()) {
      try {
        await redeemAccessCode({ data: { code: inviteCode } });
      } catch {
        /* non-blocking */
      }
    }
    setLoading(false);
    if (error) {
      if (error.message?.includes("already registered")) {
        toast.error("This email is already registered. Try logging in instead.");
      } else {
        toast.error(error.message);
      }
    } else if (inviteCode.trim()) {
      toast.success("Account created. Welcome in.");
      navigate(takePostAuthRedirect() ?? "/builder");
    } else {
      toast.success("Account created. You are on the early access list.");
      navigate(takePostAuthRedirect() ?? "/dashboard");
    }
  };

  const handleSocial = async (provider: 'google' | 'github') => {
    setSocialLoading(provider);
    if (!(await checkCode())) { setSocialLoading(null); return; }
    try {
      if (inviteCode.trim()) sessionStorage.setItem("summon_access_code", inviteCode.trim());
      if (provider === 'google') await signInWithGoogle();
      else await signInWithGitHub();
    } catch {
      setSocialLoading(null);
      toast.error("Failed to start OAuth flow");
    }
  };

  const isDisabled = loading || !!socialLoading;


  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="w-full max-w-sm">
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <div className="text-center mb-8">

          <Link to="/" className="font-logo text-2xl font-bold text-foreground">SUMMON</Link>
          <p className="text-muted-foreground mt-2">Create your account</p>
        </div>
        <div className="editorial-card p-6 sm:p-8 space-y-6">
          <div className="hidden sm:flex justify-center mb-2">
            <PixelMascot size="sm" mood="happy" />
          </div>

          <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 space-y-3">
            <div>
              <p className="font-pixel text-sm font-bold text-foreground">Have an access code?</p>
              <p className="mt-1 text-xs text-muted-foreground">
                A code lets you start building right away. Without one you still get an account
                today and join the early access list.
              </p>
            </div>
            <Input
              placeholder="Access code (optional)"
              className="rounded-xl py-3 px-5 uppercase"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              disabled={isDisabled}
            />
            <p className="text-xs text-muted-foreground">
              No code? Leave this blank. You can look around the whole app while your request is
              reviewed.
            </p>
          </div>


          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="w-full rounded-xl" disabled={isDisabled} onClick={() => handleSocial('github')}>
              {socialLoading === 'github' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Github className="w-4 h-4 mr-2" />} GitHub
            </Button>
            <Button variant="outline" className="w-full rounded-xl" disabled={isDisabled} onClick={() => handleSocial('google')}>
              {socialLoading === 'google' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : (
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              )} Google
            </Button>
          </div>
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs"><span className="bg-card px-2 text-muted-foreground">or</span></div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="font-medium">Full Name</Label>
              <Input placeholder="Jane Doe" className="rounded-xl py-3 px-5" value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={isDisabled} />
            </div>
            <div className="space-y-2">
              <Label className="font-medium">Email</Label>
              <Input type="email" placeholder="you@example.com" className="rounded-xl py-3 px-5" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isDisabled} />
            </div>
            <div className="space-y-2">
              <Label className="font-medium">Password</Label>
              <Input type="password" placeholder="••••••••" className="rounded-xl py-3 px-5" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isDisabled} />
              <p className="text-xs text-muted-foreground">At least 6 characters</p>
            </div>
            <Button type="submit" disabled={isDisabled} className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90">
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...</> : "Create Account"}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground">Already have an account? <Link to="/login" className="text-accent font-medium hover:underline">Log in</Link></p>
        </div>
      </motion.div>
    </div>
  );
}
