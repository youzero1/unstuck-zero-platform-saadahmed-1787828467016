import { useEffect } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { redeemAccessCode } from "@/lib/earlyAccess.functions";

/**
 * Someone can enter an access code and then sign up with Google or GitHub.
 * The code is parked in sessionStorage while they are away, and applied here
 * once they land back inside the app with a session.
 */
export function RedeemPendingCode() {
  const { user, refreshProfile } = useAuth();

  useEffect(() => {
    if (!user) return;
    const code = sessionStorage.getItem("summon_access_code");
    if (!code) return;
    sessionStorage.removeItem("summon_access_code");
    redeemAccessCode({ data: { code } })
      .then((res) => {
        if (res.ok) {
          toast.success("Access code applied. Welcome in.");
          void refreshProfile();
        }
      })
      .catch(() => {
        /* non-blocking */
      });
  }, [user, refreshProfile]);

  return null;
}

export default RedeemPendingCode;
