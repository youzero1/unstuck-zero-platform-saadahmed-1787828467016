import { Link } from "@/lib/router-compat";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import facesBleed from "@/assets/vision-faces.jpg";
import AsciiImage from "@/components/effects/AsciiImage";
import { ReadingTextReveal } from "@/components/ui/reading-text-reveal";
import { DitheringShader } from "@/components/ui/dithering-shader";



const futureBeliefs = [
  "Most software will start with AI.",
  "The best software will still need humans.",
  "Trust will become the scarce resource.",
  "Distribution of work will become global, instant, and reputation-driven.",
  "Builders will expect expert help inside the tool, not three meetings later.",
  "The winners will combine machine speed with human responsibility.",
  "The future is not replacing people. It is making the right people instantly useful.",
];

const Vision = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* Faces bleed, ASCII "lines" effect backdrop */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] overflow-hidden">
        <div className="absolute inset-0 opacity-90">
          <AsciiImage
            src={facesBleed}
            className="block h-full w-full"
            cellSize={5}
            contrast={158}
            density={20}
            coverage={100}
            saturation={140}
            brightness={92}
            dither={30}
            bgOpacity={100}
            animSpeed={100}
            animIntensity={90}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/55 via-background/75 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/35 to-background" />
      </div>


      <div className="relative mx-auto max-w-6xl px-6 py-16">
        <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <section className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            Our vision
          </div>
          <h1 className="font-pixel text-4xl font-bold leading-tight md:text-6xl">
            The human infrastructure powering AI workflows across the globe.
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            Summon is building that infrastructure: trusted developers, verified work records, protected projects, and instant human help wherever AI work happens.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button className="rounded-full bg-accent px-7 text-accent-foreground hover:bg-accent/90" asChild>
              <Link to="/waitlist">
                Join the Waitlist <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="rounded-full px-7" asChild>
              <Link to="/trust">See the Trust Layer</Link>
            </Button>
          </div>
        </section>


        <section className="mt-24">
          <h2 className="font-pixel text-4xl font-bold leading-tight text-accent md:text-6xl">What we believe</h2>
          <div className="mt-10">
            <ReadingTextReveal
              segments={futureBeliefs}
              revealedClassName="text-foreground"
              unrevealedClassName="text-muted-foreground/20"
            />
          </div>
        </section>
      </div>

      <section className="relative h-[70vh] w-full overflow-hidden bg-background">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/60 to-transparent" />
        <DitheringShader className="absolute inset-0" />
      </section>
    </div>
  );
};

export default Vision;
