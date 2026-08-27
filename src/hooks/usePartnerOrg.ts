import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";

export type PartnerOrgType = "university" | "government" | "accelerator" | "agency";
export type FundingModel = "pooled" | "allocated" | "self";

export interface PartnerOrg {
  id: string;
  name: string;
  slug: string;
  org_type: PartnerOrgType;
  contact_email: string | null;
  website: string | null;
  status: string;
  funding_model: FundingModel;
  credit_pool: number;
  credits_spent: number;
  per_member_cap: number | null;
  created_by: string | null;
  created_at: string;
}

export interface PartnerMember {
  id: string;
  org_id: string;
  user_id: string;
  member_role: "admin" | "member";
  credit_cap: number | null;
  credits_used: number;
  status: "invited" | "active" | "suspended" | "removed";
  created_at: string;
}

export interface PartnerCohort {
  id: string;
  org_id: string;
  name: string;
  code: string;
  seat_limit: number | null;
  seats_used: number;
  member_credit_grant: number;
  starts_at: string | null;
  ends_at: string | null;
  active: boolean;
  created_at: string;
}

const table = (name: string) => supabase.from(name as any);

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export function randomCohortCode(orgName: string) {
  const base = slugify(orgName).replace(/-/g, "").slice(0, 6).toUpperCase() || "SUMMON";
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${base}-${suffix}`;
}

/** The partner organisation this user belongs to, with their membership row. */
export function useMyPartnerOrg() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["partner-org", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: membership, error } = await table("partner_members")
        .select("*")
        .eq("user_id", user!.id)
        .neq("status", "removed")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      if (!membership) return { org: null, membership: null } as { org: PartnerOrg | null; membership: PartnerMember | null };

      const { data: org, error: orgError } = await table("partner_orgs")
        .select("*")
        .eq("id", (membership as any).org_id)
        .maybeSingle();
      if (orgError) throw orgError;

      return {
        org: (org as unknown as PartnerOrg) ?? null,
        membership: membership as unknown as PartnerMember,
      };
    },
  });
}

export function usePartnerRoster(orgId: string | null) {
  return useQuery({
    queryKey: ["partner-roster", orgId],
    enabled: !!orgId,
    queryFn: async () => {
      const { data, error } = await table("partner_members")
        .select("*")
        .eq("org_id", orgId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data || []) as unknown as PartnerMember[];
    },
  });
}

export function usePartnerCohorts(orgId: string | null) {
  return useQuery({
    queryKey: ["partner-cohorts", orgId],
    enabled: !!orgId,
    queryFn: async () => {
      const { data, error } = await table("partner_cohorts")
        .select("*")
        .eq("org_id", orgId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as PartnerCohort[];
    },
  });
}

export function useCreatePartnerOrg() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      name: string;
      orgType: PartnerOrgType;
      contactEmail?: string;
      website?: string;
      fundingModel: FundingModel;
      perMemberCap?: number | null;
    }) => {
      if (!user) throw new Error("You must be signed in.");
      const slug = `${slugify(input.name)}-${Math.random().toString(36).slice(2, 6)}`;

      const { data, error } = await table("partner_orgs")
        .insert({
          name: input.name.trim(),
          slug,
          org_type: input.orgType,
          contact_email: input.contactEmail?.trim() || null,
          website: input.website?.trim() || null,
          funding_model: input.fundingModel,
          per_member_cap: input.perMemberCap ?? null,
          created_by: user.id,
        } as any)
        .select()
        .single();
      if (error) throw error;

      const org = data as unknown as PartnerOrg;
      const { error: memberError } = await table("partner_members").insert({
        org_id: org.id,
        user_id: user.id,
        member_role: "admin",
        status: "active",
      } as any);
      if (memberError) throw memberError;

      return org;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partner-org"] }),
  });
}

export function useUpdatePartnerOrg(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<Pick<PartnerOrg, "funding_model" | "credit_pool" | "per_member_cap" | "contact_email" | "website" | "name">>) => {
      if (!orgId) throw new Error("No organisation selected.");
      const { error } = await table("partner_orgs").update(patch as any).eq("id", orgId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partner-org"] }),
  });
}

export function useUpdatePartnerMember(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { memberId: string; credit_cap?: number | null; member_role?: "admin" | "member"; status?: "invited" | "active" | "suspended" | "removed" }) => {
      const { memberId, ...patch } = input;
      const { error } = await table("partner_members").update(patch as any).eq("id", memberId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partner-roster", orgId] }),
  });
}

export function useCreateCohort(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name: string; code: string; seatLimit?: number | null; grant?: number; endsAt?: string | null }) => {
      if (!orgId) throw new Error("No organisation selected.");
      const { error } = await table("partner_cohorts").insert({
        org_id: orgId,
        name: input.name.trim(),
        code: input.code.trim().toUpperCase(),
        seat_limit: input.seatLimit ?? null,
        member_credit_grant: input.grant ?? 0,
        ends_at: input.endsAt || null,
      } as any);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partner-cohorts", orgId] }),
  });
}

export function useSetCohortActive(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { cohortId: string; active: boolean }) => {
      const { error } = await table("partner_cohorts").update({ active: input.active } as any).eq("id", input.cohortId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partner-cohorts", orgId] }),
  });
}

/** Join a cohort with a code. Creates the membership and tags the profile. */
export function useJoinCohort() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (rawCode: string) => {
      if (!user) throw new Error("You must be signed in to join a cohort.");
      const code = rawCode.trim().toUpperCase();

      const { data: cohort, error } = await table("partner_cohorts")
        .select("*")
        .eq("code", code)
        .eq("active", true)
        .maybeSingle();
      if (error) throw error;
      if (!cohort) throw new Error("That cohort code is not valid or is no longer active.");

      const c = cohort as unknown as PartnerCohort;
      if (c.ends_at && new Date(c.ends_at) < new Date()) throw new Error("That cohort has ended.");
      if (c.seat_limit != null && c.seats_used >= c.seat_limit) throw new Error("That cohort is full.");

      const { error: cmError } = await table("cohort_members").insert({
        cohort_id: c.id,
        org_id: c.org_id,
        user_id: user.id,
      } as any);
      if (cmError && cmError.code !== "23505") throw cmError;

      const { error: pmError } = await table("partner_members").insert({
        org_id: c.org_id,
        user_id: user.id,
        member_role: "member",
        status: "active",
        credit_cap: c.member_credit_grant || null,
      } as any);
      if (pmError && pmError.code !== "23505") throw pmError;

      await table("partner_cohorts").update({ seats_used: c.seats_used + 1 } as any).eq("id", c.id);
      await supabase.from("profiles").update({ launch_cohort: c.code } as any).eq("id", user.id);

      return c;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["partner-org"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export interface PartnerInvite {
  id: string;
  org_id: string;
  email: string | null;
  member_role: "admin" | "member";
  code: string;
  note: string | null;
  status: "pending" | "accepted" | "revoked";
  accepted_by: string | null;
  accepted_at: string | null;
  created_at: string;
}

export function randomInviteCode(orgName: string) {
  const base = slugify(orgName).replace(/-/g, "").slice(0, 5).toUpperCase() || "TEAM";
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${base}-${suffix}`;
}

/** Staff invites for an organisation, newest first. */
export function usePartnerInvites(orgId: string | null) {
  return useQuery({
    queryKey: ["partner-invites", orgId],
    enabled: !!orgId,
    queryFn: async () => {
      const { data, error } = await table("partner_invites")
        .select("*")
        .eq("org_id", orgId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as PartnerInvite[];
    },
  });
}

export function useCreatePartnerInvite(orgId: string | null) {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { email?: string; role: "admin" | "member"; note?: string; code: string }) => {
      if (!orgId) throw new Error("No organisation selected.");
      const { data, error } = await table("partner_invites")
        .insert({
          org_id: orgId,
          email: input.email?.trim() || null,
          member_role: input.role,
          note: input.note?.trim() || null,
          code: input.code.trim().toUpperCase(),
          created_by: user?.id ?? null,
        } as any)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as PartnerInvite;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partner-invites", orgId] }),
  });
}

export function useRevokePartnerInvite(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (inviteId: string) => {
      const { error } = await table("partner_invites").update({ status: "revoked" } as any).eq("id", inviteId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partner-invites", orgId] }),
  });
}

/** Redeem a staff invite code and join the organisation with the invited role. */
export function useRedeemPartnerInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (rawCode: string) => {
      const { data, error } = await supabase.rpc("redeem_partner_invite" as any, {
        p_code: rawCode.trim().toUpperCase(),
      } as any);
      if (error) throw error;
      return data as unknown as string;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["partner-org"] });
      qc.invalidateQueries({ queryKey: ["partner-roster"] });
    },
  });
}

export interface CohortMember {
  id: string;
  cohort_id: string;
  org_id: string;
  user_id: string;
  joined_at: string;
}

/** Every cohort placement in the organisation, so admins can see who sits where. */
export function useCohortMembers(orgId: string | null) {
  return useQuery({
    queryKey: ["cohort-members", orgId],
    enabled: !!orgId,
    queryFn: async () => {
      const { data, error } = await table("cohort_members")
        .select("*")
        .eq("org_id", orgId!);
      if (error) throw error;
      return (data || []) as unknown as CohortMember[];
    },
  });
}

/**
 * Moves a member into a cohort, or out of every cohort when cohortId is null.
 * Cohort rows are replaced rather than edited, so seat counts stay honest.
 */
export function useAssignCohort(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { userId: string; cohortId: string | null }) => {
      if (!orgId) throw new Error("No organisation selected.");

      const { error: delError } = await table("cohort_members")
        .delete()
        .eq("org_id", orgId)
        .eq("user_id", input.userId);
      if (delError) throw delError;

      if (input.cohortId) {
        const { error } = await table("cohort_members").insert({
          cohort_id: input.cohortId,
          org_id: orgId,
          user_id: input.userId,
        } as any);
        if (error && error.code !== "23505") throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cohort-members", orgId] });
      qc.invalidateQueries({ queryKey: ["partner-report", orgId] });
    },
  });
}
