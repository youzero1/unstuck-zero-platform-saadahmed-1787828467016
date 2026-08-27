import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { securityIssueCertificate } from "@/lib/securityIssueCertificate.functions";
import { useAuth } from "@/contexts/AuthContext";
import {
  STANDARD_VERSION,
  TOTAL_CONTROLS,
  domainForControl,
  type ControlResult,
  type Severity,
} from "@/lib/security/standard";

export interface SecurityReview {
  id: string;
  session_id: string;
  help_request_id: string | null;
  work_pack_id: string | null;
  project_id: string | null;
  client_id: string;
  reviewer_id: string | null;
  standard_version: string;
  app_name: string;
  scope: Record<string, unknown>;
  status: string;
  validity_days: number;
  started_at: string | null;
  completed_at: string | null;
  valid_until: string | null;
  supersedes_review_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface SecurityControlResult {
  id: string;
  review_id: string;
  control_id: string;
  domain_id: string;
  result: ControlResult;
  note: string | null;
  evidence: Record<string, unknown>;
  updated_at: string;
}

export interface SecurityFinding {
  id: string;
  review_id: string;
  control_id: string | null;
  severity: Severity;
  title: string;
  impact: string;
  reproduction: string;
  recommendation: string;
  status: string;
  resolved_at: string | null;
  created_at: string;
}

export interface SecurityCertificate {
  id: string;
  review_id: string;
  public_id: string;
  session_id: string;
  app_name: string;
  standard_version: string;
  reviewer_name: string;
  reviewer_tier: string | null;
  coverage_pct: number;
  controls_examined: number;
  controls_total: number;
  domains: string[];
  counts: Record<string, { total: number; resolved: number }>;
  out_of_scope: string | null;
  root_hash: string;
  issued_at: string;
  valid_until: string | null;
  supersedes_public_id: string | null;
  revoked_at: string | null;
}

export function useSecurityReview(reviewId: string | null) {
  return useQuery({
    queryKey: ["security-review", reviewId],
    enabled: !!reviewId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("security_reviews")
        .select("*")
        .eq("id", reviewId)
        .maybeSingle();
      if (error) throw error;
      return (data as SecurityReview) ?? null;
    },
  });
}

export function useSecurityReviewByRequest(helpRequestId: string | null) {
  return useQuery({
    queryKey: ["security-review-by-request", helpRequestId],
    enabled: !!helpRequestId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("security_reviews")
        .select("*")
        .eq("help_request_id", helpRequestId)
        .maybeSingle();
      if (error) throw error;
      return (data as SecurityReview) ?? null;
    },
  });
}

export function useMySecurityReviews() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["security-reviews", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("security_reviews")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as SecurityReview[];
    },
  });
}

export function useCreateSecurityReview() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      sessionId: string;
      helpRequestId?: string | null;
      projectId?: string | null;
      appName: string;
      scope?: Record<string, unknown>;
      validityDays?: number;
    }) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("security_reviews")
        .insert({
          session_id: input.sessionId,
          help_request_id: input.helpRequestId ?? null,
          project_id: input.projectId ?? null,
          client_id: user.id,
          app_name: input.appName,
          scope: input.scope ?? {},
          standard_version: STANDARD_VERSION,
          validity_days: input.validityDays ?? 90,
          status: "requested",
        })
        .select()
        .single();
      if (error) throw error;
      return data as SecurityReview;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["security-reviews"] }),
  });
}

export function useClaimSecurityReview() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reviewId: string) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("security_reviews")
        .update({ reviewer_id: user.id, status: "in_review", started_at: new Date().toISOString() })
        .eq("id", reviewId)
        .select()
        .single();
      if (error) throw error;
      return data as SecurityReview;
    },
    onSuccess: (review) => {
      queryClient.invalidateQueries({ queryKey: ["security-review", review.id] });
    },
  });
}

export function useSecurityControls(reviewId: string | null) {
  return useQuery({
    queryKey: ["security-controls", reviewId],
    enabled: !!reviewId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("security_review_controls")
        .select("*")
        .eq("review_id", reviewId);
      if (error) throw error;
      return (data ?? []) as SecurityControlResult[];
    },
  });
}

export function useRecordControl() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      reviewId: string;
      controlId: string;
      result: ControlResult;
      note?: string;
    }) => {
      const domain = domainForControl(input.controlId);
      const { data, error } = await supabase
        .from("security_review_controls")
        .upsert(
          {
            review_id: input.reviewId,
            control_id: input.controlId,
            domain_id: domain?.id ?? "UNKNOWN",
            result: input.result,
            note: input.note ?? null,
          },
          { onConflict: "review_id,control_id" },
        )
        .select()
        .single();
      if (error) throw error;
      return data as SecurityControlResult;
    },
    onSuccess: (_row, input) => {
      queryClient.invalidateQueries({ queryKey: ["security-controls", input.reviewId] });
    },
  });
}

export function useSecurityFindings(reviewId: string | null) {
  return useQuery({
    queryKey: ["security-findings", reviewId],
    enabled: !!reviewId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("security_findings")
        .select("*")
        .eq("review_id", reviewId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as SecurityFinding[];
    },
  });
}

export function useRaiseFinding() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      reviewId: string;
      controlId?: string | null;
      severity: Severity;
      title: string;
      impact?: string;
      reproduction?: string;
      recommendation?: string;
    }) => {
      const { data, error } = await supabase
        .from("security_findings")
        .insert({
          review_id: input.reviewId,
          control_id: input.controlId ?? null,
          severity: input.severity,
          title: input.title,
          impact: input.impact ?? "",
          reproduction: input.reproduction ?? "",
          recommendation: input.recommendation ?? "",
          raised_by: user?.id ?? null,
        })
        .select()
        .single();
      if (error) throw error;
      return data as SecurityFinding;
    },
    onSuccess: (_f, input) => {
      queryClient.invalidateQueries({ queryKey: ["security-findings", input.reviewId] });
    },
  });
}

export function useUpdateFindingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { reviewId: string; findingId: string; status: string }) => {
      const { error } = await supabase
        .from("security_findings")
        .update({
          status: input.status,
          resolved_at: input.status === "resolved" ? new Date().toISOString() : null,
        })
        .eq("id", input.findingId);
      if (error) throw error;
    },
    onSuccess: (_v, input) => {
      queryClient.invalidateQueries({ queryKey: ["security-findings", input.reviewId] });
    },
  });
}

export function useReviewCertificate(reviewId: string | null) {
  return useQuery({
    queryKey: ["security-certificate", reviewId],
    enabled: !!reviewId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("security_certificates")
        .select("*")
        .eq("review_id", reviewId)
        .maybeSingle();
      if (error) throw error;
      return (data as SecurityCertificate) ?? null;
    },
  });
}

export function usePublicCertificate(publicId: string | null) {
  return useQuery({
    queryKey: ["public-certificate", publicId],
    enabled: !!publicId,
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc("get_public_certificate", {
        p_public_id: publicId!.trim().toUpperCase(),
      });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      return (row as SecurityCertificate) ?? null;
    },
  });
}

export function useIssueCertificate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { reviewId: string; outOfScope?: string; supersedesPublicId?: string | null }) => {
      const data = await securityIssueCertificate({
        data: {
          review_id: input.reviewId,
          out_of_scope: input.outOfScope ?? null,
          controls_total: TOTAL_CONTROLS,
          supersedes_public_id: input.supersedesPublicId ?? null,
        },
      });
      return data.certificate as SecurityCertificate;
    },
    onSuccess: (_c, input) => {
      queryClient.invalidateQueries({ queryKey: ["security-certificate", input.reviewId] });
      queryClient.invalidateQueries({ queryKey: ["security-review", input.reviewId] });
    },
  });
}

/** Certificate lifecycle state derived from its validity window. */
export function certificateStatus(cert: Pick<SecurityCertificate, "valid_until" | "revoked_at">) {
  if (cert.revoked_at) return "revoked" as const;
  if (!cert.valid_until) return "current" as const;
  const until = new Date(cert.valid_until).getTime();
  const now = Date.now();
  if (now > until) return "expired" as const;
  if (until - now < 14 * 86_400_000) return "expiring" as const;
  return "current" as const;
}
