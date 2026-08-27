import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PixelCalendar, PixelLightning, PixelChart } from "@/components/PixelIcons";
import { useCreateRetainer, RETAINER_TIERS, calcRetainerPrice } from "@/hooks/useRetainers";
import { toast } from "sonner";

interface Props {
  developerId: string;
  developerName: string;
  hourlyRate: number;
  onClose: () => void;
  existingRetainer?: any;
  onStartSession?: () => void;
}

export default function RetainerPanel({ developerId, developerName, hourlyRate, onClose, existingRetainer, onStartSession }: Props) {
  const [selectedTier, setSelectedTier] = useState<number | null>(null);
  const [step, setStep] = useState<"select" | "confirm" | "done">(existingRetainer ? "done" : "select");
  const createRetainer = useCreateRetainer();

  const handleConfirm = async () => {
    const tier = RETAINER_TIERS[selectedTier!]!;
    const pricing = calcRetainerPrice(hourlyRate, tier.hours, tier.discount);
    try {
      await createRetainer.mutateAsync({
        developerId,
        hoursPerMonth: tier.hours,
        creditsPerMonth: pricing.total,
        discountPercent: tier.discount,
      });
      setStep("done");
      toast.success("Retainer proposal sent!");
    } catch {
      toast.error("Failed to create retainer");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/30 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="editorial-card w-full max-w-md md:mx-4 rounded-t-2xl md:rounded-2xl relative overflow-hidden"
      >
        <Button variant="ghost" size="icon" className="absolute top-3 right-3 h-8 w-8 z-10" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>

        <AnimatePresence mode="wait">
          {step === "select" && (
            <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }} className="p-6">
              <div className="flex items-center gap-2 mb-1">
                <PixelCalendar size={18} />
                <h3 className="font-pixel text-lg font-bold text-foreground">Hire Monthly</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-5">
                Lock in {developerName} with a monthly retainer and save.
              </p>

              <div className="space-y-3">
                {RETAINER_TIERS.map((tier, i) => {
                  const pricing = calcRetainerPrice(hourlyRate, tier.hours, tier.discount);
                  return (
                    <button
                      key={tier.hours}
                      onClick={() => { setSelectedTier(i); setStep("confirm"); }}
                      className={`w-full p-4 rounded-xl border text-left transition-all hover:border-accent/50 hover:bg-accent/5 ${
                        selectedTier === i ? "border-accent bg-accent/5" : "border-border"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-pixel text-sm font-bold text-foreground">{tier.label}</span>
                        <span className="font-pixel text-base font-bold text-accent">{pricing.total.toLocaleString()} cr/mo</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Platform rate: {hourlyRate} cr/hr</span>
                        <span className="text-xs font-medium text-emerald-600">Save {tier.discount}% ({pricing.savings.toLocaleString()} cr)</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === "confirm" && selectedTier !== null && (
            <motion.div key="confirm" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-6">
              <button onClick={() => setStep("select")} className="text-xs text-muted-foreground hover:text-foreground mb-3 flex items-center gap-1">
                ← Back
              </button>

              <h3 className="font-pixel text-lg font-bold text-foreground mb-4">Confirm Retainer</h3>

              {(() => {
                const tier = RETAINER_TIERS[selectedTier]!;
                const pricing = calcRetainerPrice(hourlyRate, tier.hours, tier.discount);
                return (
                  <div className="editorial-card bg-secondary/50 p-4 rounded-xl mb-5">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Developer</span><span className="font-medium text-foreground">{developerName}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Hours/month</span><span className="font-medium text-foreground">{tier.hours}h</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Monthly cost</span><span className="font-pixel font-bold text-accent">{pricing.total.toLocaleString()} cr</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">You save</span><span className="font-medium text-emerald-600">{pricing.savings.toLocaleString()} cr/mo ({tier.discount}%)</span></div>
                    </div>
                  </div>
                );
              })()}

              <p className="text-xs text-muted-foreground mb-4">
                {developerName} will be notified and can accept or decline. You won't be charged until they accept.
              </p>

              <Button
                onClick={handleConfirm}
                disabled={createRetainer.isPending}
                className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90"
              >
                <PixelCalendar size={12} /> Send Retainer Proposal
              </Button>
            </motion.div>
          )}

          {step === "done" && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-6">
              {existingRetainer ? (
                <>
                  <h3 className="font-pixel text-lg font-bold text-foreground mb-1">Active Retainer</h3>
                  <p className="text-sm text-muted-foreground mb-4">with {developerName}</p>

                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Hours used</span>
                      <span className="font-medium text-foreground">
                        {existingRetainer.hours_used_this_period}/{existingRetainer.hours_per_month}h
                      </span>
                    </div>
                    <Progress
                      value={(existingRetainer.hours_used_this_period / existingRetainer.hours_per_month) * 100}
                      className="h-2"
                    />
                  </div>

                  {onStartSession && (
                    <Button onClick={onStartSession} className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 gap-1.5">
                      <PixelLightning size={12} /> Start Session
                    </Button>
                  )}
                </>
              ) : (
                <div className="text-center py-4">
                  <PixelCalendar size={32} className="mx-auto mb-3" />
                  <h3 className="font-pixel text-lg font-bold text-foreground mb-1">Proposal Sent!</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {developerName} will be notified. We'll let you know when they respond.
                  </p>
                  <Button onClick={onClose} className="rounded-full bg-accent text-accent-foreground hover:opacity-90">
                    Done
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
