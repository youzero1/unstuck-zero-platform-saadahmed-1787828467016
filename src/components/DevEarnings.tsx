import { useEarningsSummary } from '@/hooks/useDevEarnings';
import { formatTokens } from '@/lib/pricing';
import { PixelChart, PixelCheck, PixelLightning } from './PixelIcons';

export default function DevEarnings() {
  const { pending, available, paidOut, total, monthlyEarnings, earnings } = useEarningsSummary();

  // Simple bar chart data, last 6 months
  const months = Object.entries(monthlyEarnings)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6);
  const maxBar = Math.max(...months.map(([, v]) => v), 1);

  return (
    <div className="editorial-card p-6">
      <h3 className="font-pixel text-base font-bold text-foreground flex items-center gap-2 mb-4">
        <PixelChart size={16} /> Earnings
      </h3>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-secondary/50 rounded-lg p-3 text-center">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Pending</p>
          <p className="font-pixel text-lg font-bold text-amber-400">{formatTokens(pending)}</p>
        </div>
        <div className="bg-secondary/50 rounded-lg p-3 text-center">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Available</p>
          <p className="font-pixel text-lg font-bold text-emerald-400">{formatTokens(available)}</p>
        </div>
        <div className="bg-secondary/50 rounded-lg p-3 text-center">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Paid Out</p>
          <p className="font-pixel text-lg font-bold text-foreground">{formatTokens(paidOut)}</p>
        </div>
      </div>

      {/* Bar Chart */}
      {months.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-muted-foreground mb-2">Monthly earnings</p>
          <div className="flex items-end gap-1 h-20">
            {months.map(([month, value]) => (
              <div key={month} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-accent/60 rounded-t transition-all"
                  style={{ height: `${(value / maxBar) * 100}%`, minHeight: 2 }}
                />
                <span className="text-[8px] text-muted-foreground">
                  {new Date(month + '-01').toLocaleDateString('en', { month: 'short' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Total */}
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <span className="text-xs text-muted-foreground">Total earned</span>
        <span className="font-pixel text-sm font-bold text-accent">
          {formatTokens(total)}
        </span>
      </div>

      {/* Recent transactions */}
      {earnings.length > 0 && (
        <div className="mt-4">
          <p className="text-xs text-muted-foreground mb-2">Recent</p>
          <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
            {earnings.slice(0, 5).map((e) => (
              <div key={e.id} className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {new Date(e.created_at).toLocaleDateString()}
                </span>
                <span className={`font-bold ${e.status === 'refunded' ? 'text-red-400' : 'text-emerald-400'}`}>
                  {e.status === 'refunded' ? '-' : '+'}{formatTokens(e.amount_credits)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
