import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { toast } from "sonner";

export interface Subscription {
  id: string;
  user_id: string;
  plan: "free" | "pro" | "team" | "enterprise";
  credits_monthly: number;
  credits_remaining: number;
  byok_enabled: boolean;
  anthropic_key_encrypted: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  current_period_start: string;
  current_period_end: string;
  status: "active" | "cancelled" | "past_due";
  created_at: string;
}

export interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: string;
  reference_id: string | null;
  description: string | null;
  created_at: string;
}

export interface DevEarning {
  id: string;
  developer_id: string;
  help_request_id: string | null;
  credits_earned: number;
  platform_fee_credits: number;
  status: string;
  created_at: string;
}

export function useSubscription() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["subscription", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      // Return default free sub if none exists
      if (!data) {
        return {
          plan: "free" as const,
          credits_monthly: 50,
          credits_remaining: 50,
          byok_enabled: false,
          anthropic_key_encrypted: null,
          status: "active" as const,
        } as Partial<Subscription>;
      }
      return data as Subscription;
    },
    enabled: !!user,
  });
}

export function useCreditBalance() {
  const { data: sub } = useSubscription();
  const { data: profile } = useProfile();
  // profiles.credits is the source of truth for the balance shown across the app
  const profileCredits = (profile as any)?.credits;
  if (typeof profileCredits === "number") return profileCredits;
  return sub?.credits_remaining ?? 0;
}

export function useCreditTransactions() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["credit-transactions", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("credit_transactions")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as CreditTransaction[];
    },
    enabled: !!user,
  });
}

export function usePurchaseCredits() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (_packageId: string) => {
      toast.info("Stripe integration coming soon! Credits will be added when payment is connected.");
      // Mock: in production this would create a Stripe checkout session
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subscription"] });
      qc.invalidateQueries({ queryKey: ["credit-transactions"] });
    },
  });
}

export function useDevEarnings() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["dev-earnings", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dev_earnings")
        .select("*")
        .eq("developer_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as DevEarning[];
    },
    enabled: !!user,
  });
}

export function useUpdateBYOK() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ key, enabled }: { key?: string; enabled: boolean }) => {
      const { error } = await supabase
        .from("subscriptions")
        .upsert({
          user_id: user!.id,
          byok_enabled: enabled,
          anthropic_key_encrypted: key || null,
        }, { onConflict: "user_id" });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subscription"] });
    },
  });
}
