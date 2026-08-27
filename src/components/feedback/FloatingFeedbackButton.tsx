import { useState } from "react";
import { MessageSquarePlus, Bug, Lightbulb, MessageCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

type FeedbackCategory = "bug" | "feature" | "general";

const categoryConfig = {
  bug: { label: "Bug Report", icon: Bug, color: "text-red-500" },
  feature: { label: "Feature Request", icon: Lightbulb, color: "text-yellow-500" },
  general: { label: "General Feedback", icon: MessageCircle, color: "text-blue-500" },
};

export const FloatingFeedbackButton = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<FeedbackCategory>("general");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!user) return null;

  const handleSubmit = async () => {
    if (!description.trim()) {
      toast.error("Please enter a description");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from("user_feedback")
        .insert({
          user_id: user.id,
          feedback_type: category,
          comment: description.trim(),
          page_url: window.location.pathname,
        } as any);

      if (error) throw error;

      toast.success("Thanks for your feedback! 🧡");
      setDescription("");
      setCategory("general");
      setOpen(false);
    } catch (err) {
      console.error("Feedback error:", err);
      toast.error("Failed to submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-[#F97316] text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center group md:bottom-6 bottom-20"
        title="Send feedback"
      >
        <MessageSquarePlus className="h-5 w-5 group-hover:scale-110 transition-transform" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquarePlus className="h-5 w-5 text-[#F97316]" />
              Send Feedback
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Type</label>
              <Select value={category} onValueChange={(v) => setCategory(v as FeedbackCategory)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryConfig).map(([key, config]) => {
                    const Icon = config.icon;
                    return (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          <Icon className={`h-4 w-4 ${config.color}`} />
                          {config.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Description</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  category === "bug"
                    ? "What happened? What did you expect?"
                    : category === "feature"
                    ? "What would you like to see?"
                    : "Tell us what's on your mind..."
                }
                rows={4}
                className="resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting || !description.trim()}
                className="bg-[#F97316] hover:bg-[#EA580C] text-white"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {submitting ? "Sending..." : "Send Feedback"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
