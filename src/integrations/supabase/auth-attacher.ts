import { createMiddleware } from "@tanstack/react-start";

/**
 * Function middleware that attaches the current Supabase session's access
 * token as an Authorization header on every server-function RPC, so
 * server-side handlers can build a user-scoped Supabase client.
 *
 * The Supabase client is imported dynamically inside the client hook —
 * this file is imported by src/start.ts, which also runs on the server
 * worker, and the browser client must not be constructed at module scope.
 */
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    let headers: Record<string, string> = {};
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (token) {
        headers = { Authorization: `Bearer ${token}` };
      }
    } catch {
      // No session available (signed out or SSR) — send the call without auth.
    }
    return next({ headers });
  },
);
