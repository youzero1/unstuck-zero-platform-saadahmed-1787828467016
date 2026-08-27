import { useState } from "react";
import { Lock } from "lucide-react";
import { useAccess } from "@/hooks/useAccess";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";

interface LockedActionProps {
  children: React.ReactNode;
  /** Short name of the thing being locked, used in the explainer. */
  label?: string;
  className?: string;
}

/**
 * Wraps any action. While a person is waiting for early access approval the
 * action is visibly locked and clicking it explains what happens next instead
 * of firing the real handler.
 */
export function LockedAction({ children, label = "This", className }: LockedActionProps) {
  const { approved } = useAccess();
  const [open, setOpen] = useState(false);

  if (approved) return <>{children}</>;

  return (
    <>
      <div
        className={`relative inline-flex ${className ?? ""}`}
        onClickCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      >
        <div className="pointer-events-none opacity-50 grayscale">{children}</div>
        <span className="pointer-events-none absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-card">
          <Lock className="h-3 w-3 text-muted-foreground" />
        </span>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-pixel">Locked until you are approved</DialogTitle>
            <DialogDescription>
              {label} opens up as soon as your early access request is approved. You can keep
              exploring, finish your profile, and work through the Academy in the meantime.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild className="flex-1">
              <Link to="/dashboard">Check my status</Link>
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>
              Keep looking around
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default LockedAction;
