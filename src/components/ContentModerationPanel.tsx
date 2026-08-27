import { useState } from "react";
import { motion } from "framer-motion";
import { Flag, Eye, Check, X, AlertTriangle, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useContentFlags, useUpdateContentFlag } from "@/hooks/useModeration";

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  reviewed: "bg-blue-100 text-blue-800",
  resolved: "bg-green-100 text-green-800",
  dismissed: "bg-gray-100 text-gray-800"
};

export default function ContentModerationPanel() {
  const [selectedFlag, setSelectedFlag] = useState<any>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  
  const { data: flags } = useContentFlags(activeTab);
  const updateFlag = useUpdateContentFlag();

  const handleUpdateFlag = async (flagId: string, status: string) => {
    try {
      await updateFlag.mutateAsync({ 
        flagId, 
        status, 
        notes: reviewNotes 
      });
      setSelectedFlag(null);
      setReviewNotes("");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'project': return <Eye className="w-4 h-4" />;
      case 'message': return <MessageCircle className="w-4 h-4" />;
      case 'profile': return <Eye className="w-4 h-4" />;
      default: return <Flag className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0}>
        <div className="flex items-center gap-3 mb-6">
          <Flag className="w-6 h-6 text-accent" />
          <div>
            <h2 className="font-pixel text-lg font-bold">Content Moderation</h2>
            <p className="text-sm text-muted-foreground">Review flagged content and maintain community standards</p>
          </div>
        </div>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <AlertTriangle className="w-3 h-3" />
            Pending
          </TabsTrigger>
          <TabsTrigger value="reviewed">Reviewed</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
          <TabsTrigger value="dismissed">Dismissed</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1}>
            <div className="editorial-card">
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[700px]">
                  <thead>
                    <tr className="border-b border-border bg-secondary/50">
                      <th className="text-left p-4 font-semibold">Content</th>
                      <th className="text-left p-4 font-semibold">Type</th>
                      <th className="text-left p-4 font-semibold">Reason</th>
                      <th className="text-left p-4 font-semibold">Reporter</th>
                      <th className="text-left p-4 font-semibold">Date</th>
                      <th className="text-left p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(flags || []).map((flag: any) => (
                      <tr key={flag.id} className="border-b border-border hover:bg-secondary/30">
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            {getContentTypeIcon(flag.content_type)}
                            <span className="font-medium">
                              {flag.content_type} #{flag.content_id.slice(0, 8)}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className="capitalize">
                            {flag.content_type}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="max-w-[200px] truncate text-muted-foreground">
                            {flag.reason}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">
                            {flag.flagged_by_user?.full_name || 'System'}
                          </div>
                        </td>
                        <td className="p-4 text-muted-foreground">
                          {new Date(flag.created_at).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => setSelectedFlag(flag)}
                              >
                                <Eye className="w-3 h-3 mr-1" /> Review
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Review Content Flag</DialogTitle>
                              </DialogHeader>
                              {selectedFlag && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <h3 className="font-semibold mb-1">Content Type</h3>
                                      <Badge variant="outline" className="capitalize">
                                        {selectedFlag.content_type}
                                      </Badge>
                                    </div>
                                    <div>
                                      <h3 className="font-semibold mb-1">Content ID</h3>
                                      <code className="text-xs bg-secondary p-1 rounded-[0.25rem]">
                                        {selectedFlag.content_id}
                                      </code>
                                    </div>
                                  </div>

                                  <div>
                                    <h3 className="font-semibold mb-2">Reason for Flag</h3>
                                    <p className="text-sm bg-secondary p-3 rounded-[0.25rem]">
                                      {selectedFlag.reason}
                                    </p>
                                  </div>

                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <h3 className="font-semibold mb-1">Reported By</h3>
                                      <p className="text-sm">
                                        {selectedFlag.flagged_by_user?.full_name || 'System'}
                                      </p>
                                    </div>
                                    <div>
                                      <h3 className="font-semibold mb-1">Reported On</h3>
                                      <p className="text-sm text-muted-foreground">
                                        {new Date(selectedFlag.created_at).toLocaleDateString()}
                                      </p>
                                    </div>
                                  </div>

                                  {selectedFlag.notes && (
                                    <div>
                                      <h3 className="font-semibold mb-2">Previous Notes</h3>
                                      <p className="text-sm bg-secondary p-3 rounded-[0.25rem]">
                                        {selectedFlag.notes}
                                      </p>
                                    </div>
                                  )}

                                  <div>
                                    <h3 className="font-semibold mb-2">Review Notes</h3>
                                    <Textarea 
                                      value={reviewNotes}
                                      onChange={(e) => setReviewNotes(e.target.value)}
                                      placeholder="Add notes about your decision..."
                                      rows={3}
                                    />
                                  </div>

                                  <div className="flex gap-2">
                                    <Button 
                                      onClick={() => handleUpdateFlag(selectedFlag.id, 'resolved')}
                                      className="flex-1 bg-green-600 hover:bg-green-700"
                                    >
                                      <Check className="w-3 h-3 mr-1" />
                                      Resolve
                                    </Button>
                                    <Button 
                                      onClick={() => handleUpdateFlag(selectedFlag.id, 'dismissed')}
                                      variant="outline"
                                      className="flex-1"
                                    >
                                      <X className="w-3 h-3 mr-1" />
                                      Dismiss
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
                
                {(!flags?.length) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Flag className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <h3 className="font-semibold mb-2">No Flags Found</h3>
                    <p className="text-sm">
                      {activeTab === 'pending' 
                        ? "No content is currently flagged for review."
                        : `No content has been ${activeTab}.`}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}