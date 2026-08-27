import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import {
  MASTER_VERSION,
  masterAgreementHash,
  masterClauseVersions,
  type MasterAudience,
} from "@/lib/legal/master";

export interface MasterAgreementRow {
  id: string;
  audience: MasterAudience;
  version: string;
  title: string;
  body: string;
  clause_versions: string[] | null;
  body_hash: string;
  effective_at: string;
  active: boolean;
}

export interface MasterAcceptanceRow {
  id: string;
  user_id: string;
  master_agreement_id: string;
  audience: string;
  version: string;
  terms_hash: string;
  signer_name: string | null;
  accepted_at: string;
}

/** The master agreement currently in force for this audience. */
export function useActiveMasterAgreement(audience: MasterAudience) {
  return useQuery({
    queryKey: ["master-agreement", audience],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("master_agreements" as any)
        .select("*")
        .eq("audience", audience)
        .eq("active", true)
        .order("effective_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as MasterAgreementRow) ?? null;
    },
  });
}

/** This user's acceptance of the current master agreement, if any. */
export function useMyMasterAcceptance(audience: MasterAudience) {
  const { user } = useAuth();
  const agreement = useActiveMasterAgreement(audience);
  const agreementId = agreement.data?.id ?? null;

  const acceptance = useQuery({
    queryKey: ["master-acceptance", user?.id, agreementId],
    enabled: !!user && !!agreementId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("master_agreement_acceptances" as any)
        .select("*")
        .eq("user_id", user!.id)
        .eq("master_agreement_id", agreementId!)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as MasterAcceptanceRow) ?? null;
    },
  });

  return {
    agreement: agreement.data ?? null,
    acceptance: acceptance.data ?? null,
    signed: !!acceptance.data,
    loading: agreement.isLoading || (!!agreementId && acceptance.isLoading),
  };
}

interface AcceptInput {
  audience: MasterAudience;
  agreementId: string;
  version?: string;
  signerName: string;
  acknowledgements?: Record<string, string>;
}

export function useAcceptMasterAgreement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: AcceptInput) => {
      if (!user) throw new Error("You must be signed in to sign the master agreement.");
      const version = input.version ?? MASTER_VERSION;
      const hash = await masterAgreementHash(input.audience, version);

      const { error } = await supabase.from("master_agreement_acceptances" as any).insert({
        user_id: user.id,
        master_agreement_id: input.agreementId,
        audience: input.audience,
        version,
        terms_hash: hash,
        signer_name: input.signerName.trim(),
        user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
        acknowledgements: {
          ...(input.acknowledgements ?? {}),
          clause_versions: masterClauseVersions(input.audience).join(","),
        },

      } as any);

      // 23505 = already accepted, which is a success from the user's point of view.
      if (error && error.code !== "23505") throw error;
      return hash;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["master-acceptance"] });
    },
  });
}
