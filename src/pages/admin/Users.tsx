import { useState } from "react";
import { motion } from "framer-motion";
import { Users as UsersIcon, Search, MoreVertical, CreditCard, Shield, Ban, Check, X, Mail, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { WaitlistInvites } from "@/components/admin/WaitlistInvites";
import { useAdminUsers, useAdminUpdateUser, useAdminGrantCredits } from "@/hooks/useAdmin";

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [accessFilter, setAccessFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [creditAmount, setCreditAmount] = useState(100);
  const [creditReason, setCreditReason] = useState("");

  const { data: users } = useAdminUsers(search, roleFilter, planFilter);
  const updateUser = useAdminUpdateUser();
  const grantCredits = useAdminGrantCredits();

  const handleGrantCredits = async () => {
    if (!selectedUser) return;
    try {
      await grantCredits.mutateAsync({ 
        userId: selectedUser.id, 
        amount: creditAmount, 
        description: creditReason || `Admin granted ${creditAmount} credits`
      });
      toast.success(`Granted ${creditAmount} credits to ${selectedUser.full_name || 'User'}`);
      setSelectedUser(null);
      setCreditAmount(100);
      setCreditReason("");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleToggleRole = async (user: any) => {
    const newRole = user.role === "developer" ? "user" : "developer";
    try {
      await updateUser.mutateAsync({ userId: user.id, updates: { role: newRole } });
      toast.success(`Role updated to ${newRole}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleAccess = async (user: any, status: "approved" | "denied") => {
    try {
      await updateUser.mutateAsync({
        userId: user.id,
        updates: {
          access_status: status,
          access_approved_at: status === "approved" ? new Date().toISOString() : null,
        },
      });
      toast.success(
        status === "approved"
          ? `${user.full_name || user.email} now has full access`
          : `${user.full_name || user.email} was denied`
      );
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleBanUser = async (user: any) => {
    try {
      await updateUser.mutateAsync({ userId: user.id, updates: { banned: true } });
      toast.success(`User ${user.full_name || 'User'} has been banned`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-10">
        <div className="flex items-center gap-3">
          <UsersIcon className="w-6 h-6 text-accent" />
          <div>
            <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">User Management</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage platform users, roles, and permissions.</p>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search users..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            className="pl-9"
          />
        </div>
        <select 
          value={roleFilter} 
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-background border border-border"
        >
          <option value="all">All Roles</option>
          <option value="user">Users</option>
          <option value="developer">Developers</option>
          <option value="admin">Admins</option>
        </select>
        <select
          value={accessFilter}
          onChange={(e) => setAccessFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-background border border-border"
        >
          <option value="all">All Access</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="denied">Denied</option>
        </select>
        <select 
          value={planFilter} 
          onChange={(e) => setPlanFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-background border border-border"
        >
          <option value="all">All Plans</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="team">Team</option>
          <option value="enterprise">Enterprise</option>
        </select>
      </motion.div>

      {/* Users Table */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
        <div className="editorial-card overflow-x-auto">
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left p-4 font-semibold">User</th>
                <th className="text-left p-4 font-semibold">Role</th>
                <th className="text-left p-4 font-semibold">Plan</th>
                <th className="text-left p-4 font-semibold">Credits</th>
                <th className="text-left p-4 font-semibold">Access</th>
                <th className="text-left p-4 font-semibold">Status</th>
                <th className="text-left p-4 font-semibold">Joined</th>
                <th className="text-left p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(users || []).filter((u: any) => accessFilter === "all" || (u.access_status || "approved") === accessFilter).map((user) => (
                <tr key={user.id} className="border-b border-border hover:bg-secondary/30">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-accent">
                          {user.full_name?.charAt(0) || user.email?.charAt(0) || "?"}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium">{user.full_name || "-"}</div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge className={`text-xs ${
                      user.role === "admin" ? "bg-red-100 text-red-800" :
                      user.role === "developer" ? "bg-blue-100 text-blue-800" :
                      "bg-gray-100 text-gray-800"
                    }`}>
                      {user.role}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <Badge className={`text-xs ${
                      user.plan === "enterprise" ? "bg-purple-100 text-purple-800" :
                      user.plan === "team" ? "bg-blue-100 text-blue-800" :
                      user.plan === "pro" ? "bg-green-100 text-green-800" :
                      "bg-gray-100 text-gray-800"
                    }`}>
                      {user.plan}
                    </Badge>
                  </td>
                  <td className="p-4 font-medium">{user.credits || 0}</td>
                  <td className="p-4">
                    <Badge className={`text-xs ${
                      (user.access_status || "approved") === "approved" ? "bg-green-100 text-green-800" :
                      user.access_status === "denied" ? "bg-red-100 text-red-800" :
                      "bg-amber-100 text-amber-800"
                    }`}>
                      {user.access_status || "approved"}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <Badge className={user.is_online ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                      {user.is_online ? "Online" : "Offline"}
                    </Badge>
                  </td>
                  <td className="p-4 text-muted-foreground">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleAccess(user, "approved")}>
                          <Check className="w-3 h-3 mr-2" />
                          Approve access
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleAccess(user, "denied")}>
                          <X className="w-3 h-3 mr-2" />
                          Deny access
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setSelectedUser(user)}>
                          <CreditCard className="w-3 h-3 mr-2" />
                          Grant Credits
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleRole(user)}>
                          <Shield className="w-3 h-3 mr-2" />
                          Toggle Role
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleBanUser(user)}
                          className="text-destructive"
                        >
                          <Ban className="w-3 h-3 mr-2" />
                          Ban User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!users?.length) && (
            <div className="text-center py-8 text-muted-foreground">
              No users found.
            </div>
          )}
        </div>
      </motion.div>

      <WaitlistInvites />

      {/* Credit Grant Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Grant Credits</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Granting credits to: <strong>{selectedUser.full_name || selectedUser.email}</strong>
                </p>
                <p className="text-sm text-muted-foreground">
                  Current balance: <strong>{selectedUser.credits || 0} credits</strong>
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="credit-amount">Credit Amount</Label>
                <Input
                  id="credit-amount"
                  type="number"
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(parseInt(e.target.value) || 0)}
                  min="1"
                  max="10000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="credit-reason">Reason (optional)</Label>
                <Textarea
                  id="credit-reason"
                  value={creditReason}
                  onChange={(e) => setCreditReason(e.target.value)}
                  placeholder="Reason for credit grant..."
                  rows={2}
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleGrantCredits} className="flex-1">
                  Grant {creditAmount} Credits
                </Button>
                <Button variant="outline" onClick={() => setSelectedUser(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}