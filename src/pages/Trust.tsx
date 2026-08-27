import { motion } from "framer-motion";
import { Eye, Lock, ReceiptText } from "lucide-react";
import TrustHero from "@/components/trust/TrustHero";
import TrustTimeline from "@/components/trust/TrustTimeline";
import SampleRecord from "@/components/trust/SampleRecord";


const promises = [
  {
    icon: Lock,
    title: "Your work stays private",
    body: "When a developer accepts your task, they automatically opt into a smart contract that covers NDA, IP assignment, and more.",
  },
  {
    icon: Eye,
    title: "You can see who did what",
    body: "Who joined, what changed, and when. It is written down as it happens, not after the fact.",
  },
  {
    icon: ReceiptText,
    title: "You get proof you can check",
    body: "Every session ends with a receipt. Look it up any time to confirm the record has not been altered.",
  },
];

const Trust = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <TrustHero />

      <section className="px-6 py-12 md:py-16">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          {promises.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="rounded-lg border border-border bg-card p-6"
            >
              <item.icon className="mb-4 h-6 w-6 text-accent" />
              <h2 className="font-pixel text-lg font-bold leading-tight">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <TrustTimeline />

      <SampleRecord />

    </div>
  );
};

export default Trust;
