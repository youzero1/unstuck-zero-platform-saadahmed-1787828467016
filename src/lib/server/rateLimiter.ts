/**
 * Rate limiting for AI build functions.
 * Checks build_usage table and enforces per-tier limits.
 */

interface RateLimitResult {
  allowed: boolean;
  error?: string;
  rateLimited?: boolean;
}

const LIMITS: Record<string, { hourly: number; daily: number }> = {
  free: { hourly: 10, daily: 30 },
  pro: { hourly: 50, daily: 200 },
};

export async function checkRateLimit(
  supabase: any,
  userId: string,
  functionName: string,
  isByok: boolean,
): Promise<RateLimitResult> {
  if (isByok) return { allowed: true };
  if (!userId) return { allowed: true };

  try {
  // Get user's plan
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('plan')
    .eq('user_id', userId)
    .maybeSingle();

  const plan = sub?.plan || 'free';
  const limits = LIMITS[plan] || LIMITS['free']!;

  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();

  // Count hourly usage
  const { count: hourlyCount } = await supabase
    .from('build_usage')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', oneHourAgo);

  if ((hourlyCount || 0) >= limits!.hourly) {
    const tierMsg = plan === 'free'
      ? `Free tier: ${limits!.hourly} builds/hour. Upgrade to Pro for more.`
      : `Pro tier: ${limits!.hourly} builds/hour limit reached.`;
    return { allowed: false, error: `Rate limit reached. ${tierMsg}`, rateLimited: true };
  }

  // Count daily usage
  const { count: dailyCount } = await supabase
    .from('build_usage')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', oneDayAgo);

  if ((dailyCount || 0) >= limits!.daily) {
    const tierMsg = plan === 'free'
      ? `Free tier: ${limits!.daily} builds/day. Upgrade to Pro for more.`
      : `Pro tier: ${limits!.daily} builds/day limit reached.`;
    return { allowed: false, error: `Rate limit reached. ${tierMsg}`, rateLimited: true };
  }

  return { allowed: true };
  } catch (e) {
    console.error('Rate limit check failed, allowing request:', e);
    return { allowed: true };
  }
}

export async function logBuildUsage(
  supabase: any,
  userId: string,
  functionName: string,
): Promise<void> {
  try {
    await supabase.from('build_usage').insert({
      user_id: userId,
      function_name: functionName,
    });
  } catch (e) {
    console.error('Failed to log build usage:', e);
  }
}
