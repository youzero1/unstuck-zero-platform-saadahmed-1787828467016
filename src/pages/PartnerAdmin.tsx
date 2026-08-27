import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Building2, Copy, Download, FileText, Loader2, Plus, ShieldCheck, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import MasterAgreementGate from "@/components/legal/MasterAgreementGate";
import { useMyMasterAcceptance } from "@/hooks/useMasterAgreement";
import { downloadLegalPack } from "@/lib/legal/legalPack";
import {
  randomCohortCode,
  randomInviteCode,
  useAssignCohort,
  useCohortMembers,
  useCreateCohort,

  useCreatePartnerInvite,
  useCreatePartnerOrg,
  useMyPartnerOrg,
  usePartnerCohorts,
  usePartnerInvites,
  usePartnerRoster,
  useRevokePartnerInvite,
  useSetCohortActive,
  useUpdatePartnerMember,
  useUpdatePartnerOrg,
  type FundingModel,
  type PartnerMember,
  type PartnerOrg,
  type PartnerOrgType,
} from "@/hooks/usePartnerOrg";
import { getPartnerReport } from "@/lib/partnerReport.functions";


const ORG_TYPES: { value: PartnerOrgType; label: string }[] = [
  { value: "university", label: "University or bootcamp" },
  { value: "government", label: "Government program" },
  { value: "accelerator", label: "Accelerator or incubator" },
  { value: "agency", label: "Agency or studio" },
];

const FUNDING: { value: FundingModel; label: string; help: string }[] = [
  { value: "pooled", label: "Pooled balance", help: "You buy credits centrally and members draw from the shared pool." },
  { value: "allocated", label: "Per-member allocation", help: "Each member gets a fixed grant of credits you set." },
  { value: "self", label: "Members pay themselves", help: "You provide access and reporting, members fund their own work." },
];

function CreateOrgForm() {
  const create = useCreatePartnerOrg();
  const [name, setName] = useState("");
  const [orgType, setOrgType] = useState<PartnerOrgType>("university");
  const [email, setEmail] = useState("");
  const [funding, setFunding] = useState<FundingModel>("pooled");
  const [cap, setCap] = useState("");

  const submit = async () => {
    try {
      await create.mutateAsync({
        name,
        orgType,
        contactEmail: email,
        fundingModel: funding,
        perMemberCap: cap ? Number(cap) : null,
      });
      toast.success("Organisation created. You are the admin.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not create the organisation");
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-pixel text-2xl font-bold">Set up your partner organisation</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        This creates the space your cohorts, members, and reports live in. You will sign the partner agreement once, then invite people with a cohort code.
      </p>

      <div className="mt-8 space-y-5 rounded-lg border border-border bg-card p-6">
        <div>
          <Label htmlFor="org-name">Organisation name</Label>
          <Input id="org-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Northgate University" className="mt-2" />
        </div>
        <div>
          <Label>Type</Label>
          <Select value={orgType} onValueChange={(v) => setOrgType(v as PartnerOrgType)}>
            <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
            <SelectContent>
              {ORG_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="org-email">Contact email</Label>
          <Input id="org-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="programs@northgate.edu" className="mt-2" />
        </div>
        <div>
          <Label>How members are funded</Label>
          <Select value={funding} onValueChange={(v) => setFunding(v as FundingModel)}>
            <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
            <SelectContent>
              {FUNDING.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{FUNDING.find((f) => f.value === funding)?.help}</p>
        </div>
        {funding !== "self" && (
          <div>
            <Label htmlFor="org-cap">Credit cap per member (optional)</Label>
            <Input id="org-cap" value={cap} onChange={(e) => setCap(e.target.value.replace(/\D/g, ""))} placeholder="500" className="mt-2" />
          </div>
        )}
        <Button className="w-full rounded-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={!name.trim() || create.isPending} onClick={submit}>
          {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create organisation
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1.5 font-pixel text-xl font-bold">{value}</p>
    </div>
  );
}

interface TeamSectionProps {
  org: PartnerOrg;
  roster: PartnerMember[];
  names: Record<string, { name: string; email: string }>;
  onRoleChange: (memberId: string, role: "admin" | "member") => void;
  onRemove: (memberId: string) => void;
  currentUserId?: string | null;
}

/** Invite colleagues so more than one person can run the account. */
function TeamSection({ org, roster, names, onRoleChange, onRemove, currentUserId }: TeamSectionProps) {
  const invites = usePartnerInvites(org.id);
  const createInvite = useCreatePartnerInvite(org.id);
  const revokeInvite = useRevokePartnerInvite(org.id);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "member">("admin");

  const pending = (invites.data ?? []).filter((i) => i.status === "pending");
  const staff = roster.filter((m) => m.member_role === "admin");

  const invite = async () => {
    try {
      const created = await createInvite.mutateAsync({ email, role, code: randomInviteCode(org.name) });
      setEmail("");
      await navigator.clipboard.writeText(created.code).catch(() => undefined);
      toast.success("Invite created and the code is on your clipboard. Send it to your colleague.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not create that invite");
    }
  };

  return (
    <section className="mt-10 rounded-lg border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <UserPlus className="h-4 w-4 text-accent" />
        <h2 className="font-pixel text-lg font-bold">Team access</h2>
      </div>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Add the other people who need to run this account. Admins can manage funding, cohorts, and reports. Viewers can
        see their own usage only. Send them the code below and they enter it at Join with a code.
      </p>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@northgate.edu (optional)" />
        <Select value={role} onValueChange={(v) => setRole(v as "admin" | "member")}>
          <SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">Admin, full access</SelectItem>
            <SelectItem value="member">Viewer, own usage only</SelectItem>
          </SelectContent>
        </Select>
        <Button
          className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
          onClick={invite}
          disabled={createInvite.isPending}
        >
          {createInvite.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
          Create invite
        </Button>
      </div>

      {!!pending.length && (
        <div className="mt-5 space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">Pending invites</p>
          {pending.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4">
              <div>
                <p className="text-sm font-semibold">{i.email || "Anyone with this code"}</p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {i.member_role === "admin" ? "Admin" : "Viewer"} · created {new Date(i.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 font-mono text-xs text-accent"
                  onClick={() => {
                    navigator.clipboard.writeText(i.code);
                    toast.success("Invite code copied");
                  }}
                >
                  {i.code} <Copy className="h-3 w-3" />
                </button>
                <Button variant="ghost" size="sm" onClick={() => revokeInvite.mutate(i.id)}>Cancel</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-2">
        <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">People with access</p>
        {staff.map((m) => {
          const who = names[m.user_id];
          const isSelf = m.user_id === currentUserId;
          return (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4">
              <div>
                <p className="text-sm font-semibold">{who?.name || "Team member"}{isSelf ? " (you)" : ""}</p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">{who?.email || m.user_id.slice(0, 8)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  value={m.member_role}
                  onValueChange={(v) => onRoleChange(m.id, v as "admin" | "member")}
                  disabled={isSelf}
                >
                  <SelectTrigger className="h-9 w-44"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="member">Viewer</SelectItem>
                  </SelectContent>
                </Select>
                {!isSelf && (
                  <Button variant="ghost" size="sm" onClick={() => onRemove(m.id)}>Remove</Button>
                )}
              </div>
            </div>
          );
        })}
        {!staff.length && <p className="text-sm text-muted-foreground">No admins yet.</p>}
      </div>
    </section>
  );
}


export default function PartnerAdmin() {
  const { data, isLoading } = useMyPartnerOrg();
  const org = data?.org ?? null;
  const membership = data?.membership ?? null;
  const isAdmin = membership?.member_role === "admin";

  const roster = usePartnerRoster(org?.id ?? null);
  const cohorts = usePartnerCohorts(org?.id ?? null);
  const updateOrg = useUpdatePartnerOrg(org?.id ?? null);
  const updateMember = useUpdatePartnerMember(org?.id ?? null);
  const createCohort = useCreateCohort(org?.id ?? null);
  const setCohortActive = useSetCohortActive(org?.id ?? null);
  const cohortMembers = useCohortMembers(org?.id ?? null);
  const assignCohort = useAssignCohort(org?.id ?? null);


  const fetchReport = useServerFn(getPartnerReport);
  const report = useQuery({
    queryKey: ["partner-report", org?.id],
    enabled: !!org?.id && isAdmin,
    queryFn: () => fetchReport({ data: { orgId: org!.id } }),
  });

  const [cohortName, setCohortName] = useState("");
  const [grant, setGrant] = useState("");
  const [poolTopUp, setPoolTopUp] = useState("");
  const [deferred, setDeferred] = useState(false);

  const { signed } = useMyMasterAcceptance("partner");

  const reportRows = report.data?.members ?? [];
  const totals = report.data?.totals;

  const names = useMemo(() => {
    const map: Record<string, { name: string; email: string }> = {};
    for (const m of reportRows) map[m.userId] = { name: m.name, email: m.email };
    return map;
  }, [reportRows]);


  const csv = useMemo(() => {
    const header = ["Name", "Email", "Role", "Cohort", "Status", "Credit cap", "Sessions delivered", "Credits spent", "Training tracks", "Joined"];
    const lines = reportRows.map((m) =>
      [m.name, m.email, m.role, m.cohort ?? "", m.status, m.creditCap ?? "", m.sessionsDelivered, m.creditsSpent, m.tracksCompleted, new Date(m.joinedAt).toISOString().slice(0, 10)]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );
    return [header.join(","), ...lines].join("\n");
  }, [reportRows]);

  const downloadCsv = () => {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${org?.slug || "cohort"}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 p-10 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your organisation…
      </div>
    );
  }

  if (!org) {
    return <div className="px-6 py-10 md:px-10"><CreateOrgForm /></div>;
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="font-pixel text-2xl font-bold">{org.name}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          You are a member of this organisation. Your admin manages cohorts, funding, and reporting.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Stat label="Your credit cap" value={membership?.credit_cap ?? "No cap"} />
          <Stat label="Credits used" value={membership?.credits_used ?? 0} />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10 md:px-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
            <Building2 className="h-3.5 w-3.5" /> Partner admin
          </div>
          <h1 className="font-pixel text-2xl font-bold">{org.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-full" onClick={() => downloadLegalPack("partner", undefined, org.name)}>
            <FileText className="mr-2 h-4 w-4" /> Download the agreement
          </Button>
          <Button variant="outline" className="rounded-full" onClick={downloadCsv} disabled={!reportRows.length}>
            <Download className="mr-2 h-4 w-4" /> Export cohort report
          </Button>
        </div>
      </header>

      {!signed && deferred ? (
        <div className="mt-8">
          <section className="rounded-xl border border-accent/30 bg-accent/[0.04] p-5 md:p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent" />
              <h2 className="font-pixel text-sm font-bold">Setup mode, agreement not signed yet</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-foreground/85">
              Your organisation is saved and you can keep building it out. Add the colleagues who need access, and give
              them or anyone who reviews contracts on your side the downloaded agreement. Cohorts, funding, and member
              reporting stay switched off until someone with signing authority signs it, so nothing goes live by
              accident.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
                onClick={() => setDeferred(false)}
              >
                Review and sign now
              </Button>
              <Button variant="outline" className="rounded-full" onClick={() => downloadLegalPack("partner", undefined, org.name)}>
                <FileText className="mr-2 h-4 w-4" /> Download the agreement
              </Button>
            </div>
          </section>

          <TeamSection
            org={org}
            roster={roster.data ?? []}
            names={names}
            currentUserId={membership?.user_id ?? null}
            onRoleChange={(memberId, member_role) => updateMember.mutate({ memberId, member_role })}
            onRemove={(memberId) => updateMember.mutate({ memberId, status: "removed" })}
          />
        </div>
      ) : (
      <MasterAgreementGate
        audience="partner"
        packLabel={org.name}
        reason="Before you invite members, an admin signs the partner agreement once. It covers member data, reporting, funding, and confidentiality for every cohort you run."
        onDefer={() => setDeferred(true)}
        deferLabel="I am not ready to sign yet"
        deferNote="Your organisation stays saved and you can add colleagues in the meantime. Cohorts, funding, and reporting unlock once it is signed."
      >
        <section className="mt-8 grid gap-3 sm:grid-cols-4">
          <Stat label="Members" value={totals?.members ?? roster.data?.length ?? 0} />
          <Stat label="Cohorts" value={totals?.cohorts ?? cohorts.data?.length ?? 0} />
          <Stat label="Sessions delivered" value={totals?.sessions ?? 0} />
          <Stat label="Credits spent" value={totals?.creditsSpent ?? 0} />
        </section>

        <TeamSection
          org={org}
          roster={roster.data ?? []}
          names={names}
          currentUserId={membership?.user_id ?? null}
          onRoleChange={(memberId, member_role) => updateMember.mutate({ memberId, member_role })}
          onRemove={(memberId) => updateMember.mutate({ memberId, status: "removed" })}
        />


        <section className="mt-10 rounded-lg border border-border bg-card p-6">
          <h2 className="font-pixel text-lg font-bold">Funding</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {FUNDING.find((f) => f.value === org.funding_model)?.help}
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div>
              <Label>Model</Label>
              <Select value={org.funding_model} onValueChange={(v) => updateOrg.mutate({ funding_model: v as FundingModel })}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FUNDING.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="cap">Cap per member</Label>
              <Input
                id="cap"
                defaultValue={org.per_member_cap ?? ""}
                placeholder="No cap"
                className="mt-2"
                onBlur={(e) => updateOrg.mutate({ per_member_cap: e.target.value ? Number(e.target.value.replace(/\D/g, "")) : null })}
              />
            </div>
            <div>
              <Label htmlFor="pool">Pooled balance</Label>
              <div className="mt-2 flex gap-2">
                <Input id="pool" value={poolTopUp} onChange={(e) => setPoolTopUp(e.target.value.replace(/\D/g, ""))} placeholder={String(org.credit_pool)} />
                <Button
                  variant="outline"
                  onClick={() => {
                    updateOrg.mutate({ credit_pool: org.credit_pool + Number(poolTopUp || 0) });
                    setPoolTopUp("");
                  }}
                  disabled={!poolTopUp}
                >
                  Add
                </Button>
              </div>
              <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                {org.credit_pool - org.credits_spent} of {org.credit_pool} credits left
              </p>
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-lg border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-pixel text-lg font-bold">Cohorts</h2>
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Input value={cohortName} onChange={(e) => setCohortName(e.target.value)} placeholder="Autumn 2026 intake" />
            <Input value={grant} onChange={(e) => setGrant(e.target.value.replace(/\D/g, ""))} placeholder="Credits per member" className="sm:w-52" />
            <Button
              className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
              disabled={!cohortName.trim() || createCohort.isPending}
              onClick={async () => {
                try {
                  await createCohort.mutateAsync({ name: cohortName, code: randomCohortCode(org.name), grant: Number(grant || 0) });
                  setCohortName("");
                  setGrant("");
                  toast.success("Cohort created. Share the code with your members.");
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "Could not create the cohort");
                }
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> New cohort
            </Button>
          </div>

          <div className="mt-5 space-y-2">
            {(cohorts.data ?? []).map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4">
                <div>
                  <p className="text-sm font-semibold">{c.name}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {c.seats_used} joined · {c.member_credit_grant || 0} credits each
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 font-mono text-xs text-accent"
                    onClick={() => {
                      navigator.clipboard.writeText(c.code);
                      toast.success("Cohort code copied");
                    }}
                  >
                    {c.code} <Copy className="h-3 w-3" />
                  </button>
                  <Button variant="ghost" size="sm" onClick={() => setCohortActive.mutate({ cohortId: c.id, active: !c.active })}>
                    {c.active ? "Close" : "Reopen"}
                  </Button>
                </div>
              </div>
            ))}
            {!cohorts.data?.length && <p className="text-sm text-muted-foreground">No cohorts yet. Create one to start inviting members.</p>}
          </div>
        </section>

        <section className="mt-10 rounded-lg border border-border bg-card p-6">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-accent" />
            <h2 className="font-pixel text-lg font-bold">Roster</h2>
          </div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Move people between cohorts, pause someone without losing their record, or take them off the account.
            Suspended people keep their history but cannot start new work or spend your credits.
          </p>
          {report.isLoading ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading roster…</p>
          ) : reportRows.length ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead>
                  <tr className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                    <th className="pb-3">Member</th>
                    <th className="pb-3">Cohort</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Training</th>
                    <th className="pb-3">Sessions</th>
                    <th className="pb-3">Credits spent</th>
                    <th className="pb-3">Cap</th>
                    <th className="pb-3 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {reportRows.map((m) => {
                    const memberRow = roster.data?.find((r) => r.user_id === m.userId);
                    const placement = (cohortMembers.data ?? []).find((c) => c.user_id === m.userId);
                    const status = memberRow?.status ?? m.status;
                    const isSelf = m.userId === membership?.user_id;
                    if (status === "removed") return null;
                    return (
                      <tr key={m.userId}>
                        <td className="py-3">
                          <p className="font-semibold">{m.name}</p>
                          <p className="font-mono text-xs text-muted-foreground">{m.email}</p>
                        </td>
                        <td className="py-3">
                          <Select
                            value={placement?.cohort_id ?? "none"}
                            onValueChange={(v) =>
                              assignCohort.mutate(
                                { userId: m.userId, cohortId: v === "none" ? null : v },
                                {
                                  onSuccess: () => toast.success(v === "none" ? "Taken out of the cohort." : "Cohort updated."),
                                  onError: (e) => toast.error(e instanceof Error ? e.message : "Could not change the cohort"),
                                },
                              )
                            }
                          >
                            <SelectTrigger className="h-8 w-44"><SelectValue placeholder="No cohort" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">No cohort</SelectItem>
                              {(cohorts.data ?? []).map((c) => (
                                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="py-3">
                          <span
                            className={`rounded-full border px-2 py-0.5 font-mono text-[11px] ${
                              status === "suspended"
                                ? "border-destructive/40 bg-destructive/10 text-destructive"
                                : "border-accent/40 bg-accent/10 text-accent"
                            }`}
                          >
                            {status === "suspended" ? "Suspended" : "Active"}
                          </span>
                        </td>
                        <td className="py-3 text-muted-foreground">{m.tracksCompleted} tracks</td>
                        <td className="py-3">{m.sessionsDelivered}</td>
                        <td className="py-3">{m.creditsSpent}</td>
                        <td className="py-3">
                          <Input
                            defaultValue={m.creditCap ?? ""}
                            placeholder="None"
                            className="h-8 w-24"
                            onBlur={(e) => {
                              if (!memberRow) return;
                              const next = e.target.value ? Number(e.target.value.replace(/\D/g, "")) : null;
                              if (next === (m.creditCap ?? null)) return;
                              updateMember.mutate({ memberId: memberRow.id, credit_cap: next });
                            }}
                          />
                        </td>
                        <td className="py-3">
                          <div className="flex justify-end gap-1">
                            {!isSelf && memberRow && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    updateMember.mutate({
                                      memberId: memberRow.id,
                                      status: status === "suspended" ? "active" : "suspended",
                                    });
                                    toast.success(status === "suspended" ? "Access restored." : "Access paused.");
                                  }}
                                >
                                  {status === "suspended" ? "Restore" : "Suspend"}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => {
                                    if (!confirm(`Remove ${m.name} from ${org.name}? Their past work stays on record.`)) return;
                                    assignCohort.mutate({ userId: m.userId, cohortId: null });
                                    updateMember.mutate({ memberId: memberRow.id, status: "removed" });
                                    toast.success("Member removed.");
                                  }}
                                >
                                  Remove
                                </Button>
                              </>
                            )}
                            {isSelf && <span className="py-1 font-mono text-[11px] text-muted-foreground">You</span>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No members yet. Share a cohort code to bring people in.</p>
          )}
        </section>

      </MasterAgreementGate>
      )}

    </div>
  );
}
