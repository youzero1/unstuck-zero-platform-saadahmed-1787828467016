import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";

export type CreditCode = {
  id: string;
  code: string;
  label: string | null;
  credits: number;
  max_uses: number;
  uses: number;
  ambassador_id: string | null;
  event_id: string | null;
  note: string | null;
  expires_at: string | null;
  status: string;
  created_at: string;
  ambassador_events?: { title: string; slug: string } | null;
  ambassadors?: { display_name: string; handle: string } | null;
};

export type AmbassadorCreditBalance = {
  ambassador_id: string;
  display_name: string;
  handle: string;
  credits_granted: number;
  credits_used: number;
};

export type AmbassadorCreditGrant = {
  id: string;
  ambassador_id: string;
  credits: number;
  note: string | null;
  expires_at: string | null;
  revoked_at: string | null;
  created_at: string;
};

/** True when a code can still be claimed right now. */
export function isCodeLive(code: CreditCode) {
  if (code.status !== "active") return false;
  if (code.expires_at && new Date(code.expires_at) <= new Date()) return false;
  return code.uses < code.max_uses;
}

/** Every credit code the signed-in person is allowed to see (admins see all). */
export function useCreditCodes(eventId?: string) {
  return useQuery({
    queryKey: ["credit-codes", eventId ?? "all"],
    queryFn: async () => {
      let q = supabase
        .from("credit_codes" as any)
        .select("*, ambassador_events(title, slug), ambassadors(display_name, handle)")
        .order("created_at", { ascending: false });
      if (eventId) q = q.eq("event_id", eventId);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as unknown as CreditCode[];
    },
  });
}

/** Granted vs used credits per ambassador. */
export function useAmbassadorCreditBalances() {
  return useQuery({
    queryKey: ["ambassador-credit-balances"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_credit_balances" as any)
        .select("*")
        .order("display_name");
      if (error) throw error;
      return (data ?? []) as unknown as AmbassadorCreditBalance[];
    },
  });
}

/** The individual credit allocations behind those totals. */
export function useAmbassadorCreditGrants(ambassadorId?: string) {
  return useQuery({
    queryKey: ["ambassador-credit-grants", ambassadorId ?? "all"],
    queryFn: async () => {
      let q = supabase
        .from("ambassador_credit_grants" as any)
        .select("*")
        .order("created_at", { ascending: false });
      if (ambassadorId) q = q.eq("ambassador_id", ambassadorId);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as unknown as AmbassadorCreditGrant[];
    },
  });
}

function useCreditInvalidation() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ["credit-codes"] });
    qc.invalidateQueries({ queryKey: ["ambassador-credit-balances"] });
    qc.invalidateQueries({ queryKey: ["ambassador-credit-grants"] });
  };
}

export function useCreateCreditCode() {
  const invalidate = useCreditInvalidation();
  return useMutation({
    mutationFn: async (input: {
      credits: number;
      maxUses: number;
      label?: string;
      ambassadorId?: string | null;
      eventId?: string | null;
      expiresAt?: string | null;
      note?: string | null;
      code?: string | null;
    }) => {
      const { data, error } = await supabase.rpc("admin_create_credit_code" as any, {
        _credits: input.credits,
        _max_uses: input.maxUses,
        _label: input.label ?? null,
        _ambassador_id: input.ambassadorId ?? null,
        _event_id: input.eventId ?? null,
        _expires_at: input.expiresAt ?? null,
        _note: input.note ?? null,
        _code: input.code ?? null,
      });
      if (error) throw error;
      return data as unknown as CreditCode;
    },
    onSuccess: invalidate,
  });
}

export function useExpireCreditCode() {
  const invalidate = useCreditInvalidation();
  return useMutation({
    mutationFn: async (codeId: string) => {
      const { error } = await supabase.rpc("admin_expire_credit_code" as any, { _code_id: codeId });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useGrantAmbassadorCredits() {
  const invalidate = useCreditInvalidation();
  return useMutation({
    mutationFn: async (input: {
      ambassadorId: string;
      credits: number;
      note?: string | null;
      expiresAt?: string | null;
    }) => {
      const { error } = await supabase.rpc("admin_grant_ambassador_credits" as any, {
        _ambassador_id: input.ambassadorId,
        _credits: input.credits,
        _note: input.note ?? null,
        _expires_at: input.expiresAt ?? null,
      });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useExpireAmbassadorGrant() {
  const invalidate = useCreditInvalidation();
  return useMutation({
    mutationFn: async (grantId: string) => {
      const { error } = await supabase.rpc("admin_expire_ambassador_grant" as any, { _grant_id: grantId });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

/** Claim a code and add the credits to your own balance. */
export function useRedeemCreditCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (code: string) => {
      const { data, error } = await supabase.rpc("redeem_credit_code" as any, { p_code: code });
      if (error) throw error;
      return Number(data ?? 0);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subscription"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
      qc.invalidateQueries({ queryKey: ["credit-codes"] });
    },
  });
}
