import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useJobSession, useApproveSession, useRequestRevision, useDisputeSession } from '@/hooks/useJobSession';
import { useAuth } from '@/contexts/AuthContext';
import { PixelCheck, PixelLightning, PixelStar } from './PixelIcons';
import { formatTokens } from '@/lib/pricing';

interface Props {
  helpRequestId: string;
}

export default function ApprovalCard({ helpRequestId }: Props) {
  const { user } = useAuth();
  const { data: session } = useJobSession(helpRequestId);
  const approve = useApproveSession();
  const requestRevision = useRequestRevision();
  const dispute = useDisputeSession();
  const [showDispute, setShowDispute] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [timeLeft, setTimeLeft] = useState('');

  // Countdown timer
  useEffect(() => {
    if (!session?.auto_approve_at) return;
    const interval = setInterval(() => {
      const ms = new Date(session.auto_approve_at!).getTime() - Date.now();
      if (ms <= 0) {
        setTimeLeft('Auto-approving...');
        clearInterval(interval);
        return;
      }
      const hours = Math.floor(ms / 3600000);
      const mins = Math.floor((ms % 3600000) / 60000);
      setTimeLeft(`${hours}h ${mins}m`);
    }, 1000);
    return () => clearInterval(interval);
  }, [session?.auto_approve_at]);

  if (!session || !user) return null;
  if (session.status !== 'pending_approval') return null;

  const isClient = user.id === session.client_id;
  const isDev = user.id === session.dev_id;

  const handleApprove = async () => {
    try {
      await approve.mutateAsync(session.id);
      toast.success('Work approved! Developer has been paid.');
    } catch {
      toast.error('Failed to approve');
    }
  };

  const handleRevision = async () => {
    try {
      await requestRevision.mutateAsync(session.id);
      toast.success('Revision requested');
    } catch {
      toast.error('Failed to request revision');
    }
  };

  const handleDispute = async () => {
    if (!disputeReason.trim()) return;
    try {
      await dispute.mutateAsync({ sessionId: session.id, reason: disputeReason });
      toast.success('Dispute opened. Our team will review.');
      setShowDispute(false);
    } catch {
      toast.error('Failed to open dispute');
    }
  };

  return (
    <div className="border border-emerald-500/30 bg-emerald-500/5 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <PixelCheck size={14} />
          <span className="text-sm font-bold text-foreground">Work Submitted</span>
        </div>
        {timeLeft && (
          <span className="text-xs text-muted-foreground bg-secondary px-2.5 py-1 rounded-full">
            Auto-approves in {timeLeft}
          </span>
        )}
      </div>

      {/* Summary */}
      {session.completion_summary && (
        <div className="bg-secondary/50 rounded-lg p-3 mb-3">
          <p className="text-xs text-muted-foreground mb-1">Completion summary:</p>
          <p className="text-sm text-foreground">{session.completion_summary}</p>
        </div>
      )}

      <p className="text-xs text-muted-foreground mb-3">
        Charged: {formatTokens(session.credits_charged)}
      </p>

      {isClient && !showDispute && (
        <div className="flex gap-2">
          <Button
            onClick={handleApprove}
            disabled={approve.isPending}
            className="flex-1 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 gap-1"
          >
            <PixelCheck size={12} white /> Approve
          </Button>
          <Button
            variant="outline"
            onClick={handleRevision}
            disabled={requestRevision.isPending}
            className="flex-1 rounded-full"
          >
            Request Changes
          </Button>
          <Button
            variant="ghost"
            onClick={() => setShowDispute(true)}
            className="rounded-full text-red-500 hover:text-red-400"
          >
            Dispute
          </Button>
        </div>
      )}

      {isClient && showDispute && (
        <div className="space-y-2 mt-2">
          <Textarea
            value={disputeReason}
            onChange={(e) => setDisputeReason(e.target.value)}
            placeholder="Describe the issue..."
            className="rounded-xl min-h-[60px] text-sm"
          />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowDispute(false)} className="rounded-full">Cancel</Button>
            <Button onClick={handleDispute} disabled={dispute.isPending} className="rounded-full bg-red-600 text-white hover:bg-red-700">
              Open Dispute
            </Button>
          </div>
        </div>
      )}

      {isDev && (
        <p className="text-xs text-muted-foreground text-center">
          Waiting for client approval. Auto-approves if no response.
        </p>
      )}
    </div>
  );
}
