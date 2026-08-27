import { useState } from "react";
import { motion } from "framer-motion";
import { Store, Search, Filter, Eye, MessageCircle, CheckCircle, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useAdminMarketplace, useAdminUpdateHelpRequest } from "@/hooks/useAdmin";

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  matched: "bg-blue-100 text-blue-800", 
  active: "bg-green-100 text-green-800",
  completed: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800"
};

export default function AdminMarketplace() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  
  const { data: marketplace } = useAdminMarketplace(search, statusFilter);
  const updateRequest = useAdminUpdateHelpRequest();

  const handleStatusChange = async (requestId: string, newStatus: string, notes?: string) => {
    try {
      await updateRequest.mutateAsync({ requestId, updates: { status: newStatus, admin_notes: notes } });
      toast.success(`Request ${newStatus}`);
      setSelectedRequest(null);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'matched': return <Eye className="w-4 h-4" />;
      case 'active': return <MessageCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-10">
        <div className="flex items-center gap-3">
          <Store className="w-6 h-6 text-accent" />
          <div>
            <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">Dev Marketplace</h1>
            <p className="text-muted-foreground text-sm mt-1">Monitor and manage help requests.</p>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search requests..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            className="pl-9"
          />
        </div>
        <select 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-background border border-border"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="matched">Matched</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </motion.div>

      <Tabs defaultValue="requests" className="space-y-6">
        <TabsList>
          <TabsTrigger value="requests">Help Requests</TabsTrigger>
          <TabsTrigger value="disputes">Disputes</TabsTrigger>
          <TabsTrigger value="developers">Developer Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="requests">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
            <div className="editorial-card overflow-x-auto">
              <table className="w-full text-sm min-w-[800px]">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="text-left p-4 font-semibold">Request</th>
                    <th className="text-left p-4 font-semibold">Client</th>
                    <th className="text-left p-4 font-semibold">Developer</th>
                    <th className="text-left p-4 font-semibold">Status</th>
                    <th className="text-left p-4 font-semibold">Credits</th>
                    <th className="text-left p-4 font-semibold">Created</th>
                    <th className="text-left p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(marketplace?.requests || []).map((request: any) => (
                    <tr key={request.id} className="border-b border-border hover:bg-secondary/30">
                      <td className="p-4">
                        <div className="max-w-[200px] truncate font-medium">{request.description}</div>
                        {request.specialty && (
                          <Badge variant="outline" className="text-xs mt-1">{request.specialty}</Badge>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="font-medium">{request.client_name || "-"}</div>
                        <div className="text-xs text-muted-foreground">{request.client_email}</div>
                      </td>
                      <td className="p-4">
                        {request.developer_name ? (
                          <div>
                            <div className="font-medium">{request.developer_name}</div>
                            <div className="text-xs text-muted-foreground">Rating: {request.developer_rating || "-"}</div>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Unmatched</span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(request.status)}
                          <Badge className={`text-xs ${statusColors[request.status as keyof typeof statusColors] || statusColors.pending}`}>
                            {request.status}
                          </Badge>
                        </div>
                      </td>
                      <td className="p-4 font-medium">{request.credits_offered}</td>
                      <td className="p-4 text-muted-foreground">
                        {new Date(request.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedRequest(request)}
                            >
                              <Eye className="w-3 h-3 mr-1" /> View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Help Request Details</DialogTitle>
                            </DialogHeader>
                            {selectedRequest && (
                              <div className="space-y-4">
                                <div>
                                  <h3 className="font-semibold mb-2">Description</h3>
                                  <p className="text-sm text-muted-foreground bg-secondary p-3 rounded-[0.25rem]">
                                    {selectedRequest.description}
                                  </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h3 className="font-semibold mb-1">Client</h3>
                                    <p className="text-sm">{selectedRequest.client_name}</p>
                                    <p className="text-xs text-muted-foreground">{selectedRequest.client_email}</p>
                                  </div>
                                  <div>
                                    <h3 className="font-semibold mb-1">Developer</h3>
                                    <p className="text-sm">{selectedRequest.developer_name || "Unmatched"}</p>
                                    {selectedRequest.developer_rating && (
                                      <p className="text-xs text-muted-foreground">Rating: {selectedRequest.developer_rating}</p>
                                    )}
                                  </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                  <div>
                                    <h3 className="font-semibold mb-1">Status</h3>
                                    <Badge className={statusColors[selectedRequest.status as keyof typeof statusColors]}>
                                      {selectedRequest.status}
                                    </Badge>
                                  </div>
                                  <div>
                                    <h3 className="font-semibold mb-1">Credits</h3>
                                    <p className="text-sm">{selectedRequest.credits_offered}</p>
                                  </div>
                                  <div>
                                    <h3 className="font-semibold mb-1">Created</h3>
                                    <p className="text-sm">{new Date(selectedRequest.created_at).toLocaleDateString()}</p>
                                  </div>
                                </div>

                                {selectedRequest.admin_notes && (
                                  <div>
                                    <h3 className="font-semibold mb-2">Admin Notes</h3>
                                    <p className="text-sm text-muted-foreground bg-secondary p-3 rounded-[0.25rem]">
                                      {selectedRequest.admin_notes}
                                    </p>
                                  </div>
                                )}

                                {/* Admin Actions */}
                                <div className="pt-4 border-t">
                                  <h3 className="font-semibold mb-3">Admin Actions</h3>
                                  <div className="flex flex-wrap gap-2 mb-3">
                                    {selectedRequest.status === 'pending' && (
                                      <Button size="sm" onClick={() => handleStatusChange(selectedRequest.id, 'cancelled')}>
                                        Cancel Request
                                      </Button>
                                    )}
                                    {selectedRequest.status === 'active' && (
                                      <>
                                        <Button size="sm" onClick={() => handleStatusChange(selectedRequest.id, 'completed')}>
                                          Mark Complete
                                        </Button>
                                        <Button size="sm" variant="outline" onClick={() => handleStatusChange(selectedRequest.id, 'cancelled')}>
                                          Cancel
                                        </Button>
                                      </>
                                    )}
                                  </div>
                                  <Textarea 
                                    placeholder="Add admin notes..." 
                                    className="mb-3"
                                    onChange={(e) => setSelectedRequest({...selectedRequest, tempNotes: e.target.value})}
                                  />
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => handleStatusChange(selectedRequest.id, selectedRequest.status, selectedRequest.tempNotes)}
                                  >
                                    Update Notes
                                  </Button>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!marketplace?.requests?.length) && (
                <div className="text-center py-8 text-muted-foreground">
                  No help requests found.
                </div>
              )}
            </div>
          </motion.div>
        </TabsContent>

        <TabsContent value="disputes">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
            <div className="editorial-card p-6">
              <div className="text-center text-muted-foreground">
                <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <h3 className="font-semibold mb-2">No Active Disputes</h3>
                <p className="text-sm">All marketplace transactions are running smoothly.</p>
              </div>
            </div>
          </motion.div>
        </TabsContent>

        <TabsContent value="developers">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
            <div className="editorial-card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="text-left p-4 font-semibold">Developer</th>
                    <th className="text-left p-4 font-semibold">Rating</th>
                    <th className="text-left p-4 font-semibold">Completed</th>
                    <th className="text-left p-4 font-semibold">Earnings</th>
                    <th className="text-left p-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(marketplace?.developers || []).map((dev: any) => (
                    <tr key={dev.id} className="border-b border-border hover:bg-secondary/30">
                      <td className="p-4">
                        <div className="font-medium">{dev.full_name}</div>
                        <div className="text-xs text-muted-foreground">{dev.email}</div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <span className="font-medium">{dev.rating || "-"}</span>
                          {dev.rating && <span className="text-yellow-500">★</span>}
                        </div>
                      </td>
                      <td className="p-4 font-medium">{dev.total_sessions || 0}</td>
                      <td className="p-4 font-medium">{dev.total_earnings || 0} credits</td>
                      <td className="p-4">
                        <Badge className={dev.is_online ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                          {dev.is_online ? "Online" : "Offline"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}