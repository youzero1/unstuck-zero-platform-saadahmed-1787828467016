import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { GraduationCap, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useJoinCohort, useMyPartnerOrg, useRedeemPartnerInvite } from "@/hooks/usePartnerOrg";

export default function PartnerJoin() {
  const [code, setCode] = useState("");
  const join = useJoinCohort();
  const redeem = useRedeemPartnerInvite();
  const navigate = useNavigate();
  const { data } = useMyPartnerOrg();

  const busy = join.isPending || redeem.isPending;

  const submit = async () => {
    // A code can either put you in a cohort as a learner, or give you staff
    // access to the organisation. Try the cohort first, then the staff invite.
    try {
      const cohort = await join.mutateAsync(code);
      toast.success(`You are in the ${cohort.name} cohort. Start with the Academy.`);
      navigate({ to: "/academy" });
      return;
    } catch {
      // fall through to the staff invite path
    }

    try {
      await redeem.mutateAsync(code);
      toast.success("You now have access to this organisation.");
      navigate({ to: "/partner" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "That code is not valid or is no longer active.");
    }
  };

  return (
    <div className="mx-auto max-w-xl px-6 py-14">
      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
        <GraduationCap className="h-3.5 w-3.5" /> Join with a code
      </div>
      <h1 className="font-pixel text-2xl font-bold">Enter your code</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        A cohort code from your university, program, or accelerator links your account to their cohort, applies any
        credits they granted you, and starts you in the Academy. A team invite code from a partner admin gives you
        access to run their organisation account instead.
      </p>

      {data?.org && (
        <p className="mt-6 rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
          You are already part of <span className="font-semibold text-foreground">{data.org.name}</span>. Entering a new code adds you to another cohort there.
        </p>
      )}

      <div className="mt-8 space-y-4 rounded-lg border border-border bg-card p-6">
        <div>
          <Label htmlFor="cohort-code">Cohort or team invite code</Label>
          <Input
            id="cohort-code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="NORTHG-4K2A"
            className="mt-2 font-mono"
          />
        </div>
        <Button
          className="w-full rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
          disabled={!code.trim() || busy}
          onClick={submit}
        >
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Continue
        </Button>
      </div>
    </div>
  );
}
