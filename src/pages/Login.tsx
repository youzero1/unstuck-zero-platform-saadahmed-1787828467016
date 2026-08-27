import { useState } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { takePostAuthRedirect } from "@/components/auth/PostAuthRedirect";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import PixelMascot from "@/components/PixelMascot";
import { useAuth } from "@/contexts/AuthContext";


export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [confirmHelpVisible, setConfirmHelpVisible] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { signIn, signInWithGoogle, resetPassword, resendConfirmation } = useAuth();
  const navigate = useNavigate();

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      setGoogleLoading(false);
      toast.error(error instanceof Error ? error.message : "Google sign-in failed");
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      setConfirmHelpVisible(true);
      toast.error(error.message === "Invalid login credentials" ? "Invalid email or password" : error.message);
    } else {
      setConfirmHelpVisible(false);
      navigate(takePostAuthRedirect() ?? "/builder");
    }
  };

  const handleResendConfirmation = async () => {
    if (!email) {
      toast.error("Enter your email address first");
      return;
    }
    setResendLoading(true);
    const { error } = await resendConfirmation(email);
    setResendLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Confirmation email sent. Open it, then log in again.");
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Enter your email address");
      return;
    }
    setResetLoading(true);
    const { error } = await resetPassword(email);
    setResetLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Password reset link sent! Check your email.");
      setForgotMode(false);
    }
  };

  const isDisabled = loading;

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
          <p className="text-muted-foreground mt-2">{forgotMode ? "Reset your password" : "Welcome back"}</p>
        </div>

        <div className="editorial-card p-6 sm:p-8 space-y-6">
          <div className="hidden sm:flex justify-center mb-2">
            <PixelMascot size="sm" mood="waving" />
          </div>

          {forgotMode ? (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-2">
                <Label className="font-medium">Email</Label>
                <Input type="email" placeholder="you@example.com" className="rounded-xl py-3 px-5" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <Button type="submit" disabled={resetLoading} className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90">
                {resetLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...</> : "Send Reset Link"}
              </Button>
              <button type="button" onClick={() => setForgotMode(false)} className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                ← Back to login
              </button>
            </form>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label className="font-medium">Email</Label>
                  <Input type="email" placeholder="you@example.com" className="rounded-xl py-3 px-5" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isDisabled} />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="font-medium">Password</Label>
                    <button type="button" onClick={() => setForgotMode(true)} className="text-xs text-muted-foreground hover:text-accent transition-colors">
                      Forgot password?
                    </button>
                  </div>
                  <Input type="password" placeholder="••••••••" className="rounded-xl py-3 px-5" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isDisabled} />
                </div>
                <Button type="submit" disabled={isDisabled} className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90">
                  {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Logging in...</> : "Log in"}
                </Button>
              </form>
              {confirmHelpVisible && (
                <div className="rounded-xl border border-border bg-muted/30 p-3 text-center text-sm text-muted-foreground">
                  New account? Confirm your email before logging in.
                  <button type="button" onClick={handleResendConfirmation} disabled={resendLoading} className="mt-2 block w-full text-accent font-medium hover:underline disabled:opacity-60">
                    {resendLoading ? "Sending confirmation..." : "Resend confirmation email"}
                  </button>
                </div>
              )}
              <div className="space-y-3 border-t border-border pt-5">
                <p className="text-center text-sm text-muted-foreground">Or continue with</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGoogle}
                  disabled={googleLoading}
                  className="w-full rounded-full"
                >
                  {googleLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Connecting...</> : "Continue with Google"}
                </Button>
              </div>
              <div className="space-y-3 border-t border-border pt-5">
                <p className="text-center text-sm text-muted-foreground">New to SUMMON?</p>
                <Button
                  asChild
                  variant="outline"
                  className="w-full rounded-full border-accent/60 text-accent hover:bg-accent/10"
                >
                  <Link to="/signup">Join SUMMON, Create your account</Link>
                </Button>
              </div>


            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
