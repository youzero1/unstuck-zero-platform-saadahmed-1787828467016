import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  useAmbassadorCreditBalances,
  useAmbassadorCreditGrants,
  useCreditCodes,
  useExpireAmbassadorGrant,
  useExpireCreditCode,
  useGrantAmbassadorCredits,
} from "@/hooks/useCreditCodes";
import { CodeRow } from "./EventCreditCodes";

/** Admin view of how many credits each ambassador was given and how many are already claimed. */
export default function AmbassadorCreditsAdmin() {
  const { data: balances = [] } = useAmbassadorCreditBalances();
  const { data: grants = [] } = useAmbassadorCreditGrants();
  const { data: codes = [] } = useCreditCodes();
  const grant = useGrantAmbassadorCredits();
  const expireGrant = useExpireAmbassadorGrant();
  const expireCode = useExpireCreditCode();
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [expiries, setExpiries] = useState<Record<string, string>>({});

  const give = async (ambassadorId: string) => {
    const credits = Number(amounts[ambassadorId]);
    if (!credits || credits <= 0) {
      toast.error("Enter how many credits to give.");
      return;
    }
    try {
      await grant.mutateAsync({
        ambassadorId,
        credits,
        expiresAt: expiries[ambassadorId] ? new Date(expiries[ambassadorId]!).toISOString() : null,
      });
      toast.success(`Gave ${credits} credits`);
      setAmounts({ ...amounts, [ambassadorId]: "" });
    } catch (e: any) {
      toast.error(e?.message || "Could not grant credits");
    }
  };

  return (
    <div className="space-y-6">
      {balances.length === 0 && <p className="text-sm text-muted-foreground">No ambassadors yet.</p>}

      {balances.map((b) => {
        const remaining = b.credits_granted - b.credits_used;
        const theirGrants = grants.filter((g) => g.ambassador_id === b.ambassador_id);
        const theirCodes = codes.filter((c) => c.ambassador_id === b.ambassador_id);
        return (
          <div key={b.ambassador_id} className="border-2 border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-pixel text-lg font-bold">{b.display_name}</h3>
                <p className="text-sm text-muted-foreground">@{b.handle}</p>
              </div>
              <div className="flex gap-4 text-right">
                <Total label="Granted" value={b.credits_granted} />
                <Total label="Used" value={b.credits_used} />
                <Total label="Left" value={remaining} highlight />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-end gap-3 border-t-2 border-dashed border-border pt-4">
              <div>
                <Label className="font-pixel text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Credits to give
                </Label>
                <Input
                  className="mt-1 w-32 rounded-none border-2"
                  inputMode="numeric"
                  value={amounts[b.ambassador_id] ?? ""}
                  onChange={(e) => setAmounts({ ...amounts, [b.ambassador_id]: e.target.value })}
                />
              </div>
              <div>
                <Label className="font-pixel text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Expires (optional)
                </Label>
                <Input
                  type="date"
                  className="mt-1 rounded-none border-2"
                  value={expiries[b.ambassador_id] ?? ""}
                  onChange={(e) => setExpiries({ ...expiries, [b.ambassador_id]: e.target.value })}
                />
              </div>
              <Button
                className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
                disabled={grant.isPending}
                onClick={() => give(b.ambassador_id)}
              >
                Grant credits
              </Button>
            </div>

            {theirGrants.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="font-pixel text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Allocations
                </p>
                {theirGrants.map((g) => {
                  const dead = !!g.revoked_at || (!!g.expires_at && new Date(g.expires_at) <= new Date());
                  return (
                    <div
                      key={g.id}
                      className="flex flex-wrap items-center justify-between gap-3 border-2 border-border p-3 text-sm"
                    >
                      <span>
                        {g.credits} credits · {new Date(g.created_at).toLocaleDateString()}
                        {g.expires_at ? ` · expires ${new Date(g.expires_at).toLocaleDateString()}` : ""}
                        {g.revoked_at ? " · expired by admin" : ""}
                      </span>
                      {!dead && (
                        <Button
                          variant="outline"
                          className="rounded-none border-2 font-pixel text-xs"
                          onClick={() => expireGrant.mutate(g.id)}
                        >
                          Expire now
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {theirCodes.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="font-pixel text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Codes</p>
                {theirCodes.map((c) => (
                  <CodeRow key={c.id} code={c} onExpire={() => expireCode.mutate(c.id)} />
                ))}
              </div>
            )}
          </div>
        );
      })}

      {codes.filter((c) => !c.ambassador_id).length > 0 && (
        <div className="border-2 border-border bg-card p-5">
          <h3 className="font-pixel text-lg font-bold">Other codes</h3>
          <div className="mt-3 space-y-2">
            {codes
              .filter((c) => !c.ambassador_id)
              .map((c) => (
                <CodeRow key={c.id} code={c} onExpire={() => expireCode.mutate(c.id)} />
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Total({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div>
      <p className="font-pixel text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className={`font-pixel text-xl font-bold ${highlight ? "text-accent" : ""}`}>{value}</p>
    </div>
  );
}
