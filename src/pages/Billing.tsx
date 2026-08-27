import { LockedAction } from "@/components/access/LockedAction";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, ArrowUpRight, ArrowDownRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { useSubscription, useCreditTransactions, usePurchaseCredits, useDevEarnings } from "@/hooks/useBilling";
import { PixelLightning, PixelCard, PixelKey } from "@/components/PixelIcons";
import BYOKSettings from "@/components/BYOKSettings";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/mo",
    credits: "50 credits/mo",
    value: null,
    features: [
      "AI Builder (platform key)",
      "20 builds/day limit",
      "Community support",
    ],
    key: "free" as const,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/mo",
    credits: "500 credits/mo",
    value: "Save 42%",
    features: [
      "BYOK option (unlimited AI builds)",
      "Priority dev matching",
      "Unlimited projects",
      "One-click deploy",
    ],
    key: "pro" as const,
    popular: true,
  },
  {
    name: "Team",
    price: "$99",
    period: "/mo",
    credits: "2,000 credits/mo",
    value: "Save 50%",
    features: [
      "BYOK included",
      "Team workspace (5 seats)",
      "Dedicated dev pool",
      "Priority support",
    ],
    key: "team" as const,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    credits: "Unlimited",
    value: null,
    features: [
      "SLA guarantee",
      "Dedicated devs",
      "Custom integrations",
      "On-premise option",
    ],
    key: "enterprise" as const,
  },
];

const creditCosts = [
  { service: "AI Build", cost: "Free (1 cr after daily limit on Free)" },
  { service: "Bug Fix (15 min)", cost: "30 credits" },
  { service: "Feature Build (30 min)", cost: "60 credits" },
  { service: "UI/UX Review", cost: "40 credits" },
  { service: "Architecture Review", cost: "100 credits" },
  { service: "App Store Deploy", cost: "200 credits" },
  { service: "General Help (per 15 min)", cost: "30 credits" },
];

const creditPackages = [
  { id: "starter", name: "Starter Pack", credits: 100, price: "$8" },
  { id: "builder", name: "Builder Pack", credits: 300, price: "$20", popular: true },
  { id: "power", name: "Power Pack", credits: 1000, price: "$50" },
  { id: "mega", name: "Mega Pack", credits: 3000, price: "$120" },
];

const devEarningsTiers = [
  { tier: "Verified", rate: "1x", example: "4 sessions/hr = ~$19/hr" },
  { tier: "Expert", rate: "1.5x", example: "4 sessions/hr = ~$29/hr" },
  { tier: "Elite", rate: "2x", example: "4 sessions/hr = ~$38/hr" },
];

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

export default function Billing() {
  const { data: subscription } = useSubscription();
  const { data: transactions } = useCreditTransactions();
  const { data: earnings } = useDevEarnings();
  const purchaseCredits = usePurchaseCredits();
  const [promoCode, setPromoCode] = useState("");
  const [redeemLoading, setRedeemLoading] = useState(false);

  const handleRedeemPromo = async () => {
    if (!promoCode.trim()) return;
    setRedeemLoading(true);
    try {
      const code = promoCode.trim().toUpperCase();
      const { data: session } = await supabase.auth.getUser();
      const userId = session.user?.id;
      if (!userId) throw new Error("Not logged in");

      // Event and ambassador credit codes are handled by a secure database action.
      const { data: claimed, error: claimErr } = await supabase.rpc("redeem_credit_code" as any, {
        p_code: code,
      });
      if (!claimErr) {
        toast.success(`Redeemed. +${Number(claimed ?? 0)} credits added`);
        setPromoCode("");
        return;
      }
      if (!/not valid/i.test(claimErr.message)) throw new Error(claimErr.message);

      // Fetch promo
      const { data: promo, error: pErr } = await supabase.from("promo_codes" as any).select("*").eq("code", code).eq("is_active", true).single();
      if (pErr || !promo) throw new Error("Invalid or inactive promo code");
      const p = promo as any;


      // Check expiry
      if (p.expires_at && new Date(p.expires_at) < new Date()) throw new Error("This code has expired");
      // Check max uses
      if (p.max_uses !== null && p.current_uses >= p.max_uses) throw new Error("This code has reached its usage limit");

      // Check already redeemed
      const { data: existing } = await supabase.from("promo_redemptions" as any).select("id").eq("promo_code_id", p.id).eq("user_id", userId);
      if (existing && existing.length > 0) throw new Error("You've already redeemed this code");

      // Grant credits
      const { data: profile } = await supabase.from("profiles").select("credits").eq("id", userId).single();
      const newCredits = ((profile as any)?.credits || 0) + p.credits;
      await supabase.from("profiles").update({ credits: newCredits } as any).eq("id", userId);

      // Record transaction
      await supabase.from("transactions").insert({ user_id: userId, type: "credit_purchase", amount: p.credits, description: `Promo code: ${code}` } as any);

      // Insert redemption & increment uses
      await supabase.from("promo_redemptions" as any).insert({ promo_code_id: p.id, user_id: userId });
      await supabase.from("promo_codes" as any).update({ current_uses: p.current_uses + 1 }).eq("id", p.id);

      toast.success(`Redeemed. +${p.credits} credits added`);
      setPromoCode("");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setRedeemLoading(false);
    }
  };

  const credits = subscription?.credits_remaining ?? 0;
  const currentPlan = subscription?.plan ?? "free";

  return (
    <div className="p-4 md:p-10 max-w-[1100px] mx-auto pb-20 md:pb-10">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="mb-10">
        <div className="flex items-center gap-2">
          <PixelCard size={20} />
          <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">Credits & Billing</h1>
        </div>
        <p className="text-muted-foreground text-sm mt-1">Manage your plan, credits, and API keys.</p>
      </motion.div>

      {/* Credit Balance */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="editorial-card p-6 md:p-10 mb-6 md:mb-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="text-sm text-muted-foreground font-medium mb-1">Credit Balance</p>
          <div className="flex items-baseline gap-2">
            <PixelLightning size={24} />
            <span className="font-pixel text-3xl md:text-5xl font-bold text-accent">{credits.toLocaleString()}</span>
            <span className="text-muted-foreground font-medium">credits</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground font-medium mb-1">Current Plan</p>
          <p className="font-pixel text-2xl font-bold text-foreground capitalize">{currentPlan}</p>
        </div>
      </motion.div>

      {/* Credit Packages */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1.5} className="mb-10">
        <h2 className="font-pixel text-lg font-bold mb-4 text-foreground">Buy Credits</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {creditPackages.map((pkg) => (
            <div key={pkg.id} className={`editorial-card p-4 relative ${pkg.popular ? "border-accent shadow-[0_4px_20px_rgba(249,115,22,0.15)]" : ""}`}>
              {pkg.popular && <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-accent text-accent-foreground text-[10px] font-bold rounded-full">Popular</span>}
              <p className="font-pixel text-sm font-bold text-foreground">{pkg.name}</p>
              <p className="text-xs text-muted-foreground mb-2">{pkg.credits.toLocaleString()} credits</p>
              <p className="font-pixel text-lg font-bold text-accent mb-3">{pkg.price}</p>
              <LockedAction label="Buying credits" className="w-full">
                <Button
                  size="sm"
                  className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 text-xs"
                  onClick={() => purchaseCredits.mutate(pkg.id)}
                >
                  <PixelLightning size={12} white /> Buy
                </Button>
              </LockedAction>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Plans */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
        <h2 className="font-pixel text-lg font-bold mb-5 text-foreground">Subscription Plans</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-10">
          {plans.map((plan) => {
            const isCurrent = plan.key === currentPlan;
            return (
              <div key={plan.name} className={`editorial-card p-6 relative ${isCurrent ? "border-accent shadow-[0_4px_20px_rgba(249,115,22,0.15)]" : ""} ${plan.popular ? "ring-1 ring-accent/30" : ""}`}>
                {isCurrent && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-accent text-accent-foreground text-xs font-bold rounded-full">Current</span>}
                {plan.popular && !isCurrent && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-accent text-accent-foreground text-xs font-bold rounded-full">Best Value</span>}
                <p className="font-pixel text-sm font-bold mb-1 text-foreground">{plan.name}</p>
                <div className="flex items-baseline">
                  <p className="font-pixel text-xl font-bold text-foreground">{plan.price}</p>
                  <span className="text-xs text-muted-foreground">{plan.period}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-1">{plan.credits}</p>
                {plan.value && <p className="text-xs text-emerald-400 font-medium mb-2">{plan.value}</p>}
                <ul className="space-y-1.5 mb-4 mt-3">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-1.5 text-xs text-muted-foreground"><Check className="w-3 h-3 text-accent shrink-0 mt-0.5" />{f}</li>
                  ))}
                </ul>
                <Button size="sm" className={`w-full rounded-full ${isCurrent ? "" : "bg-accent text-accent-foreground hover:opacity-90"}`}
                  variant={isCurrent ? "outline" : "default"} disabled={isCurrent}
                  onClick={() => { if (plan.key === "enterprise") { toast.info("Contact us for enterprise pricing"); } else { toast.info("Stripe integration coming soon!"); } }}>
                  {isCurrent ? "Current Plan" : plan.key === "enterprise" ? "Contact Us" : "Upgrade"}
                </Button>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Credit Cost Table */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={2.5} className="mb-10">
        <h2 className="font-pixel text-lg font-bold mb-4 text-foreground">What Credits Buy</h2>
        <div className="editorial-card overflow-hidden">
          <div className="divide-y divide-border">
            {creditCosts.map((item) => (
              <div key={item.service} className="flex items-center justify-between px-5 py-3">
                <span className="text-sm text-foreground">{item.service}</span>
                <span className="text-sm font-medium text-accent">{item.cost}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Redeem Promo Code */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={2.8} className="mb-10">
        <h2 className="font-pixel text-lg font-bold mb-4 text-foreground">Redeem Promo Code</h2>
        <div className="editorial-card p-6">
          <p className="text-xs text-muted-foreground mb-3">Have a promo code or an event credit code? Enter it below to claim your free credits.</p>
          <div className="flex gap-2 max-w-md">
            <Input placeholder="Enter code..." value={promoCode} onChange={e => setPromoCode(e.target.value)}
              className="rounded-xl font-mono uppercase" onKeyDown={e => e.key === "Enter" && handleRedeemPromo()} />
            <Button onClick={handleRedeemPromo} disabled={redeemLoading || !promoCode.trim()}
              className="bg-accent text-accent-foreground hover:opacity-90 rounded-full shrink-0">
              <Tag className="w-3.5 h-3.5 mr-1" /> {redeemLoading ? "Redeeming..." : "Redeem"}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* BYOK Settings */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={3} className="mb-10">
        <BYOKSettings />
      </motion.div>

      {/* Dev Earnings */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={3.5} className="mb-10">
        <h2 className="font-pixel text-lg font-bold mb-4 text-foreground">Developer Earnings</h2>
        <div className="editorial-card p-6">
          <p className="text-xs text-muted-foreground mb-4">Platform takes 20% fee. Earn more with higher verification tiers.</p>
          <div className="space-y-2">
            {devEarningsTiers.map((t) => (
              <div key={t.tier} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <div>
                  <span className="text-sm font-medium text-foreground">{t.tier}</span>
                  <span className="text-xs text-muted-foreground ml-2">({t.rate} rate)</span>
                </div>
                <span className="text-xs text-accent">{t.example}</span>
              </div>
            ))}
          </div>
          {earnings && earnings.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-sm font-medium text-foreground mb-2">Your Earnings</p>
              {earnings.slice(0, 5).map((e) => (
                <div key={e.id} className="flex justify-between py-1.5 text-xs">
                  <span className="text-muted-foreground">{new Date(e.created_at).toLocaleDateString()}</span>
                  <span className="text-emerald-400">+{e.credits_earned} credits</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Transaction History */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={4}>
        <h2 className="font-pixel text-lg font-bold mb-5 text-foreground">Transaction History</h2>
        <div className="editorial-card overflow-x-auto -mx-4 md:mx-0 rounded-none md:rounded-2xl">
          <table className="w-full text-sm min-w-[480px]">
            <thead><tr className="border-b border-border text-muted-foreground">
              <th className="text-left p-4 font-semibold">Description</th>
              <th className="text-right p-4 font-semibold">Amount</th>
              <th className="text-right p-4 font-semibold">Date</th>
            </tr></thead>
            <tbody>
              {(transactions || []).map((t) => {
                const isCredit = t.amount > 0;
                return (
                  <tr key={t.id} className="border-b border-border last:border-0">
                    <td className="p-4 flex items-center gap-2 text-foreground font-medium">
                      {isCredit ? <ArrowUpRight className="w-4 h-4 text-emerald-400" /> : <ArrowDownRight className="w-4 h-4 text-muted-foreground" />}
                      {t.description || t.type}
                    </td>
                    <td className={`p-4 text-right font-bold ${isCredit ? "text-emerald-400" : "text-foreground"}`}>{isCredit ? "+" : ""}{t.amount} cr</td>
                    <td className="p-4 text-right text-muted-foreground">{new Date(t.created_at).toLocaleDateString()}</td>
                  </tr>
                );
              })}
              {!transactions?.length && (
                <tr><td colSpan={3} className="p-4 text-center text-muted-foreground">No transactions yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
