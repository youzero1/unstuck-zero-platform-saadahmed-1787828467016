import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';

// Stats
export function useAdminStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: async () => {
      const [profiles, projects, transactions, helpRequests] = await Promise.all([
        supabase.from('profiles').select('id, role, credits, is_online'),
        supabase.from('projects').select('id'),
        supabase.from('transactions').select('type, amount'),
        supabase.from('help_requests').select('id, status'),
      ]);

      const users = (profiles.data || []) as any[];
      const devs = users.filter((u: any) => u.role === 'developer');
      const txs = (transactions.data || []) as any[];

      return {
        totalUsers: users.length,
        totalDevelopers: devs.length,
        developersOnline: devs.filter((d: any) => d.is_online).length,
        totalCredits: users.reduce((s: number, u: any) => s + (u.credits || 0), 0),
        totalProjects: (projects.data || []).length,
        activeHelpRequests: ((helpRequests.data || []) as any[]).filter((h: any) => h.status === 'pending' || h.status === 'active').length,
        revenue: txs.filter((t: any) => t.type === 'credit_purchase').reduce((s: number, t: any) => s + t.amount, 0),
      };
    },
  });
}

// Users
export function useAdminUsers(search: string, roleFilter: string, planFilter: string) {
  return useQuery({
    queryKey: ['admin', 'users', search, roleFilter, planFilter],
    queryFn: async () => {
      let q = supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (roleFilter && roleFilter !== 'all') q = q.eq('role', roleFilter);
      if (planFilter && planFilter !== 'all') q = q.eq('plan', planFilter);
      if (search) q = q.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data as any[];
    },
  });
}

// Update user
export function useAdminUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, updates }: { userId: string; updates: Record<string, any> }) => {
      const { error } = await supabase.from('profiles').update(updates).eq('id', userId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

// Grant credits
export function useAdminGrantCredits() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, amount, description }: { userId: string; amount: number; description?: string }) => {
      const { data: profile } = await supabase.from('profiles').select('credits').eq('id', userId).single();
      if (!profile) throw new Error('User not found');

      const newCredits = ((profile as any).credits || 0) + amount;
      const { error: updateErr } = await supabase.from('profiles').update({ credits: newCredits }).eq('id', userId);
      if (updateErr) throw updateErr;

      const { error: txErr } = await supabase.from('transactions').insert({
        user_id: userId,
        type: 'credit_purchase',
        amount,
        description: description || `Admin granted ${amount} credits`,
      });
      if (txErr) throw txErr;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

// Projects
export function useAdminProjects(search: string) {
  return useQuery({
    queryKey: ['admin', 'projects', search],
    queryFn: async () => {
      let q = supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (search) q = q.ilike('name', `%${search}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data as any[];
    },
  });
}

// Delete project
export function useAdminDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (projectId: string) => {
      const { error } = await supabase.from('projects').delete().eq('id', projectId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

// Toggle project public
export function useAdminToggleProjectPublic() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ projectId, isPublic }: { projectId: string; isPublic: boolean }) => {
      const { error } = await supabase.from('projects').update({ is_public: isPublic }).eq('id', projectId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

// Transactions
export function useAdminTransactions(typeFilter: string, startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: ['admin', 'transactions', typeFilter, startDate, endDate],
    queryFn: async () => {
      let q = supabase.from('transactions').select('*').order('created_at', { ascending: false });
      if (typeFilter && typeFilter !== 'all') q = q.eq('type', typeFilter);
      if (startDate) q = q.gte('created_at', startDate);
      if (endDate) q = q.lte('created_at', endDate);
      const { data, error } = await q;
      if (error) throw error;
      return data as any[];
    },
  });
}

// Developers
export function useAdminDevelopers() {
  return useQuery({
    queryKey: ['admin', 'developers'],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('role', 'developer').order('created_at', { ascending: false });
      if (error) throw error;
      return data as any[];
    },
  });
}

// Credit stats
export function useAdminCreditStats() {
  return useQuery({
    queryKey: ['admin', 'creditStats'],
    queryFn: async () => {
      const [profiles, transactions] = await Promise.all([
        supabase.from('profiles').select('credits'),
        supabase.from('transactions').select('type, amount'),
      ]);
      const txs = (transactions.data || []) as any[];
      return {
        totalInSystem: ((profiles.data || []) as any[]).reduce((s: number, p: any) => s + (p.credits || 0), 0),
        purchased: txs.filter((t: any) => t.type === 'credit_purchase').reduce((s: number, t: any) => s + t.amount, 0),
        spentOnDevs: txs.filter((t: any) => t.type === 'dev_payment').reduce((s: number, t: any) => s + Math.abs(t.amount), 0),
        earnedByDevs: txs.filter((t: any) => t.type === 'dev_earning').reduce((s: number, t: any) => s + t.amount, 0),
      };
    },
  });
}

// Analytics
export function useAdminAnalytics(dateRange: string) {
  return useQuery({
    queryKey: ['admin', 'analytics', dateRange],
    queryFn: async () => {
      const startDate = new Date();
      const days = dateRange === '90d' ? 90 : dateRange === '30d' ? 30 : 7;
      startDate.setDate(startDate.getDate() - days);
      const startIso = startDate.toISOString();

      const [profiles, devApplications, waitlist, sessions, transactions] = await Promise.all([
        supabase.from('profiles').select('id, role, is_online, created_at, is_founding_dev'),
        supabase.from('dev_applications').select('id, status, launch_cohort, availability, created_at'),
        supabase.from('waitlist' as any).select('id, audience_segment, created_at'),
        supabase.from('job_sessions' as any).select('id, status, credits_charged, created_at, resolved_at'),
        supabase.from('transactions').select('type, amount, created_at').gte('created_at', startIso),
      ]);

      const users = (profiles.data || []) as any[];
      const apps = (devApplications.data || []) as any[];
      const waitlistRows = (waitlist.data || []) as any[];
      const sessionRows = (sessions.data || []) as any[];
      const txs = (transactions.data || []) as any[];
      const completedSessions = sessionRows.filter((s) => ['approved', 'auto_approved'].includes(s.status));
      const sessionCredits = sessionRows.reduce((sum, s) => sum + (Number(s.credits_charged) || 0), 0);
      const paidIntent = txs.filter((t) => t.type === 'credit_purchase').reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

      const segmentCounts = waitlistRows.reduce((acc, row) => {
        const segments = String(row.audience_segment || 'build-on-summon')
          .split(',')
          .map((segment) => segment.trim())
          .filter(Boolean);
        segments.forEach((key) => {
          acc[key] = (acc[key] || 0) + 1;
        });
        return acc;
      }, {} as Record<string, number>);

      const dayMap = new Map<string, { date: string; signups: number }>();
      for (let i = days - 1; i >= 0; i -= 1) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        dayMap.set(key, { date: key.slice(5), signups: 0 });
      }
      waitlistRows.forEach((row) => {
        const key = String(row.created_at || '').slice(0, 10);
        const day = dayMap.get(key);
        if (day) day.signups += 1;
      });

      return {
        overview: {
          totalSignups: waitlistRows.length,
          activeUsers: users.filter((u: any) => u.is_online).length,
          buildSuccessRate: sessionRows.length ? Math.round((completedSessions.length / sessionRows.length) * 100) : 0,
          avgSessionTime: 0,
        },
        fundraising: {
          devApplicants: apps.length,
          vettedDevelopers: apps.filter((a) => a.status === 'approved').length,
          pendingDevelopers: apps.filter((a) => a.status === 'pending').length,
          certifiedActiveDevs: users.filter((u) => u.role === 'developer' && u.is_founding_dev).length,
          userWaitlist: (segmentCounts['build-on-summon'] || 0) + (segmentCounts.builder || 0) + (segmentCounts.founder || 0) + (segmentCounts.agency || 0),
          pluginWaitlist: (segmentCounts['existing-platforms'] || 0) + (segmentCounts.plugin || 0),
          developerWaitlist: segmentCounts.developer || 0,
          completedSessions: completedSessions.length,
          totalSessions: sessionRows.length,
          sessionCredits,
          paidIntent,
          satisfactionRate: 0,
          repeatIntentRate: 0,
        },
        dailySignups: Array.from(dayMap.values()),
        popularTemplates: [],
        userGrowth: [],
        retention: [],
        userRoles: ['user', 'developer', 'admin'].map((role) => ({
          role,
          count: users.filter((u) => u.role === role).length,
        })),
        revenue: { mrr: 0, arpu: 0, churnRate: 0 },
        revenueChart: [],
        featureUsage: Object.entries(segmentCounts).map(([feature, uses]) => ({ feature, uses })),
        buildSuccess: [],
      } as any;
    },
  });
}

// Marketplace admin
export function useAdminMarketplace(search: string, statusFilter: string) {
  return useQuery({
    queryKey: ['admin', 'marketplace', search, statusFilter],
    queryFn: async () => {
      let q = supabase.from('help_requests').select('*').order('created_at', { ascending: false });
      if (statusFilter && statusFilter !== 'all') q = q.eq('status', statusFilter);
      if (search) q = q.ilike('description', `%${search}%`);
      const { data, error } = await q;
      if (error) throw error;
      return { requests: data as any[], developers: [] };
    },
  });
}

export function useAdminUpdateHelpRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ requestId, updates }: { requestId: string; updates: Record<string, any> }) => {
      const { error } = await supabase.from('help_requests').update(updates).eq('id', requestId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}

// Settings
export function useAdminSettings() {
  return useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: async () => {
      // Stub: settings would come from a settings table
      return {} as any;
    },
  });
}

export function useAdminUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ section, data }: { section: string; data: Record<string, any> }) => {
      // Stub: would update settings table
      console.log('Updating settings:', section, data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });
}
