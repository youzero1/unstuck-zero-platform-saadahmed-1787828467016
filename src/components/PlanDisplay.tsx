import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle, FileText, Eye, Lightbulb } from "lucide-react";
import ReactMarkdown from "react-markdown";
import PixelMascot from "./PixelMascot";
import { PixelLightning } from "./PixelIcons";

interface PlanDisplayProps {
  plan: string;
  onApprove: () => void;
  onRevise: () => void;
  isBuilding?: boolean;
}

export default function PlanDisplay({ plan, onApprove, onRevise, isBuilding = false }: PlanDisplayProps) {
  const [showFullPlan, setShowFullPlan] = useState(false);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <PixelMascot size="sm" mood="thinking" />
        <div>
          <h4 className="font-pixel text-sm font-bold text-foreground">
            📋 Plan Complete
          </h4>
          <p className="text-xs text-muted-foreground">
            I've analyzed your requirements and created a comprehensive build plan
          </p>
        </div>
      </div>

      {/* Plan Preview Card */}
      <div className="editorial-card border-l-4 border-l-accent">
        <div className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-accent" />
              <span className="font-medium text-sm">Implementation Plan</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFullPlan(!showFullPlan)}
              className="text-xs h-auto py-1"
            >
              <Eye className="w-3 h-3 mr-1" />
              {showFullPlan ? "Hide Details" : "View Full Plan"}
            </Button>
          </div>

          {/* Plan Content */}
          <div className={`transition-all duration-300 ${showFullPlan ? 'max-h-none' : 'max-h-24 overflow-hidden'}`}>
            <ScrollArea className={showFullPlan ? "max-h-80" : "h-auto"}>
              <div className="prose prose-sm prose-invert max-w-none [&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1 [&_li]:my-0.5 [&_strong]:text-accent [&_h1]:text-base [&_h2]:text-sm [&_h3]:text-sm [&_code]:text-xs [&_code]:bg-secondary [&_code]:px-1 [&_code]:rounded text-muted-foreground">
                <ReactMarkdown>{plan}</ReactMarkdown>
              </div>
            </ScrollArea>
            
            {!showFullPlan && (
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-card to-transparent pointer-events-none" />
            )}
          </div>

          {/* Quick Summary */}
          {!showFullPlan && (
            <div className="mt-3 p-3 bg-secondary/30 rounded-lg">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                <div className="text-xs text-muted-foreground">
                  <p><strong>Ready to build:</strong> Complete React app with multi-file architecture, professional design, and all requested features.</p>
                  <p className="mt-1"><strong>Approach:</strong> Modern components, localStorage persistence, mobile-responsive design.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <Button
          onClick={onApprove}
          disabled={isBuilding}
          className="flex-1 bg-accent text-accent-foreground hover:opacity-90 font-medium"
        >
          {isBuilding ? (
            <>
              <div className="flex items-center gap-2">
                <PixelLightning size={14} white />
                <span>Building...</span>
                <div className="flex gap-0.5">
                  <div className="w-1 h-1 bg-white rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-1 h-1 bg-white rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-1 h-1 bg-white rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              Approve & Build
            </>
          )}
        </Button>

        <Button
          variant="outline"
          onClick={onRevise}
          disabled={isBuilding}
          className="px-6"
        >
          Revise Plan
        </Button>
      </div>

      {/* Building Status */}
      {isBuilding && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-accent/10 rounded-lg border border-accent/20"
        >
          <div className="flex items-center gap-2 text-sm text-accent">
            <PixelLightning size={14} />
            <span className="font-medium">Implementing plan...</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Building your app with React + TypeScript + Vite following the approved architecture
          </p>
        </motion.div>
      )}
    </div>
  );
}