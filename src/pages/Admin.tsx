import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, FolderKanban, Shield, Activity, Search, Zap, CreditCard, Download, Trash2, Copy, Tag, Mail, Ticket, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { useAdminStats, useAdminUsers, useAdminProjects, useAdminUpdateUser, useAdminGrantCredits, useAdminDeleteProject } from "@/hooks/useAdmin";

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

type Tab = "users" | "projects" | "waitlist" | "promos" | "invites" | "dev-applications";

export default function Admin() {
  const [tab, setTab] = useState<Tab>("users");
  const [userSearch, setUserSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const { data: stats } = useAdminStats();
  const { data: users } = useAdminUsers(userSearch, "all", "all");
  const { data: projects } = useAdminProjects(projectSearch);
  const updateUser = useAdminUpdateUser();
  const grantCredits = useAdminGrantCredits();
  const deleteProject = useAdminDeleteProject();

  // Waitlist state
  const [waitlistSearch, setWaitlistSearch] = useState("");
  const [waitlist, setWaitlist] = useState<any[]>([]);
  const [waitlistLoading, setWaitlistLoading] = useState(false);

  // Promo codes state
  const [promoCodes, setPromoCodes] = useState<any[]>([]);
  const [promoForm, setPromoForm] = useState({ code: "", credits: 100, max_uses: "", expires_at: "" });
  const [promoLoading, setPromoLoading] = useState(false);

  // Invite codes state
  const [inviteCodes, setInviteCodes] = useState<any[]>([]);
  const [inviteForm, setInviteForm] = useState({ code: "", max_uses: 10, label: "" });
  const [inviteLoading, setInviteLoading] = useState(false);

  // Dev applications state
  const [devApplications, setDevApplications] = useState<any[]>([]);
  const [devAppLoading, setDevAppLoading] = useState(false);

  const fetchWaitlist = async () => {
    setWaitlistLoading(true);
    let q = supabase.from("waitlist" as any).select("*").order("created_at", { ascending: true });
    if (waitlistSearch) q = q.ilike("email", `%${waitlistSearch}%`);
    const { data, error } = await q;
    if (error) toast.error(error.message);
    else setWaitlist((data as any[]) || []);
    setWaitlistLoading(false);
  };

  const fetchPromos = async () => {
    setPromoLoading(true);
    const { data, error } = await supabase.from("promo_codes" as any).select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setPromoCodes((data as any[]) || []);
    setPromoLoading(false);
  };

  const fetchInvites = async () => {
    setInviteLoading(true);
    const { data, error } = await supabase.from("invite_codes" as any).select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setInviteCodes((data as any[]) || []);
    setInviteLoading(false);
  };

  useEffect(() => {
    if (tab === "waitlist") fetchWaitlist();
    if (tab === "promos") fetchPromos();
    if (tab === "invites") fetchInvites();
    if (tab === "dev-applications") fetchDevApplications();
  }, [tab]);

  useEffect(() => {
    if (tab === "waitlist") {
      const t = setTimeout(fetchWaitlist, 300);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [waitlistSearch]);

  const handleGrantCredits = async (userId: string, name: string) => {
    try {
      await grantCredits.mutateAsync({ userId, amount: 100, description: "Admin grant" });
      toast.success(`Granted 100 credits to ${name}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleToggleRole = async (userId: string, currentRole: string) => {
    const cycle: Record<string, string> = { user: "developer", developer: "admin", admin: "user" };
    const newRole = cycle[currentRole] || "user";
    try {
      await updateUser.mutateAsync({ userId, updates: { role: newRole } as any });
      toast.success(`Role updated to ${newRole}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleMakeAdmin = async (userId: string, name: string) => {
    if (!window.confirm(`Make ${name || "this user"} an admin?`)) return;
    try {
      await updateUser.mutateAsync({ userId, updates: { role: "admin" } as any });
      toast.success(`${name || "User"} is now an admin`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDeleteWaitlistEntry = async (id: string) => {
    if (!window.confirm("Delete this waitlist entry?")) return;
    const { error } = await supabase.from("waitlist" as any).delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); fetchWaitlist(); }
  };

  const exportWaitlistCSV = () => {
    if (!waitlist.length) return;
    const headers = ["email", "full_name", "audience_segment", "company", "role", "location", "use_case", "position", "referral_code", "referral_count", "referred_by", "created_at"];
    const csv = [headers.join(","), ...waitlist.map(w => headers.map(h => `"${h === "location" ? getWaitlistLocation(w) : (w as any)[h] ?? ""}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "waitlist.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const getWaitlistLocation = (entry: any) => {
    if (entry.location) return entry.location;
    const useCase = String(entry.use_case || "");
    return useCase.startsWith("location:") ? useCase.slice("location:".length) : "";
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoForm.code.trim()) { toast.error("Code is required"); return; }
    const { data: session } = await supabase.auth.getUser();
    const insert: any = {
      code: promoForm.code.trim().toUpperCase(),
      credits: promoForm.credits,
      created_by: session.user?.id,
    };
    if (promoForm.max_uses) insert.max_uses = parseInt(promoForm.max_uses);
    if (promoForm.expires_at) insert.expires_at = new Date(promoForm.expires_at).toISOString();
    const { error } = await supabase.from("promo_codes" as any).insert(insert);
    if (error) toast.error(error.message);
    else { toast.success("Promo code created"); setPromoForm({ code: "", credits: 100, max_uses: "", expires_at: "" }); fetchPromos(); }
  };

  const handleTogglePromoActive = async (id: string, current: boolean) => {
    const { error } = await supabase.from("promo_codes" as any).update({ is_active: !current }).eq("id", id);
    if (error) toast.error(error.message);
    else fetchPromos();
  };

  const handleDeletePromo = async (id: string) => {
    if (!window.confirm("Delete this promo code?")) return;
    const { error } = await supabase.from("promo_codes" as any).delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); fetchPromos(); }
  };

  const fetchDevApplications = async () => {
    setDevAppLoading(true);
    const { data, error } = await supabase
      .from("dev_applications")
      .select(`
        *,
        profiles:user_id (
          id,
          full_name,
          email,
          avatar_url
        )
      `)
      .order("created_at", { ascending: false });
    
    if (error) toast.error(error.message);
    else setDevApplications(data || []);
    setDevAppLoading(false);
  };

  const handleApproveApplication = async (applicationId: string) => {
    if (!confirm("Approve this developer application?")) return;
    setDevAppLoading(true);
    
    const { data, error } = await supabase.rpc('approve_dev_application', {
      application_id_param: applicationId
    });
    
    if (error) {
      toast.error("Failed to approve: " + error.message);
    } else if (data) {
      toast.success("Application approved! Developer is now certified for the vetted network.");
      fetchDevApplications();
    } else {
      toast.error("Cannot approve this developer application right now.");
    }
    setDevAppLoading(false);
  };

  const handleRejectApplication = async (applicationId: string) => {
    if (!confirm("Reject this developer application?")) return;
    
    const { error } = await supabase
      .from("dev_applications")
      .update({ status: 'rejected' })
      .eq("id", applicationId);
      
    if (error) {
      toast.error("Failed to reject: " + error.message);
    } else {
      toast.success("Application rejected");
      fetchDevApplications();
    }
  };

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: "users", label: "Users", icon: Users },
    { key: "projects", label: "Projects", icon: FolderKanban },
    { key: "dev-applications", label: "Dev Applications", icon: UserCheck },
    { key: "waitlist", label: "Waitlist", icon: Mail },
    { key: "promos", label: "Promo Codes", icon: Tag },
    { key: "invites", label: "Invite Codes", icon: Ticket },
  ];

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-10">
        <div>
          <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage users, projects, and platform settings.</p>
        </div>
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-accent" />
          <span className="text-sm font-medium text-accent">Admin Access</span>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 mb-6 md:mb-10">
        {[
          { label: "Total Users", value: stats?.totalUsers ?? "-", icon: Users },
          { label: "Active Projects", value: stats?.totalProjects ?? "-", icon: FolderKanban },
          { label: "Devs Online", value: stats?.developersOnline ?? "-", icon: Activity },
          { label: "Total Credits", value: stats?.totalCredits?.toLocaleString() ?? "-", icon: Zap },
        ].map((s) => (
          <div key={s.label} className="editorial-card p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-muted-foreground">{s.label}</span>
              <s.icon className="w-4 h-4 text-accent" />
            </div>
            <span className="font-pixel text-3xl font-bold text-foreground">{s.value}</span>
          </div>
        ))}
      </motion.div>

      {/* Tab Nav */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1.5} className="flex gap-1 mb-6 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              tab === t.key ? "bg-accent text-accent-foreground" : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
            }`}>
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </motion.div>

      {/* Users Tab */}
      {tab === "users" && (
        <motion.div initial="hidden" animate="visible" variants={fade} custom={2} className="mb-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
            <h2 className="font-pixel text-xl font-bold text-foreground">Users</h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search users..." value={userSearch} onChange={e => setUserSearch(e.target.value)} className="pl-9 rounded-xl" />
            </div>
          </div>
          <div className="editorial-card overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left p-4 font-semibold text-foreground">Name</th>
                  <th className="text-left p-4 font-semibold text-foreground">Email</th>
                  <th className="text-left p-4 font-semibold text-foreground">Role</th>
                  <th className="text-left p-4 font-semibold text-foreground">Credits</th>
                  <th className="text-left p-4 font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(users || []).map((u) => (
                  <tr key={u.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="p-4 font-medium text-foreground">{u.full_name || "-"}</td>
                    <td className="p-4 text-muted-foreground">{u.email || "-"}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                        u.role === "admin" ? "bg-accent/10 text-accent" : u.role === "developer" ? "bg-emerald-100 text-emerald-800" : "bg-secondary text-muted-foreground"
                      }`}>{u.role}</span>
                    </td>
                    <td className="p-4 text-muted-foreground">{u.credits}</td>
                    <td className="p-4 flex gap-1 flex-wrap">
                      <Button variant="ghost" size="sm" className="text-xs" onClick={() => handleGrantCredits(u.id, u.full_name || "User")}>
                        <CreditCard className="w-3 h-3 mr-1" /> +100
                      </Button>
                      <Button variant="ghost" size="sm" className="text-xs" onClick={() => handleToggleRole(u.id, u.role)}>
                        Toggle Role
                      </Button>
                      {u.role !== "admin" && (
                        <Button variant="ghost" size="sm" className="text-xs text-accent" onClick={() => handleMakeAdmin(u.id, u.full_name || "User")}>
                          <Shield className="w-3 h-3 mr-1" /> Make Admin
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Projects Tab */}
      {tab === "projects" && (
        <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
            <h2 className="font-pixel text-xl font-bold text-foreground">Projects</h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search projects..." value={projectSearch} onChange={e => setProjectSearch(e.target.value)} className="pl-9 rounded-xl" />
            </div>
          </div>
          <div className="editorial-card overflow-x-auto">
            <table className="w-full text-sm min-w-[500px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left p-4 font-semibold text-foreground">Project</th>
                  <th className="text-left p-4 font-semibold text-foreground">Status</th>
                  <th className="text-left p-4 font-semibold text-foreground">Created</th>
                  <th className="text-left p-4 font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(projects || []).map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="p-4 font-medium text-foreground">{p.name}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                        p.status === "deployed" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}>{p.status}</span>
                    </td>
                    <td className="p-4 text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <Button variant="ghost" size="sm" className="text-xs text-destructive" onClick={() => {
                        deleteProject.mutateAsync(p.id).then(() => toast.success("Deleted")).catch(e => toast.error(e.message));
                      }}>Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Waitlist Tab */}
      {tab === "waitlist" && (
        <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <h2 className="font-pixel text-xl font-bold text-foreground">Waitlist</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-accent/10 text-accent">{waitlist.length} signups</span>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search by email..." value={waitlistSearch} onChange={e => setWaitlistSearch(e.target.value)} className="pl-9 rounded-xl" />
              </div>
              <Button variant="outline" size="sm" onClick={exportWaitlistCSV} className="shrink-0">
                <Download className="w-3.5 h-3.5 mr-1" /> CSV
              </Button>
            </div>
          </div>
          <div className="editorial-card overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left p-4 font-semibold text-foreground">#</th>
                  <th className="text-left p-4 font-semibold text-foreground">Email</th>
                  <th className="text-left p-4 font-semibold text-foreground">Name</th>
                  <th className="text-left p-4 font-semibold text-foreground">Segment</th>
                  <th className="text-left p-4 font-semibold text-foreground">Company</th>
                  <th className="text-left p-4 font-semibold text-foreground">Role</th>
                  <th className="text-left p-4 font-semibold text-foreground">Location</th>
                  <th className="text-left p-4 font-semibold text-foreground">Use Case</th>
                  <th className="text-left p-4 font-semibold text-foreground">Referral Code</th>
                  <th className="text-left p-4 font-semibold text-foreground">Referrals</th>
                  <th className="text-left p-4 font-semibold text-foreground">Referred By</th>
                  <th className="text-left p-4 font-semibold text-foreground">Signed Up</th>
                  <th className="text-left p-4 font-semibold text-foreground"></th>
                </tr>
              </thead>
              <tbody>
                {waitlistLoading ? (
                  <tr><td colSpan={13} className="p-4 text-center text-muted-foreground">Loading...</td></tr>
                ) : waitlist.length === 0 ? (
                  <tr><td colSpan={13} className="p-4 text-center text-muted-foreground">No entries found.</td></tr>
                ) : waitlist.map((w, i) => (
                  <tr key={w.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="p-4 text-muted-foreground">{w.position ?? i + 1}</td>
                    <td className="p-4 font-medium text-foreground">{w.email}</td>
                    <td className="p-4 text-muted-foreground">{w.full_name || "-"}</td>
                    <td className="p-4 text-muted-foreground capitalize">{w.audience_segment || "builder"}</td>
                    <td className="p-4 text-muted-foreground">{w.company || "-"}</td>
                    <td className="p-4 text-muted-foreground">{w.role || "-"}</td>
                    <td className="p-4 text-muted-foreground">{getWaitlistLocation(w) || "-"}</td>
                    <td className="p-4 text-muted-foreground max-w-[220px] truncate">{w.use_case || "-"}</td>
                    <td className="p-4 text-muted-foreground font-mono text-xs">{w.referral_code || "-"}</td>
                    <td className="p-4 text-muted-foreground">{w.referral_count ?? 0}</td>
                    <td className="p-4 text-muted-foreground text-xs">{w.referred_by || "-"}</td>
                    <td className="p-4 text-muted-foreground">{new Date(w.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <Button variant="ghost" size="sm" className="text-xs text-destructive" onClick={() => handleDeleteWaitlistEntry(w.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Promo Codes Tab */}
      {tab === "promos" && (
        <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
          <h2 className="font-pixel text-xl font-bold text-foreground mb-5">Promo Codes</h2>

          {/* Create form */}
          <div className="editorial-card p-6 mb-6">
            <h3 className="text-sm font-semibold text-foreground mb-3">Create New Code</h3>
            <form onSubmit={handleCreatePromo} className="flex flex-wrap gap-3 items-end">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Code</label>
                <Input value={promoForm.code} onChange={e => setPromoForm(f => ({ ...f, code: e.target.value }))} placeholder="SUMMER50" className="w-40 rounded-xl" required />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Credits</label>
                <Input type="number" value={promoForm.credits} onChange={e => setPromoForm(f => ({ ...f, credits: parseInt(e.target.value) || 0 }))} className="w-24 rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Max Uses</label>
                <Input type="number" value={promoForm.max_uses} onChange={e => setPromoForm(f => ({ ...f, max_uses: e.target.value }))} placeholder="∞" className="w-24 rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Expires</label>
                <Input type="date" value={promoForm.expires_at} onChange={e => setPromoForm(f => ({ ...f, expires_at: e.target.value }))} className="w-40 rounded-xl" />
              </div>
              <Button type="submit" size="sm" className="bg-accent text-accent-foreground hover:opacity-90 rounded-full">
                <Tag className="w-3.5 h-3.5 mr-1" /> Create
              </Button>
            </form>
          </div>

          {/* Table */}
          <div className="editorial-card overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left p-4 font-semibold text-foreground">Code</th>
                  <th className="text-left p-4 font-semibold text-foreground">Credits</th>
                  <th className="text-left p-4 font-semibold text-foreground">Uses</th>
                  <th className="text-left p-4 font-semibold text-foreground">Expires</th>
                  <th className="text-left p-4 font-semibold text-foreground">Active</th>
                  <th className="text-left p-4 font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {promoLoading ? (
                  <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">Loading...</td></tr>
                ) : promoCodes.length === 0 ? (
                  <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">No promo codes yet.</td></tr>
                ) : promoCodes.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="p-4 font-mono font-bold text-foreground">{p.code}</td>
                    <td className="p-4 text-accent font-medium">{p.credits}</td>
                    <td className="p-4 text-muted-foreground">{p.current_uses}/{p.max_uses ?? "∞"}</td>
                    <td className="p-4 text-muted-foreground">{p.expires_at ? new Date(p.expires_at).toLocaleDateString() : "Never"}</td>
                    <td className="p-4">
                      <button onClick={() => handleTogglePromoActive(p.id, p.is_active)}
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold cursor-pointer ${p.is_active ? "bg-emerald-100 text-emerald-800" : "bg-secondary text-muted-foreground"}`}>
                        {p.is_active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="p-4 flex gap-1">
                      <Button variant="ghost" size="sm" className="text-xs" onClick={() => { navigator.clipboard.writeText(p.code); toast.success("Copied!"); }}>
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-xs text-destructive" onClick={() => handleDeletePromo(p.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Invite Codes Tab */}
      {tab === "invites" && (
        <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
          <h2 className="font-pixel text-xl font-bold text-foreground mb-5">Invite Codes</h2>
          
          {/* Create invite form */}
          <div className="editorial-card p-5 mb-6">
            <h3 className="font-semibold text-sm mb-3">Create Invite Code</h3>
            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Code</label>
                <Input className="w-48 rounded-xl font-mono uppercase" placeholder="SUMMON-XXXX" value={inviteForm.code}
                  onChange={e => setInviteForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Max Uses</label>
                <Input type="number" className="w-24 rounded-xl" value={inviteForm.max_uses}
                  onChange={e => setInviteForm(f => ({ ...f, max_uses: Number(e.target.value) }))} />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Label (optional)</label>
                <Input className="w-48 rounded-xl" placeholder="e.g. Wa'il's friends" value={inviteForm.label}
                  onChange={e => setInviteForm(f => ({ ...f, label: e.target.value }))} />
              </div>
              <Button className="bg-accent text-white rounded-xl" onClick={async () => {
                if (!inviteForm.code) { toast.error("Code required"); return; }
                const { error } = await supabase.from("invite_codes" as any).insert({
                  code: inviteForm.code, max_uses: inviteForm.max_uses || null, label: inviteForm.label || null
                });
                if (error) toast.error(error.message);
                else { toast.success("Invite code created!"); setInviteForm({ code: "", max_uses: 10, label: "" }); fetchInvites(); }
              }}>Create</Button>
            </div>
          </div>

          {/* Invite codes table */}
          <div className="editorial-card overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left p-4 font-semibold">Code</th>
                  <th className="text-left p-4 font-semibold">Label</th>
                  <th className="text-left p-4 font-semibold">Uses</th>
                  <th className="text-left p-4 font-semibold">Status</th>
                  <th className="text-left p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {inviteCodes.map(ic => (
                  <tr key={ic.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                    <td className="p-4 font-mono font-bold text-foreground">{ic.code}</td>
                    <td className="p-4 text-muted-foreground">{ic.label || "-"}</td>
                    <td className="p-4 text-muted-foreground">{ic.current_uses}/{ic.max_uses ?? "∞"}</td>
                    <td className="p-4">
                      <button onClick={async () => {
                        await supabase.from("invite_codes" as any).update({ is_active: !ic.is_active }).eq("id", ic.id);
                        fetchInvites();
                      }} className={`text-xs px-2.5 py-0.5 rounded-full font-semibold cursor-pointer ${ic.is_active ? "bg-emerald-100 text-emerald-800" : "bg-secondary text-muted-foreground"}`}>
                        {ic.is_active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="p-4 flex gap-1">
                      <Button variant="ghost" size="sm" className="text-xs" onClick={() => {
                        navigator.clipboard.writeText(`https://summon.dev/signup?invite=${ic.code}`);
                        toast.success("Invite link copied!");
                      }}><Copy className="w-3 h-3" /></Button>
                      <Button variant="ghost" size="sm" className="text-xs text-destructive" onClick={async () => {
                        await supabase.from("invite_codes" as any).delete().eq("id", ic.id);
                        fetchInvites();
                        toast.success("Deleted");
                      }}><Trash2 className="w-3 h-3" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Dev Applications Tab */}
      {tab === "dev-applications" && (
        <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
          <h2 className="font-pixel text-xl font-bold text-foreground mb-5">Developer Applications</h2>
          
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total Applications", value: devApplications.length, color: "text-blue-500" },
              { label: "Pending", value: devApplications.filter(app => app.status === 'pending').length, color: "text-yellow-500" },
              { label: "Approved", value: devApplications.filter(app => app.status === 'approved').length, color: "text-green-500" },
              { label: "Rejected", value: devApplications.filter(app => app.status === 'rejected').length, color: "text-red-500" }
            ].map(({ label, value, color }) => (
              <div key={label} className="editorial-card p-4 text-center">
                <div className={`font-pixel text-2xl font-bold ${color}`}>{value}</div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>

          {/* Applications table */}
          <div className="editorial-card overflow-x-auto">
            <table className="w-full text-sm min-w-[980px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left p-4 font-semibold">Developer</th>
                  <th className="text-left p-4 font-semibold">Specialties</th>
                  <th className="text-left p-4 font-semibold">Experience</th>
                  <th className="text-left p-4 font-semibold">Availability</th>
                  <th className="text-left p-4 font-semibold">Evidence</th>
                  <th className="text-left p-4 font-semibold">Status</th>
                  <th className="text-left p-4 font-semibold">Applied</th>
                  <th className="text-left p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {devAppLoading ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-muted-foreground">
                      Loading applications...
                    </td>
                  </tr>
                ) : devApplications.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-muted-foreground">
                      No applications found.
                    </td>
                  </tr>
                ) : (
                  devApplications.map((app) => (
                    <tr key={app.id} className="border-b border-border">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {app.profiles?.avatar_url ? (
                            <img 
                              src={app.profiles.avatar_url} 
                              alt="" 
                              className="w-8 h-8 rounded-full"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                              <UserCheck className="w-4 h-4 text-accent" />
                            </div>
                          )}
                          <div>
                            <div className="font-medium">{app.profiles?.full_name}</div>
                            <div className="text-xs text-muted-foreground">{app.profiles?.email}</div>
                            {app.location && (
                              <div className="text-xs text-muted-foreground">{app.location}</div>
                            )}
                            {app.github_username && (
                              <div className="text-xs text-muted-foreground">@{app.github_username}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {(app.specialties || []).slice(0, 3).map((skill: string) => (
                            <span key={skill} className="px-2 py-0.5 bg-accent/10 text-accent rounded-[0.25rem] text-xs">
                              {skill}
                            </span>
                          ))}
                          {(app.specialties || []).length > 3 && (
                            <span className="px-2 py-0.5 bg-muted text-muted-foreground rounded-[0.25rem] text-xs">
                              +{app.specialties.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 capitalize">{app.experience_level}</td>
                      <td className="p-4">
                        <div className="text-sm">{app.availability || "-"}</div>
                        <div className="text-xs text-muted-foreground">
                          {app.hourly_rate_min && app.hourly_rate_max 
                            ? `$${app.hourly_rate_min}-${app.hourly_rate_max}/hr`
                            : "Rate not set"
                          }
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1 text-xs">
                          {app.resume_url && <a className="text-accent hover:underline" href={app.resume_url} target="_blank" rel="noreferrer">Resume</a>}
                          {app.linkedin_url && <a className="text-accent hover:underline" href={app.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a>}
                          {app.work_sample_url && <a className="text-accent hover:underline" href={app.work_sample_url} target="_blank" rel="noreferrer">Work sample</a>}
                          {app.assessment_preference && <span className="text-muted-foreground capitalize">{app.assessment_preference.replace("-", " ")}</span>}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          app.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                          app.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {new Date(app.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          {app.status === 'pending' && (
                            <>
                              <Button 
                                size="sm" 
                                onClick={() => handleApproveApplication(app.id)}
                                disabled={devAppLoading}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                Approve
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => handleRejectApplication(app.id)}
                                disabled={devAppLoading}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          {app.motivation && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => alert(app.motivation)}
                            >
                              View Motivation
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
