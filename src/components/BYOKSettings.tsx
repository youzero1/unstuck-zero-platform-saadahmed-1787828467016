import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSubscription, useUpdateBYOK } from "@/hooks/useBilling";
import { toast } from "sonner";
import { PixelKey } from "@/components/PixelIcons";

export default function BYOKSettings() {
  const { data: sub } = useSubscription();
  const updateBYOK = useUpdateBYOK();
  const [apiKey, setApiKey] = useState("");
  const [testing, setTesting] = useState(false);
  const [keyValid, setKeyValid] = useState<boolean | null>(null);

  const plan = sub?.plan ?? "free";
  const hasKey = !!sub?.anthropic_key_encrypted;
  const byokEnabled = sub?.byok_enabled ?? false;

  if (plan === "free") return null;

  const handleTestKey = async () => {
    if (!apiKey.startsWith("sk-ant-")) {
      toast.error("Invalid key format. Should start with sk-ant-");
      return;
    }
    setTesting(true);
    try {
      // Simple validation: try a minimal API call
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-3-haiku-20240307",
          max_tokens: 1,
          messages: [{ role: "user", content: "hi" }],
        }),
      });
      if (res.ok || res.status === 200) {
        setKeyValid(true);
        toast.success("API key is valid!");
      } else {
        setKeyValid(false);
        toast.error("Invalid API key");
      }
    } catch {
      setKeyValid(false);
      toast.error("Could not validate key");
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    try {
      await updateBYOK.mutateAsync({ ...(apiKey ? { key: apiKey } : {}), enabled: true });
      toast.success("BYOK key saved!");
      setApiKey("");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDisable = async () => {
    try {
      await updateBYOK.mutateAsync({ enabled: false });
      toast.success("BYOK disabled");
      setKeyValid(null);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="editorial-card p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <PixelKey size={16} />
        <h3 className="font-pixel text-sm font-bold text-foreground">Bring Your Own Key (BYOK)</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        Use your own Anthropic API key for unlimited AI builds. Your key is stored encrypted.
      </p>

      <div className="flex items-center gap-2 mb-4">
        {hasKey && byokEnabled ? (
          <div className="flex items-center gap-2 text-emerald-400 text-sm">
            <CheckCircle className="w-4 h-4" />
            <span>BYOK active, using your key</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Lock className="w-4 h-4" />
            <span>No key set, using platform key</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 mb-3">
        <Input
          type="password"
          placeholder="sk-ant-..."
          value={apiKey}
          onChange={(e) => { setApiKey(e.target.value); setKeyValid(null); }}
          className="flex-1 text-sm"
        />
        <Button
          size="sm"
          variant="outline"
          className="rounded-full"
          onClick={handleTestKey}
          disabled={!apiKey || testing}
        >
          {testing ? <Loader2 className="w-3 h-3 animate-spin" /> : "Test Key"}
        </Button>
      </div>

      <div className="flex gap-2">
        <Button
          size="sm"
          className="rounded-full bg-accent text-accent-foreground hover:opacity-90"
          onClick={handleSave}
          disabled={!apiKey || keyValid === false || updateBYOK.isPending}
        >
          Save Key
        </Button>
        {hasKey && byokEnabled && (
          <Button
            size="sm"
            variant="outline"
            className="rounded-full"
            onClick={handleDisable}
            disabled={updateBYOK.isPending}
          >
            Disable BYOK
          </Button>
        )}
      </div>
    </motion.div>
  );
}
