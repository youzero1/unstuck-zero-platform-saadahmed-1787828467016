import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { trustLogEvent } from "@/lib/trustLogEvent.functions";
import { useAuth } from "@/contexts/AuthContext";
import { termsHash, DEFAULT_NDA_TEXT, DEFAULT_IP_TEXT } from "@/lib/trust";
import { clauseVersions } from "@/lib/legal/clauses";
import { masterClauseVersions } from "@/lib/legal/master";


export interface WorkPack {
  id: string;
  session_id: string;
  client_id: string;
  developer_id: string | null;
  title: string;
  scope: string;
  budget_cents: number;
  acceptance_criteria: string;
  nda_text: string;
  ip_assignment_text: string;
  terms_hash: string;
  clause_versions?: string[] | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface WorkPackAcceptance {
  id: string;
  work_pack_id: string;
  party_id: string;
  party_role: string;
  terms_hash: string;
  accepted_at: string;
  signer_name?: string | null;
  clause_versions?: string[] | null;
  user_agent?: string | null;
  acknowledgements?: Record<string, string> | null;
}

export function useWorkPack(sessionId: string | null) {
  return useQuery({
    queryKey: ["work-pack", sessionId],
    enabled: !!sessionId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("work_packs")
        .select("*")
        .eq("session_id", sessionId)
        .maybeSingle();
      if (error) throw error;
      return (data as WorkPack) ?? null;
    },
  });
}

export function useWorkPackAcceptances(workPackId: string | null) {
  return useQuery({
    queryKey: ["work-pack-acceptances", workPackId],
    enabled: !!workPackId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("work_pack_acceptances")
        .select("*")
        .eq("work_pack_id", workPackId)
        .order("accepted_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as WorkPackAcceptance[];
    },
  });
}

interface CreateWorkPackInput {
  sessionId: string;
  clientId?: string;
  developerId?: string | null;
  title?: string;
  scope: string;
  budgetCents: number;
  acceptanceCriteria: string;
  /** Master agreement this task order runs under. */
  masterAgreementId?: string | null;
  masterVersion?: string | null;
  /** Custom, job-specific terms. Only set when this job overrides the master. */
  customNdaText?: string | null;
  customIpText?: string | null;
}

export function useCreateWorkPack() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateWorkPackInput) => {
      if (!user) throw new Error("You must be signed in to start a work pack.");

      const usesMaster = !!input.masterAgreementId;
      const versions = usesMaster ? masterClauseVersions() : clauseVersions();
      const terms = {
        scope: input.scope,
        budget_cents: input.budgetCents,
        acceptance_criteria: input.acceptanceCriteria,
        // Under a master agreement the clause text lives in the signed master,
        // so the task order only carries custom overrides when there are any.
        nda_text: usesMaster ? input.customNdaText ?? null : DEFAULT_NDA_TEXT,
        ip_assignment_text: usesMaster ? input.customIpText ?? null : DEFAULT_IP_TEXT,
      };
      const hash = await termsHash({
        ...terms,
        clause_versions: versions,
        master_version: input.masterVersion ?? null,
      });

      const { data, error } = await supabase
        .from("work_packs")
        .insert({
          session_id: input.sessionId,
          client_id: input.clientId ?? user.id,
          developer_id: input.developerId ?? (input.clientId && input.clientId !== user.id ? user.id : null),
          title: input.title ?? "Summon Session Work Pack",
          ...terms,
          master_agreement_id: input.masterAgreementId ?? null,
          master_version: input.masterVersion ?? null,
          clause_versions: versions,
          terms_hash: hash,
          status: "pending_acceptance",
        } as any)
        .select("*")
        .single();

      if (error) throw error;
      return data as WorkPack;
    },

    onSuccess: (pack) => {
      queryClient.invalidateQueries({ queryKey: ["work-pack", pack.session_id] });
    },
  });
}

export interface AcceptanceEvidence {
  signerName: string;
  /** clause id -> ISO timestamp when the signer acknowledged it */
  acknowledgements: Record<string, string>;
}

export interface AcceptWorkPackInput {
  pack: WorkPack;
  evidence?: AcceptanceEvidence;
}

export function useAcceptWorkPack() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ pack, evidence }: AcceptWorkPackInput) => {
      if (!user) throw new Error("You must be signed in to accept.");
      const role = pack.client_id === user.id ? "client" : "developer";
      const versions = pack.clause_versions?.length ? pack.clause_versions : clauseVersions();

      const { error } = await supabase.from("work_pack_acceptances").insert({
        work_pack_id: pack.id,
        party_id: user.id,
        party_role: role,
        terms_hash: pack.terms_hash,
        signer_name: evidence?.signerName ?? null,
        clause_versions: versions,
        user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
        acknowledgements: evidence?.acknowledgements ?? {},
      });
      if (error && error.code !== "23505") throw error;

      // Record the acceptance on the tamper-evident work record.
      await trustLogEvent({
        data: {
          session_id: pack.session_id,
          event_type: "work_pack_accepted",
          payload: {
            party_role: role,
            terms_hash: pack.terms_hash,
            signer_name: evidence?.signerName ?? null,
            clause_versions: versions,
            acknowledgements: evidence?.acknowledgements ?? {},
          },
        },
      });

      return role;
    },
    onSuccess: (_role, { pack }) => {
      queryClient.invalidateQueries({ queryKey: ["work-pack-acceptances", pack.id] });
      queryClient.invalidateQueries({ queryKey: ["audit-events", pack.session_id] });
    },
  });
}
