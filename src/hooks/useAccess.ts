import { useAuth } from "@/contexts/AuthContext";

export type AccessStatus = "pending" | "approved" | "denied";

/**
 * Early access state for the signed in person. Everyone can create an account
 * and look around, but paid or live actions stay locked until an admin approves.
 */
export function useAccess() {
  const { profile, loading } = useAuth();

  const role = (profile?.["role"] as string | undefined) ?? "user";
  const status = ((profile?.["access_status"] as string | undefined) ?? "approved") as AccessStatus;

  const approved = role === "admin" || status === "approved";

  return {
    loading,
    status,
    approved,
    pending: !approved && status !== "denied",
    denied: status === "denied",
    requestedAt: (profile?.["access_requested_at"] as string | null) ?? null,
  };
}
