import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { toast } from 'sonner';

export interface ContentFlag {
  id: string;
  content_type: 'project' | 'message' | 'profile';
  content_id: string;
  flagged_by: string;
  reason: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  reviewed_by?: string;
  reviewed_at?: string;
  notes?: string;
  created_at: string;
}

// Flag content
export function useFlagContent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ 
      contentType, 
      contentId, 
      reason 
    }: { 
      contentType: string; 
      contentId: string; 
      reason: string; 
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Must be logged in to flag content');

      const { error } = await supabase
        .from('content_flags')
        .insert({
          content_type: contentType,
          content_id: contentId,
          flagged_by: user.id,
          reason,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Content flagged for review');
      qc.invalidateQueries({ queryKey: ['content-flags'] });
    },
  });
}

// Get content flags (admin only)
export function useContentFlags(status?: string) {
  return useQuery({
    queryKey: ['admin', 'content-flags', status],
    queryFn: async () => {
      let query = supabase
        .from('content_flags')
        .select(`
          *,
          flagged_by_user:flagged_by (full_name, email),
          reviewed_by_user:reviewed_by (full_name, email)
        `)
        .order('created_at', { ascending: false });

      if (status && status !== 'all') {
        query = query.eq('status', status);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as ContentFlag[];
    },
  });
}

// Update content flag status (admin only)  
export function useUpdateContentFlag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ 
      flagId, 
      status, 
      notes 
    }: { 
      flagId: string; 
      status: string; 
      notes?: string; 
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Must be logged in');

      const { error } = await supabase
        .from('content_flags')
        .update({
          status,
          notes,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', flagId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Content flag updated');
      qc.invalidateQueries({ queryKey: ['admin', 'content-flags'] });
    },
  });
}

// Auto-moderation functions
export async function moderateText(text: string): Promise<{
  flagged: boolean;
  reasons: string[];
  confidence: number;
}> {
  // Simple keyword-based moderation
  // In production, you'd use a service like OpenAI Moderation API or similar
  
  const inappropriateKeywords = [
    // Explicit content
    'explicit', 'nsfw', 'adult',
    // Harassment
    'hate', 'harassment', 'bully',
    // Spam indicators  
    'click here', 'make money fast', 'guaranteed',
    // Scam indicators
    'free money', 'too good to be true', 'limited time'
  ];

  const spamIndicators = [
    'click here', 'visit now', 'act fast', 'limited time',
    'free money', 'guaranteed', 'no risk'
  ];

  const lowerText = text.toLowerCase();
  const reasons: string[] = [];
  let flagged = false;

  // Check for inappropriate keywords
  for (const keyword of inappropriateKeywords) {
    if (lowerText.includes(keyword)) {
      flagged = true;
      reasons.push('Contains inappropriate content');
      break;
    }
  }

  // Check for spam indicators
  let spamCount = 0;
  for (const indicator of spamIndicators) {
    if (lowerText.includes(indicator)) {
      spamCount++;
    }
  }

  if (spamCount >= 2) {
    flagged = true;
    reasons.push('Appears to be spam');
  }

  // Check for excessive caps
  const capsRatio = (text.match(/[A-Z]/g) || []).length / text.length;
  if (capsRatio > 0.5 && text.length > 20) {
    flagged = true;
    reasons.push('Excessive capitalization');
  }

  // Check for repeated characters
  if (/(.)\1{4,}/.test(text)) {
    flagged = true;
    reasons.push('Contains repeated characters');
  }

  // Simple confidence score
  const confidence = Math.min(reasons.length * 0.3, 1);

  return {
    flagged,
    reasons,
    confidence,
  };
}

export async function moderateProject(project: {
  name: string;
  description?: string;
}): Promise<{
  flagged: boolean;
  reasons: string[];
  confidence: number;
}> {
  const textToCheck = `${project.name} ${project.description || ''}`;
  return await moderateText(textToCheck);
}

// Hook for auto-moderation on content creation
export function useAutoModeration() {
  const flagContent = useFlagContent();

  const checkAndFlag = async (
    content: string,
    contentType: string,
    contentId: string
  ) => {
    const modResult = await moderateText(content);
    
    if (modResult.flagged && modResult.confidence > 0.5) {
      // Auto-flag high confidence inappropriate content
      await flagContent.mutateAsync({
        contentType,
        contentId,
        reason: `Auto-flagged: ${modResult.reasons.join(', ')}`
      });
    }

    return modResult;
  };

  return { checkAndFlag };
}

// Usage tracking for rate limiting
export function useUsageTracking() {
  const incrementUsage = async (action: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.rpc('increment_usage', {
      p_user_id: user.id,
      p_action: action,
    });

    if (error) {
      console.warn('Failed to track usage:', error);
    }
  };

  const checkUsageLimit = async (action: string, limit: number): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase.rpc('check_usage_limit', {
      p_user_id: user.id,
      p_action: action,
      p_limit: limit,
    });

    if (error) {
      console.warn('Failed to check usage limit:', error);
      return true; // Allow on error to prevent blocking users
    }

    return data;
  };

  return { incrementUsage, checkUsageLimit };
}