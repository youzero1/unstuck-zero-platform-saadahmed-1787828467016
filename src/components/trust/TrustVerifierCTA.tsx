import { useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { motion } from "framer-motion";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";

export default function TrustVerifierCTA() {
  const navigate = useNavigate();
  const [receiptId, setReceiptId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = receiptId.trim().toUpperCase();
    if (!id) return;
    navigate(`/verify/${id}`);
  };

  return (
    <section className="px-6 py-20 md:py-28">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-3xl rounded-2xl border border-accent/30 bg-accent/10 p-8 text-center md:p-12"
      >
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-accent/20 text-accent">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h2 className="font-pixel text-2xl font-bold md:text-3xl">Verify a work record now</h2>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
        >
          <input
            value={receiptId}
            onChange={(e) => setReceiptId(e.target.value.toUpperCase())}
            placeholder="RECEIPT-ID"
            aria-label="Receipt ID"
            className="min-w-0 flex-1 rounded-md border border-border bg-background px-4 py-3 font-mono text-sm uppercase outline-hidden focus:border-accent"
          />
          <button
            type="submit"
            disabled={!receiptId.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Search className="h-4 w-4" />
            Check receipt
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </motion.div>
    </section>
  );
}
