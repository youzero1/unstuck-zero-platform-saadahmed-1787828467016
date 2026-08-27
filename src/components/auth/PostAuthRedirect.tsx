import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "@/lib/router-compat";

export const POST_AUTH_KEY = "summon_post_auth_redirect";

/**
 * Reads and clears the parked destination. Sign in and sign up call this so a
 * person who started an application lands back on that form instead of the app.
 */
export function takePostAuthRedirect(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const target = sessionStorage.getItem(POST_AUTH_KEY);
    if (target) sessionStorage.removeItem(POST_AUTH_KEY);
    return target && target.startsWith("/") ? target : null;
  } catch {
    return null;
  }
}

/**
 * People can start on a page like the ambassador application, sign in with
 * Google or GitHub, and then come back. We park where they were going and
 * send them straight back there once the session exists.
 */
export function PostAuthRedirect() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || typeof window === "undefined") return;
    let target: string | null = null;
    try {
      target = sessionStorage.getItem(POST_AUTH_KEY);
      if (target) sessionStorage.removeItem(POST_AUTH_KEY);
    } catch {
      return;
    }
    if (!target || !target.startsWith("/")) return;
    if (window.location.pathname === target) return;
    navigate(target);
  }, [user, navigate]);

  return null;
}

export default PostAuthRedirect;
