import { motion } from "framer-motion";
import { useNavigate } from "@/lib/router-compat";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PixelCalendar, PixelChart, PixelLightning } from "@/components/PixelIcons";
import { useMyRetainers, useDevRetainers, useUpdateRetainer } from "@/hooks/useRetainers";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const fade = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }),
};

export default function RetainerDashboard() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { data: myRetainers } = useMyRetainers();
  const { data: devRetainers } = useDevRetainers();
  const updateRetainer = useUpdateRetainer();
  const isDev = profile?.["role"] === "developer";

  const retainers = isDev ? devRetainers : myRetainers;

  if (!retainers?.length) {
    return (
      <div className="editorial-card p-8 text-center">
        <PixelCalendar size={32} className="mx-auto mb-3" />
        <h3 className="font-pixel text-base font-bold text-foreground mb-1">No active retainers</h3>
        <p className="text-sm text-muted-foreground">
          {isDev ? "No clients have hired you on retainer yet." : "Hire a developer monthly to save on sessions."}
        </p>
      </div>
    );
  }

  const handleAction = async (id: string, status: 'paused' | 'cancelled' | 'active') => {
    try {
      await updateRetainer.mutateAsync({ id, status });
      toast.success(status === 'cancelled' ? 'Retainer cancelled' : status === 'paused' ? 'Retainer paused' : 'Retainer resumed');
    } catch {
      toast.error('Failed to update retainer');
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {retainers.map((ret: any, i: number) => {
        const other = isDev ? ret.client : ret.developer;
        const usagePercent = ret.hours_per_month > 0 ? (ret.hours_used_this_period / ret.hours_per_month) * 100 : 0;

        return (
          <motion.div
            key={ret.id}
            initial="hidden"
            animate="visible"
            variants={fade}
            custom={i}
            className="editorial-card p-5"
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center overflow-hidden">
                {other?.avatar_url ? (
                  <img src={other.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-pixel text-accent text-xs font-bold">
                    {(other?.full_name || "??").split(" ").map((n: string) => n[0]).join("")}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-semibold text-sm text-foreground block truncate">{other?.full_name || "Developer"}</span>
                <div className="flex items-center gap-2 text-xs">
                  <span className={`px-2 py-0.5 rounded-full font-medium ${
                    ret.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                    ret.status === 'paused' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    {ret.status}
                  </span>
                  <span className="text-muted-foreground">{ret.hours_per_month}h/mo</span>
                </div>
              </div>
              <span className="font-pixel text-sm font-bold text-accent">{ret.credits_per_month?.toLocaleString()} cr</span>
            </div>

            {/* Progress */}
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Hours used this period</span>
                <span className="font-medium text-foreground">{ret.hours_used_this_period}/{ret.hours_per_month}h</span>
              </div>
              <Progress value={usagePercent} className="h-2" />
            </div>

            {/* Open Dashboard */}
            {ret.status === 'active' && (
              <Button
                size="sm"
                variant="outline"
                className="rounded-full w-full text-xs mb-2 border-accent text-accent hover:bg-accent/10"
                onClick={() => navigate(`/retainer/${ret.id}`)}
              >
                Open Dashboard
              </Button>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              {ret.status === 'active' && (
                <>
                  <Button size="sm" variant="outline" className="rounded-full flex-1 text-xs" onClick={() => handleAction(ret.id, 'paused')}>
                    Pause
                  </Button>
                  {!isDev && (
                    <Button size="sm" className="rounded-full flex-1 bg-accent text-accent-foreground hover:opacity-90 text-xs gap-1">
                      <PixelLightning size={10} /> Start Session
                    </Button>
                  )}
                </>
              )}
              {ret.status === 'paused' && (
                <>
                  <Button size="sm" variant="outline" className="rounded-full flex-1 text-xs" onClick={() => handleAction(ret.id, 'active')}>
                    Resume
                  </Button>
                  <Button size="sm" variant="ghost" className="rounded-full text-xs text-destructive" onClick={() => handleAction(ret.id, 'cancelled')}>
                    Cancel
                  </Button>
                </>
              )}
              {ret.status === 'pending' && (
                isDev ? (
                  <>
                    <Button size="sm" className="rounded-full flex-1 bg-accent text-accent-foreground hover:opacity-90 text-xs" onClick={() => handleAction(ret.id, 'active')}>
                      Accept
                    </Button>
                    <Button size="sm" variant="ghost" className="rounded-full text-xs text-destructive" onClick={() => handleAction(ret.id, 'cancelled')}>
                      Decline
                    </Button>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">Waiting for developer to accept...</span>
                )
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
