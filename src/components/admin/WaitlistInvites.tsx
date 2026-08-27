import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Copy, Mail, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { listWaitlistInvites } from "@/lib/waitlistInvites.functions";

/**
 * Legacy waitlist rows, with a one click invite link so those people can turn
 * their signup into a real early access account.
 */
export function WaitlistInvites() {
  const [search, setSearch] = useState("");
  const [code, setCode] = useState("UNSTUCK");

  const { data: rows, isLoading } = useQuery({
    queryKey: ["admin", "waitlist-invites", search],
    queryFn: () => listWaitlistInvites({ data: { search: search || undefined, limit: 100 } }),
  });

  const inviteLink = (email: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const params = new URLSearchParams({ email });
    if (code.trim()) params.set("code", code.trim().toUpperCase());
    return `${origin}/signup?${params.toString()}`;
  };

  const copy = async (email: string) => {
    await navigator.clipboard.writeText(inviteLink(email));
    toast.success("Invite link copied");
  };

  const mailto = (email: string, name?: string | null) => {
    const body = [
      `Hi ${name?.split(" ")[0] || "there"},`,
      "",
      "Your spot on the SUMMON early access list is ready. Create your account here:",
      inviteLink(email),
      "",
      "See you inside,",
      "The SUMMON team",
    ].join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(
      "Your SUMMON early access invite"
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="editorial-card mt-8 p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-pixel text-base font-bold text-foreground">Waitlist invites</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            People who signed up before accounts existed. Send them a link to claim a real account.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search email"
              className="pl-9"
            />
          </div>
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Access code"
            className="w-40 uppercase"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="p-3 text-left font-semibold">#</th>
              <th className="p-3 text-left font-semibold">Person</th>
              <th className="p-3 text-left font-semibold">Role</th>
              <th className="p-3 text-left font-semibold">State</th>
              <th className="p-3 text-left font-semibold">Invite</th>
            </tr>
          </thead>
          <tbody>
            {(rows ?? []).map((r: any) => (
              <tr key={r.id} className="border-b border-border hover:bg-secondary/30">
                <td className="p-3 text-muted-foreground">{r.position}</td>
                <td className="p-3">
                  <div className="font-medium">{r.full_name || "-"}</div>
                  <div className="text-xs text-muted-foreground">{r.email}</div>
                </td>
                <td className="p-3 text-muted-foreground">{r.role}</td>
                <td className="p-3">
                  <Badge
                    className={
                      r.hasAccount ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
                    }
                  >
                    {r.hasAccount ? "Has account" : "Not claimed"}
                  </Badge>
                </td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => copy(r.email)}>
                      <Copy className="mr-1 h-3 w-3" /> Link
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => mailto(r.email, r.full_name)}>
                      <Mail className="mr-1 h-3 w-3" /> Email
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!isLoading && !rows?.length && (
          <div className="py-8 text-center text-muted-foreground">No waitlist entries found.</div>
        )}
      </div>
    </div>
  );
}

export default WaitlistInvites;
