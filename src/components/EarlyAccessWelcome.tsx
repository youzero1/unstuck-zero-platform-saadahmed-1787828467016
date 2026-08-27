import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Compass } from "lucide-react";
import PixelMascot from "@/components/PixelMascot";
import { useNavigate } from "@/lib/router-compat";
import { useAccess } from "@/hooks/useAccess";

export type WelcomeVariant = "builder" | "developer";

const APPROVED_COPY: Record<
  WelcomeVariant,
  { heading: string; lead: string; points: string[]; signoff: string; cta: string; to: string }
> = {
  builder: {
    heading: "You're in. Welcome to early access.",
    lead: "SUMMON is in beta. We are actively improving it, and response times keep getting faster as more developers join.",
    points: [
      "Your projects and personal details stay private.",
      "By joining early access you agree to share honest feedback.",
      "Send feedback anytime from Settings.",
    ],
    signoff: "Thanks for building with us early. The SUMMON team",
    cta: "Start building",
    to: "/builder",
  },
  developer: {
    heading: "You're in. Welcome to the founding dev group.",
    lead: "SUMMON is in beta. Job volume grows as more builders join, and we are actively tuning matching, payouts, and tooling.",
    points: [
      "Client code and briefs you see stay confidential.",
      "By joining early access you agree to share honest feedback.",
      "Send feedback anytime from Settings.",
    ],
    signoff: "Thanks for helping us build this. The SUMMON team",
    cta: "Go to Dev Portal",
    to: "/dev-portal",
  },
};

const PENDING_COPY: Record<
  WelcomeVariant,
  { heading: string; lead: string; points: string[]; cta: string; to: string }
> = {
  builder: {
    heading: "You're in the queue.",
    lead: "Your account is live. A human on our side reviews every application, and we will email you the moment you are approved.",
    points: [
      "Building with AI is locked until approval.",
      "The Academy is open now. Finish it to bank free credits.",
      "You can still explore your dashboard and profile.",
    ],
    cta: "Start the Academy",
    to: "/academy/build",
  },
  developer: {
    heading: "Your developer application is in the queue.",
    lead: "We review every application by hand. We will email you once a decision is made.",
    points: [
      "Paid jobs are locked until approval.",
      "The Developer Academy is open now. It helps you get approved faster.",
      "You can update your profile and video intro anytime.",
    ],
    cta: "Open the Developer Academy",
    to: "/academy/dev",
  },
};

interface Props {
  open: boolean;
  variant: WelcomeVariant;
  onDismiss: () => void;
}

export default function EarlyAccessWelcome({ open, variant, onDismiss }: Props) {
  const navigate = useNavigate();
  const { approved } = useAccess();
  const isPending = !approved;
  const copy = isPending ? PENDING_COPY[variant] : APPROVED_COPY[variant];

  const handleCta = () => {
    onDismiss();
    navigate(copy.to);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onDismiss(); }}>
      <DialogContent className="max-w-md rounded-2xl border-accent/30 p-7">
        <div className="flex justify-center">
          <PixelMascot size="sm" mood={isPending ? "thinking" : "happy"} />
        </div>

        <div className="space-y-2 text-center">
          <p className="font-pixel text-[11px] uppercase tracking-[0.2em] text-accent">Early access</p>
          <h2 className="font-pixel text-xl font-bold leading-snug text-foreground">{copy.heading}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{copy.lead}</p>
        </div>

        <ul className="space-y-2.5 rounded-xl border border-border bg-muted/30 p-4">
          {copy.points.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-sm text-foreground">
              {isPending ? (
                <Compass className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              ) : (
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              )}
              <span className="leading-snug">{point}</span>
            </li>
          ))}
        </ul>

        {!isPending && (
          <p className="text-center text-xs text-muted-foreground">{(copy as typeof APPROVED_COPY[WelcomeVariant]).signoff}</p>
        )}

        <Button
          onClick={handleCta}
          className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90"
        >
          {copy.cta}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
