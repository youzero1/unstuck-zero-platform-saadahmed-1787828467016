import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useJobSession, useMarkComplete } from '@/hooks/useJobSession';
import { useAuth } from '@/contexts/AuthContext';
import { PixelCheck, PixelLightning } from './PixelIcons';
import { formatTokens } from '@/lib/pricing';

interface Props {
  helpRequestId: string;
}

export default function SessionControls({ helpRequestId }: Props) {
  const { user } = useAuth();
  const { data: session } = useJobSession(helpRequestId);
  const markComplete = useMarkComplete();
  const [summary, setSummary] = useState('');
  const [showForm, setShowForm] = useState(false);

  if (!session || !user) return null;

  const isDev = user.id === session.dev_id;
  if (!isDev) return null;

  // Only show for active or revision sessions
  if (!['active', 'revision'].includes(session.status)) return null;

  const handleSubmit = async () => {
    if (!summary.trim()) {
      toast.error('Please describe what you completed');
      return;
    }
    try {
      await markComplete.mutateAsync({ sessionId: session.id, summary });
      toast.success('Marked complete! Client has 24h to review.');
      setShowForm(false);
    } catch {
      toast.error('Failed to mark complete');
    }
  };

  return (
    <div className="border border-accent/30 bg-accent/5 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <PixelLightning size={14} />
          <span className="text-sm font-bold text-foreground">
            {session.status === 'revision' ? 'Revision Requested' : 'Active Session'}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          Earning: {formatTokens(session.dev_earnings_credits)}
        </span>
      </div>

      {session.status === 'revision' && (
        <p className="text-xs text-amber-500 mb-3">
          Client requested changes. Update your work and mark complete again.
        </p>
      )}

      {!showForm ? (
        <Button
          onClick={() => setShowForm(true)}
          className="w-full rounded-full bg-accent text-white hover:opacity-90 gap-2"
        >
          <PixelCheck size={12} white /> Mark Complete
        </Button>
      ) : (
        <div className="space-y-3">
          <Textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Describe what you completed (client will see this)..."
            className="rounded-xl min-h-[80px] text-sm resize-none"
            autoFocus
          />
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 rounded-full"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={markComplete.isPending || !summary.trim()}
              className="flex-1 rounded-full bg-accent text-white hover:opacity-90 gap-2"
            >
              <PixelCheck size={12} white /> Submit
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
