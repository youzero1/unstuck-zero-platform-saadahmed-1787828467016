import { useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PixelCheck, PixelLightning } from "./PixelIcons";

interface Check {
  id: string;
  label: string;
  passed: boolean;
  fixPrompt: string;
}

export interface ReadinessReport {
  score: number;
  total: number;
  checks: Check[];
}

interface Props {
  htmlCode: string;
  onFixIt: (prompt: string) => void;
  onComplete: (report: ReadinessReport) => void;
}

function runChecks(code: string): Check[] {
  const lower = code.toLowerCase();

  return [
    {
      id: "privacy",
      label: "Has a privacy policy link",
      passed: /privacy/i.test(code) && /(href|link)/i.test(code),
      fixPrompt: "Add a privacy policy page accessible via a footer link",
    },
    {
      id: "viewport",
      label: "Has proper meta viewport tag",
      passed: /meta[^>]*viewport/i.test(code),
      fixPrompt: "Add a meta viewport tag for mobile responsiveness",
    },
    {
      id: "https",
      label: "No insecure HTTP resources",
      passed: !/(src|href)\s*=\s*["']http:\/\//i.test(code),
      fixPrompt: "Replace all http:// URLs with https://",
    },
    {
      id: "title",
      label: "Has proper <title> tag",
      passed: /<title>[^<]{2,}<\/title>/i.test(code) &&
        !/<title>\s*(document|untitled|my app|test|vite app)\s*<\/title>/i.test(code),
      fixPrompt: "Add a descriptive <title> tag that matches the app name",
    },
    {
      id: "placeholder",
      label: "No placeholder content",
      passed: !/(lorem ipsum|placeholder|example\.com)/i.test(lower),
      fixPrompt: "Replace all placeholder text (lorem ipsum, example.com) with real content",
    },
    {
      id: "localhost",
      label: "No localhost or dev URLs",
      passed: !/(localhost|127\.0\.0\.1|:3000|:5173|:8080)/i.test(code),
      fixPrompt: "Remove all localhost and development URLs, replace with production endpoints",
    },
    {
      id: "touch",
      label: "Has proper touch targets",
      passed: /(min-height|min-width)\s*:\s*\d{2,}/i.test(code) ||
        /padding\s*:\s*\d{2,}/i.test(code),
      fixPrompt: "Ensure all buttons and interactive elements have minimum 44px touch targets for mobile",
    },
    {
      id: "errors",
      label: "Has error handling",
      passed: /(try\s*\{|\.catch\s*\(|onerror)/i.test(code),
      fixPrompt: "Add try/catch error handling around fetch calls and user interactions",
    },
    {
      id: "icon",
      label: "Has app icon or favicon",
      passed: /(favicon|apple-touch-icon|rel=["']icon["'])/i.test(code),
      fixPrompt: "Add a favicon and apple-touch-icon link for the app icon",
    },
  ];
}

function scoreColor(score: number): string {
  if (score >= 7) return "text-emerald-500";
  if (score >= 4) return "text-amber-500";
  return "text-red-500";
}

function scoreBg(score: number): string {
  if (score >= 7) return "bg-emerald-500/10 border-emerald-500/30";
  if (score >= 4) return "bg-amber-500/10 border-amber-500/30";
  return "bg-red-500/10 border-red-500/30";
}

export default function StoreReadinessCheck({ htmlCode, onFixIt, onComplete }: Props) {
  const checks = useMemo(() => runChecks(htmlCode), [htmlCode]);
  const score = checks.filter((c) => c.passed).length;

  useEffect(() => {
    onComplete({ score, total: checks.length, checks });
  }, [score, checks, onComplete]);

  return (
    <div className="space-y-4">
      {/* Score */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`rounded-xl border p-4 text-center ${scoreBg(score)}`}
      >
        <span className={`font-pixel text-4xl font-bold ${scoreColor(score)}`}>
          {score}/{checks.length}
        </span>
        <p className="text-sm text-muted-foreground mt-1">
          {score >= 7 ? "Looking great! Ready to submit." : score >= 4 ? "Some issues to address." : "Needs work before submitting."}
        </p>
      </motion.div>

      {/* Checks list */}
      <div className="space-y-2">
        {checks.map((check, i) => (
          <motion.div
            key={check.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center justify-between gap-2 p-3 rounded-lg border border-border bg-card"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                  check.passed
                    ? "bg-emerald-500/20 text-emerald-600"
                    : "bg-red-500/20 text-red-500"
                }`}
              >
                {check.passed ? (
                  <PixelCheck size={10} />
                ) : (
                  <span className="block w-2 h-0.5 bg-red-500 rounded-[0.25rem]" />
                )}
              </span>
              <span className="text-sm text-foreground truncate">{check.label}</span>
            </div>
            {!check.passed && (
              <Button
                size="sm"
                variant="ghost"
                className="shrink-0 text-xs text-accent hover:text-accent h-7 px-2"
                onClick={() => onFixIt(check.fixPrompt)}
              >
                <PixelLightning size={10} /> Fix it
              </Button>
            )}
          </motion.div>
        ))}
      </div>

      {/* Legal disclaimer */}
      <div className="text-[10px] text-muted-foreground leading-relaxed p-3 rounded-lg bg-secondary/50 border border-border">
        SUMMON helps prepare your app for store submission but does not guarantee approval.
        Apple and Google have their own review processes and may reject apps at their discretion.
        Submission fees ($99/yr Apple Developer Program, $25 Google Play) are the user's responsibility.
      </div>
    </div>
  );
}
