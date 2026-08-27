import { supabase } from '@/lib/supabaseClient';

type NotificationType = 'help_request' | 'match_found' | 'message' | 'session_start' | 'session_end' | 'review' | 'system' | 'credit';

export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  body?: string,
  metadata?: Record<string, any>
) {
  const { data, error } = await supabase.rpc('create_notification', {
    p_user_id: userId,
    p_type: type,
    p_title: title,
    p_body: body || null,
    p_metadata: metadata || {},
  });
  if (error) console.error('Failed to create notification:', error);
  return data;
}
