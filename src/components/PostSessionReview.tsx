import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PixelStar, PixelHeart, PixelLightning } from "@/components/PixelIcons";
import { useSubmitReview, useAddFavorite } from "@/hooks/useFavoriteDevs";
import { toast } from "sonner";

interface Props {
  developerId: string;
  developerName: string;
  helpRequestId: string;
  onClose: () => void;
  onReSummon?: (devId: string) => void;
}

export default function PostSessionReview({ developerId, developerName, helpRequestId, onClose, onReSummon }: Props) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [addToFavorites, setAddToFavorites] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const submitReview = useSubmitReview();
  const addFavorite = useAddFavorite();

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    try {
      await submitReview.mutateAsync({
        developerId,
        helpRequestId,
        rating,
        ...(reviewText.trim() ? { reviewText: reviewText.trim() } : {}),
      });

      if (addToFavorites) {
        await addFavorite.mutateAsync({ developerId });
      }

      setSubmitted(true);
      toast.success("Review submitted!");
    } catch {
      toast.error("Failed to submit review");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/30 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="editorial-card w-full max-w-md md:mx-4 rounded-t-2xl md:rounded-2xl relative overflow-hidden"
      >
        <Button variant="ghost" size="icon" className="absolute top-3 right-3 h-8 w-8 z-10" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>

        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }} className="p-6">
              <h3 className="font-pixel text-lg font-bold text-foreground mb-1">Session Complete</h3>
              <p className="text-sm text-muted-foreground mb-5">How was your session with {developerName}?</p>

              {/* Star rating */}
              <div className="flex justify-center gap-2 mb-5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <PixelStar
                      size={28}
                      className={star <= (hoverRating || rating) ? "opacity-100" : "opacity-30"}
                    />
                  </button>
                ))}
              </div>

              {/* Review text */}
              <Textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Optional: share your experience..."
                className="rounded-xl min-h-[80px] mb-4 text-sm resize-none"
              />

              {/* Add to favorites toggle */}
              <button
                onClick={() => setAddToFavorites(!addToFavorites)}
                className={`flex items-center gap-2 w-full p-3 rounded-xl border transition-all mb-4 ${
                  addToFavorites ? "border-red-400/60 bg-red-50/50 dark:bg-red-950/20" : "border-border"
                }`}
              >
                <PixelHeart size={16} className={addToFavorites ? "opacity-100" : "opacity-30"} />
                <span className="text-sm font-medium text-foreground">Add {developerName} to favorites</span>
              </button>

              <Button
                onClick={handleSubmit}
                disabled={rating === 0 || submitReview.isPending}
                className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90"
              >
                Submit Review
              </Button>
            </motion.div>
          ) : (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 text-center">
              <PixelStar size={40} className="mx-auto mb-4" />
              <h3 className="font-pixel text-lg font-bold text-foreground mb-2">Thanks for your review!</h3>
              <p className="text-sm text-muted-foreground mb-6">
                {addToFavorites ? `${developerName} has been added to your favorites.` : "Your feedback helps the community."}
              </p>

              <div className="space-y-2">
                {onReSummon && (
                  <Button
                    onClick={() => { onReSummon(developerId); onClose(); }}
                    className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 gap-1.5"
                  >
                    <PixelLightning size={12} /> Re-Summon {developerName}
                  </Button>
                )}
                <Button variant="ghost" onClick={onClose} className="w-full rounded-full text-muted-foreground">
                  Done
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
