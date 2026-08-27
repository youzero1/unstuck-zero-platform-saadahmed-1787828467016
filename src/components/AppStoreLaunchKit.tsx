import { useState, useEffect } from "react";
import { PixelPhone, PixelStar } from "./PixelIcons";

export interface AppStoreMetadata {
  appName: string;
  shortDescription: string;
  longDescription: string;
  category: string;
  keywords: string;
  supportUrl: string;
  privacyPolicyUrl: string;
  bundleId: string;
}

const APP_CATEGORIES = [
  "Games",
  "Business",
  "Education",
  "Entertainment",
  "Finance",
  "Food & Drink",
  "Health & Fitness",
  "Lifestyle",
  "Music",
  "Navigation",
  "News",
  "Photo & Video",
  "Productivity",
  "Social Networking",
  "Sports",
  "Travel",
  "Utilities",
  "Weather",
];

const SCREENSHOT_SPECS = [
  { label: "iPhone 6.7\"", size: "1290×2796", required: true },
  { label: "iPhone 6.5\"", size: "1284×2778", required: true },
  { label: "iPad 12.9\"", size: "2048×2732", required: false },
  { label: "Android Phone", size: "1080×1920", required: false },
];

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 30);
}

interface Props {
  projectName?: string;
  projectDescription?: string;
  onChange?: (metadata: AppStoreMetadata) => void;
}

export default function AppStoreLaunchKit({ projectName = "", projectDescription = "", onChange }: Props) {
  const [form, setForm] = useState<AppStoreMetadata>({
    appName: projectName,
    shortDescription: projectDescription,
    longDescription: "",
    category: "Utilities",
    keywords: "",
    supportUrl: "",
    privacyPolicyUrl: "",
    bundleId: `com.summonadev.${slugify(projectName || "myapp")}`,
  });

  useEffect(() => {
    onChange?.(form);
  }, [form]);

  const update = (key: keyof AppStoreMetadata, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "appName") {
        next.bundleId = `com.summonadev.${slugify(value || "myapp")}`;
      }
      return next;
    });
  };

  const inputCls = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500/40";
  const labelCls = "text-xs font-medium text-foreground block mb-1";

  return (
    <div className="space-y-4">
      {/* App Metadata */}
      <section>
        <h4 className="font-pixel text-sm font-bold text-foreground mb-3 flex items-center gap-1.5">
          <PixelPhone size={14} /> App Info
        </h4>
        <div className="space-y-3">
          <div>
            <label className={labelCls}>App Name *</label>
            <input className={inputCls} value={form.appName} onChange={(e) => update("appName", e.target.value)} placeholder="My Awesome App" />
          </div>
          <div>
            <label className={labelCls}>Short Description *</label>
            <input className={inputCls} value={form.shortDescription} onChange={(e) => update("shortDescription", e.target.value)} placeholder="A brief tagline for your app" maxLength={80} />
            <span className="text-[10px] text-muted-foreground">{form.shortDescription.length}/80</span>
          </div>
          <div>
            <label className={labelCls}>Long Description</label>
            <textarea className={`${inputCls} min-h-[60px] resize-none`} value={form.longDescription} onChange={(e) => update("longDescription", e.target.value)} placeholder="Detailed description for the store listing..." rows={3} />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select className={inputCls} value={form.category} onChange={(e) => update("category", e.target.value)}>
              {APP_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Keywords</label>
            <input className={inputCls} value={form.keywords} onChange={(e) => update("keywords", e.target.value)} placeholder="productivity, tool, widget" />
            <span className="text-[10px] text-muted-foreground">Comma-separated, max 100 chars</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>Support URL</label>
              <input className={inputCls} value={form.supportUrl} onChange={(e) => update("supportUrl", e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <label className={labelCls}>Privacy Policy URL</label>
              <input className={inputCls} value={form.privacyPolicyUrl} onChange={(e) => update("privacyPolicyUrl", e.target.value)} placeholder="https://..." />
            </div>
          </div>
        </div>
      </section>

      {/* Screenshot Specs */}
      <section>
        <h4 className="font-pixel text-sm font-bold text-foreground mb-2 flex items-center gap-1.5">
          <PixelStar size={14} /> Screenshots Needed
        </h4>
        <p className="text-[11px] text-muted-foreground mb-2">Your developer will generate these from your app. Here's what's required:</p>
        <div className="grid grid-cols-2 gap-2">
          {SCREENSHOT_SPECS.map((spec) => (
            <div key={spec.label} className="flex items-center gap-2 p-2 rounded-lg border border-border bg-card">
              {/* Device mockup frame */}
              <div className="w-6 h-10 rounded-[3px] border-2 border-foreground/20 flex items-center justify-center shrink-0">
                <div className="w-3 h-6 rounded-[1px] bg-accent/10" />
              </div>
              <div>
                <span className="text-xs font-medium text-foreground block">{spec.label}</span>
                <span className="text-[10px] text-muted-foreground">{spec.size}</span>
                {spec.required && <span className="text-[9px] text-amber-600 dark:text-amber-400 ml-1">Required</span>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* App Icon Preview */}
      <section>
        <h4 className="font-pixel text-sm font-bold text-foreground mb-2">App Icon</h4>
        <p className="text-[11px] text-muted-foreground mb-2">Auto-generated from your app name. Your dev can customize.</p>
        <div className="flex gap-3 items-center">
          {/* iOS icon */}
          <div className="flex flex-col items-center gap-1">
            <div className="w-14 h-14 rounded-[14px] bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-xl">{(form.appName || "A")[0]!.toUpperCase()}</span>
            </div>
            <span className="text-[10px] text-muted-foreground">iOS</span>
          </div>
          {/* Android icon */}
          <div className="flex flex-col items-center gap-1">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-xl">{(form.appName || "A")[0]!.toUpperCase()}</span>
            </div>
            <span className="text-[10px] text-muted-foreground">Android</span>
          </div>
          <div className="text-[10px] text-muted-foreground ml-2">1024×1024 icon will be generated</div>
        </div>
      </section>

      {/* Capacitor Config Preview */}
      <section>
        <h4 className="font-pixel text-sm font-bold text-foreground mb-2">Capacitor Config</h4>
        <div className="rounded-lg bg-secondary/50 border border-border p-3 font-mono text-[11px] text-foreground overflow-x-auto">
          <pre>{JSON.stringify({
            appId: form.bundleId,
            appName: form.appName || "MyApp",
            webDir: "dist",
            server: { androidScheme: "https" },
          }, null, 2)}</pre>
        </div>
        <div className="mt-1.5">
          <label className={labelCls}>Bundle ID</label>
          <input className={inputCls} value={form.bundleId} onChange={(e) => update("bundleId", e.target.value)} />
        </div>
      </section>
    </div>
  );
}
