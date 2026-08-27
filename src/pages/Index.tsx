import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Link, useNavigate } from "@/lib/router-compat";
import { ArrowRight, ArrowDown, Linkedin, Twitter } from "lucide-react";
import { platformLogos } from "@/components/PlatformLogos";
import PublicNav from "@/components/PublicNav";
import codingCloudVideo from "@/assets/coding_cloud.mp4.asset.json";
import PixelatedVideo from "@/components/PixelatedVideo";
import { Button } from "@/components/ui/button";
import CursorDitherTrail from "@/components/ui/cursor-dither-trail";
import HumanBreakoutHero from "@/components/ui/human-breakout-hero";
import { CursorDrivenParticleTypography } from "@/components/ui/cursor-driven-particles-typography";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import {
  PixelHammer,
  PixelLightning,
  PixelRobot,
  PixelStore,
  PixelChat,
  PixelCheck,
  PixelNote,
  PixelCompass,
  PixelParty,
  PixelDatabase,
  PixelStar,
  PixelShield,
  PixelEye,
} from "@/components/PixelIcons";
import PixelMascot from "@/components/PixelMascot";
import SummonAnimation from "@/components/SummonAnimation";
import SummonGlobe from "@/components/ui/summon-globe";
import { useAuth } from "@/contexts/AuthContext";

/* ── animations ── */
const fade = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.55, ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number] },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number] },
  },
};

const socialLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/summon-dev/",
    icon: Linkedin,
  },
  {
    label: "X",
    href: "https://x.com/summonadev",
    icon: Twitter,
  },
];

/* ── typing animation hook ── */
function useTypingEffect(texts: string[], speed = 50, pause = 2000) {
  const [display, setDisplay] = useState("");
  const [idx, setIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = texts[idx]!;
    if (!deleting && charIdx < current.length) {
      const t = setTimeout(() => {
        setDisplay(current.slice(0, charIdx + 1));
        setCharIdx(charIdx + 1);
      }, speed);
      return () => clearTimeout(t);
    }
    if (!deleting && charIdx === current.length) {
      const t = setTimeout(() => setDeleting(true), pause);
      return () => clearTimeout(t);
    }
    if (deleting && charIdx > 0) {
      const t = setTimeout(() => {
        setDisplay(current.slice(0, charIdx - 1));
        setCharIdx(charIdx - 1);
      }, speed / 2);
      return () => clearTimeout(t);
    }
    if (deleting && charIdx === 0) {
      setDeleting(false);
      setIdx((idx + 1) % texts.length);
    }
    return undefined;
  }, [charIdx, deleting, idx, texts, speed, pause]);

  return display;
}

/* ── data ── */
const appIdeas = [
  "Build me a kanban board with drag and drop",
  "Create a fitness tracker with weekly charts",
  "Make a recipe app with meal planning",
  "Build a budget tracker with categories",
];

const pricing = [
  {
    name: "Free",
    price: "$0",
    period: "",
    features: ["10 builds/day", "Deploy to summon.dev", "In-browser preview", "Community support"],
    cta: "Start Building, Free",
    popular: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/mo",
    features: [
      "Unlimited builds",
      "Custom domains",
      "Priority deploy",
      "Bring your own API key",
      "GitHub push",
      "Guided build planning",
    ],
    cta: "Go Pro",
    popular: true,
  },
];

const devPricing = [
  { task: "Human Verify", price: "90 tokens", desc: "A human checks your app and tells you if it is safe to launch" },
  { task: "Bug Fix", price: "990 tokens", desc: "One bounded issue, fixed and verified" },
  { task: "Feature Finish", price: "2,990 tokens", desc: "A feature taken from AI draft to actually working" },
];

const TILE_SIZE = 17;
const TILE_STEP = 19;
const MAP_ORIGIN = { x: 58, y: 50 };

const tilePoint = (col: number, row: number) => ({
  x: MAP_ORIGIN.x + col * TILE_STEP + TILE_SIZE / 2,
  y: MAP_ORIGIN.y + row * TILE_STEP + TILE_SIZE / 2,
});

type MapPin = {
  id: string;
  label: string;
  city: string;
  code?: string;
  x: number;
  y: number;
  type: "builder" | "developer";
  labelDx?: number;
  labelDy?: number;
  labelAnchor?: "start" | "middle" | "end";
};

const mapTileRows = [
  [1, [[10, 13], [32, 32]]],
  [2, [[8, 14], [30, 35]]],
  [3, [[5, 11], [25, 27], [31, 39]]],
  [4, [[3, 12], [24, 27], [30, 43]]],
  [5, [[1, 11], [14, 15], [23, 26], [29, 44]]],
  [6, [[0, 10], [14, 16], [23, 28], [29, 45]]],
  [7, [[4, 11], [14, 17], [20, 23], [26, 45]]],
  [8, [[5, 13], [15, 17], [19, 23], [25, 44]]],
  [9, [[6, 13], [16, 18], [20, 25], [27, 42]]],
  [10, [[7, 14], [18, 20], [22, 28], [30, 40], [44, 44]]],
  [11, [[8, 13], [18, 22], [24, 31], [33, 39], [43, 43]]],
  [12, [[9, 13], [18, 24], [26, 31], [34, 38]]],
  [13, [[10, 13], [19, 25], [27, 31], [35, 36]]],
  [14, [[11, 14], [20, 27], [29, 31]]],
  [15, [[12, 15], [21, 29], [32, 32]]],
  [16, [[11, 15], [21, 29], [33, 34]]],
  [17, [[12, 16], [22, 29], [34, 35]]],
  [18, [[12, 16], [23, 28], [35, 35]]],
  [19, [[13, 16], [24, 28], [36, 37]]],
  [20, [[13, 16], [25, 28], [37, 39]]],
  [21, [[14, 16], [26, 28], [38, 41]]],
  [22, [[14, 16], [27, 27], [38, 42]]],
  [23, [[15, 16], [38, 42]]],
  [24, [[15, 15], [39, 43]]],
  [25, [[15, 15], [40, 42]]],
];

const mapTiles = mapTileRows.flatMap(([row, segments]) =>
  (segments as number[][]).flatMap(([start, end]) =>
    Array.from({ length: end! - start! + 1 }, (_, index) => [start! + index, row as number]),
  ),
);

const mapPins: MapPin[] = [
  { id: "dc", label: "Builder", city: "DC", ...tilePoint(13, 8), type: "builder", labelDy: -20 },
  { id: "sf", label: "Builder", city: "SF", ...tilePoint(4, 7), type: "builder", labelDy: -20 },
  { id: "mexico", label: "Dev", city: "Mexico", code: "MX", ...tilePoint(8, 11), type: "developer", labelDx: -13, labelDy: 27, labelAnchor: "end" },
  { id: "colombia", label: "Dev", city: "Colombia", code: "CO", ...tilePoint(14, 15), type: "developer", labelDx: -12, labelDy: 24, labelAnchor: "end" },
  { id: "brazil", label: "Dev", city: "Brazil", code: "BR", ...tilePoint(18, 18), type: "developer", labelDx: 16, labelDy: 5, labelAnchor: "start" },
  { id: "argentina", label: "Dev", city: "Argentina", code: "AR", ...tilePoint(16, 23), type: "developer", labelDy: 31 },
  { id: "poland", label: "Dev", city: "Poland", code: "PL", ...tilePoint(26, 5), type: "developer", labelDx: -10, labelDy: -18, labelAnchor: "end" },
  { id: "ukraine", label: "Dev", city: "Ukraine", code: "UA", ...tilePoint(29, 6), type: "developer", labelDx: 16, labelDy: -8, labelAnchor: "start" },
  { id: "romania", label: "Dev", city: "Romania", code: "RO", ...tilePoint(28, 8), type: "developer", labelDx: 16, labelDy: 25, labelAnchor: "start" },
  { id: "pakistan", label: "Dev", city: "Pakistan", code: "PK", ...tilePoint(33, 10), type: "developer", labelDx: -14, labelDy: -18, labelAnchor: "end" },
  { id: "india", label: "Dev", city: "India", code: "IN", ...tilePoint(35, 12), type: "developer", labelDx: -10, labelDy: 29, labelAnchor: "end" },
  { id: "vietnam", label: "Dev", city: "Vietnam", code: "VN", ...tilePoint(39, 13), type: "developer", labelDx: 16, labelDy: 5, labelAnchor: "start" },
  { id: "philippines", label: "Dev", city: "Philippines", code: "PH", ...tilePoint(42, 12), type: "developer", labelDx: 12, labelDy: -15, labelAnchor: "start" },
];

const mapPinById = Object.fromEntries(mapPins.map((pin) => [pin.id, pin]));

const routePath = (fromId: string, toId: string, arc = 90) => {
  const from = mapPinById[fromId]!;
  const to = mapPinById[toId]!;
  const midX = (from.x + to.x) / 2;
  const controlY = Math.min(from.y, to.y) - arc;
  return `M${from.x} ${from.y} C${midX} ${controlY} ${midX} ${controlY} ${to.x} ${to.y}`;
};

const mapRoutes = [
  { id: "dc-mexico", d: routePath("dc", "mexico", 46), delay: 0 },
  { id: "dc-colombia", d: routePath("dc", "colombia", 54), delay: 0.25 },
  { id: "sf-brazil", d: routePath("sf", "brazil", 64), delay: 0.5 },
  { id: "sf-argentina", d: routePath("sf", "argentina", 58), delay: 0.75 },
  { id: "dc-poland", d: routePath("dc", "poland", 86), delay: 1 },
  { id: "dc-ukraine", d: routePath("dc", "ukraine", 94), delay: 1.25 },
  { id: "dc-romania", d: routePath("dc", "romania", 76), delay: 1.5 },
  { id: "sf-pakistan", d: routePath("sf", "pakistan", 118), delay: 1.75 },
  { id: "dc-india", d: routePath("dc", "india", 106), delay: 2 },
  { id: "sf-vietnam", d: routePath("sf", "vietnam", 112), delay: 2.25 },
  { id: "dc-philippines", d: routePath("dc", "philippines", 118), delay: 2.5 },
];

// Platform logos moved to PlatformLogos.tsx

/* ── section wrapper with IntersectionObserver ── */
function Section({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <section
      id={id}
      ref={ref}
      className={`${className} transition-opacity duration-700 ${inView ? "opacity-100" : "opacity-0"}`}
    >
      {children}
    </section>
  );
}

function PixelNetworkMap() {
  return (
    <Section id="network" className="py-16 md:py-32 px-4 md:px-6">
      <div className="max-w-[1120px] mx-auto">
        <div className="grid lg:grid-cols-[0.82fr_1.18fr] gap-8 lg:gap-12 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fade}
            custom={0}
            className="text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 mb-5">
              <span className="h-2 w-2 rounded-xs bg-accent animate-pulse" />
              <span className="font-pixel text-[11px] uppercase tracking-[0.16em] text-accent">
                Live network signal
              </span>
            </div>
            <h2 className="font-pixel text-3xl md:text-5xl font-bold mb-4">
              Builders and developers, connected in real time
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">
              The pre-launch list is not just a signup pile. It is the first map of US builders meeting vetted teams across India, Poland, Ukraine, Vietnam, Mexico, the Philippines, Brazil, Argentina, Romania, Colombia, and Pakistan.
            </p>
            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto lg:mx-0">
              {[
                ["Builders", "42"],
                ["Dev Hubs", "11"],
                ["Routes", "Live"],
              ].map(([label, value]) => (
                <div key={label} className="border border-border bg-card/50 p-4 text-center">
                  <p className="font-pixel text-xl text-foreground">{value}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={scaleIn}
            className="relative"
          >
            <div className="absolute -inset-1 translate-x-2 translate-y-2 bg-accent/20 rounded-md pointer-events-none" aria-hidden />
            <div className="relative overflow-hidden rounded-md border-2 border-border bg-card p-3 md:p-5 shadow-2xl shadow-accent/10">
              <div className="flex items-center justify-between border-b border-border pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-400/80" />
                  <span className="h-3 w-3 rounded-full bg-yellow-400/80" />
                  <span className="h-3 w-3 rounded-full bg-green-400/80" />
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  summon.network
                </p>
              </div>

              <div className="relative aspect-[16/9] overflow-hidden rounded-xs border border-border bg-[#fff8ef] dark:bg-background">
                <div className="absolute inset-0 opacity-[0.16] [background-image:linear-gradient(hsl(var(--foreground))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--foreground))_1px,transparent_1px)] [background-size:19px_19px]" />
                <svg viewBox="0 0 1000 520" className="absolute inset-0 h-full w-full" role="img" aria-label="Pixel world map with builders and developers connected by animated paths">
                  <g>
                    {mapTiles.map(([col, row], index) => (
                      <rect
                        key={`${col}-${row}-${index}`}
                        x={MAP_ORIGIN.x + col! * TILE_STEP}
                        y={MAP_ORIGIN.y + row! * TILE_STEP}
                        width={TILE_SIZE}
                        height={TILE_SIZE}
                        className="fill-[#d9cab8] stroke-[#fff8ef] dark:fill-[#6f665c] dark:stroke-background"
                        strokeWidth="2"
                      />
                    ))}
                  </g>

                  <g>
                    {mapRoutes.map((route) => (
                      <motion.path
                        key={route.id}
                        d={route.d}
                        fill="none"
                        stroke="hsl(var(--accent))"
                        strokeWidth="5"
                        strokeLinecap="square"
                        strokeDasharray="14 16"
                        initial={{ pathLength: 0, opacity: 0.15, strokeDashoffset: 0 }}
                        animate={{
                          pathLength: [0.08, 1, 1],
                          opacity: [0.2, 0.95, 0.35],
                          strokeDashoffset: [0, -120],
                        }}
                        transition={{
                          duration: 4.6,
                          delay: route.delay,
                          repeat: Infinity,
                          repeatDelay: 0.7,
                          ease: "easeInOut",
                        }}
                      />
                    ))}
                  </g>

                  <g>
                    {mapPins.map((pin, index) => (
                      <motion.g
                        key={pin.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.12 + 0.4, type: "spring", stiffness: 260, damping: 16 }}
                      >
                        <rect
                          x={pin.x - 9}
                          y={pin.y - 9}
                          width="18"
                          height="18"
                          className={pin.type === "builder" ? "fill-[#111111]" : "fill-accent"}
                        />
                        <rect
                          x={pin.x - 4}
                          y={pin.y - 4}
                          width="8"
                          height="8"
                          className={pin.type === "builder" ? "fill-accent" : "fill-accent-foreground"}
                        />
                        <motion.rect
                          x={pin.x - 13}
                          y={pin.y - 13}
                          width="26"
                          height="26"
                          fill="none"
                          stroke={pin.type === "builder" ? "hsl(var(--foreground))" : "hsl(var(--accent))"}
                          strokeWidth="3"
                          initial={{ opacity: 0.45, scale: 0.7 }}
                          animate={{ opacity: [0.65, 0], scale: [0.7, 1.5] }}
                          transition={{ duration: 1.8, delay: index * 0.24, repeat: Infinity, repeatDelay: 1.2 }}
                        />
                        <text
                          x={pin.x + (pin.labelDx ?? 0)}
                          y={pin.y + (pin.labelDy ?? -20)}
                          textAnchor={pin.labelAnchor ?? "middle"}
                          className="fill-foreground font-mono text-[16px] font-bold"
                        >
                          {pin.code ?? pin.city}
                        </text>
                      </motion.g>
                    ))}
                  </g>
                </svg>

                <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 rounded-md border border-border bg-background/90 px-2 py-1 text-[10px] sm:gap-2 sm:px-3 sm:py-2 sm:text-xs">
                    <span className="h-3 w-3 bg-foreground" />
                    <span className="font-mono text-muted-foreground">Builder<span className="hidden sm:inline"> pins</span></span>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-md border border-border bg-background/90 px-2 py-1 text-[10px] sm:gap-2 sm:px-3 sm:py-2 sm:text-xs">
                    <span className="h-3 w-3 bg-accent" />
                    <span className="font-mono text-muted-foreground">Developer<span className="hidden sm:inline"> pins</span></span>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {mapPins.filter((pin) => pin.type === "developer").map((pin) => (
                  <span
                    key={pin.id}
                    className="border border-border bg-background px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground"
                  >
                    {pin.city}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Section>
  );
}

function HeroVideoBlock() {
  return (
    <div className="relative min-w-0 overflow-hidden">
      <div className="absolute -inset-1 translate-x-2 translate-y-2 rounded-md bg-accent/25 pointer-events-none" aria-hidden />
      <div className="relative aspect-[16/10] min-h-[320px] w-full overflow-hidden rounded-md border-2 border-white/15 bg-black shadow-2xl shadow-accent/10 sm:min-h-[440px]">
        <PixelatedVideo
          src={codingCloudVideo.url}
          pixelWidth={420}
          ariaLabel="A developer working outdoors while the human layer joins the AI build"
          className="absolute inset-0 h-full w-full object-cover"
        />
        
        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 text-white backdrop-blur-xs sm:left-6 sm:top-6">
          <span className="h-2 w-2 rounded-xs bg-accent animate-pulse" />
          <span className="font-pixel text-[10px] uppercase tracking-[0.16em]">Human layer active</span>
        </div>
      </div>
    </div>
  );
}

/* ── main component ── */
export default function Index() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const typed = useTypingEffect(appIdeas, 45, 2200);

  useEffect(() => {
    if (user) navigate("/builder", { replace: true });
  }, [user, navigate]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <CursorDitherTrail
        className="pointer-events-none fixed inset-0 z-0 h-screen w-screen opacity-40"
        trailColor="#F97316"
        dotSize={4}
        fadeDuration={900}
      />

      {/* ═══ Nav ═══ */}
      <PublicNav />

      {/* ═══ Hero ═══ */}
      <section className="relative px-4 pb-16 pt-28 md:px-6 md:pb-32 md:pt-44">
        <div className="max-w-[1280px] mx-auto relative">
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
            {/* ── Left: copy + CTAs ── */}
            <div className="min-w-0 text-center lg:text-left lg:order-1">
              <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="mb-5 flex justify-center lg:justify-start">
                <PixelMascot size="lg" mood="waving" />
              </motion.div>

              <motion.h1
                initial="hidden"
                animate="visible"
                variants={fade}
                custom={1}
                className="mb-5 font-pixel text-[1.72rem] font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl"
              >
                <span className="block">Prompt.</span>
                <span className="block">Code.</span>
                <span className="block text-accent drop-shadow-[0_0_24px_rgba(249,115,22,0.35)]">Summon.</span>
                <span className="block">Launch.</span>
              </motion.h1>

              <motion.p
                initial="hidden"
                animate="visible"
                variants={fade}
                custom={2}
                className="mx-auto mb-6 max-w-[320px] text-sm leading-relaxed text-muted-foreground sm:max-w-[560px] sm:text-base md:text-lg lg:mx-0"
              >
                AI builds it. A vetted human fixes it. You ship it.&nbsp;
              </motion.p>


              <motion.div
                initial="hidden"
                animate="visible"
                variants={fade}
                custom={3}
                className="flex flex-col items-center lg:items-start gap-3"
              >
                <Button
                  size="lg"
                  className="w-full max-w-[320px] rounded-full bg-accent px-10 text-base font-semibold text-accent-foreground shadow-[0_0_30px_rgba(249,115,22,0.35)] hover:bg-accent/90 sm:w-auto"
                  asChild
                >
                  <Link to="/waitlist">
                    <PixelLightning size={14} white /> Join the Waitlist
                  </Link>
                </Button>
                <p className="text-xs text-muted-foreground">
                  Free to join · No card required · First summon on us
                </p>
              </motion.div>

            </div>

            {/* ── Right: live Summon demo (above the fold) ── */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={scaleIn}
              className="relative mx-auto w-full min-w-0 max-w-full overflow-hidden sm:max-w-[560px] lg:max-w-none lg:order-2"
            >
              <HeroVideoBlock />
              <p className="mx-auto mt-3 max-w-[300px] text-center font-pixel text-[10px] uppercase tracking-[0.16em] text-muted-foreground sm:max-w-none sm:text-[11px] sm:tracking-[0.2em]">
                Prompt layer breaks · Human layer comes online
              </p>
            </motion.div>
          </div>
        </div>

      </section>

      {/* ═══ Human summon clarity ═══ */}
      <Section className="px-4 py-20 md:px-6 md:py-32">
        <div className="mx-auto grid max-w-[1180px] items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={scaleIn}
            className="relative mx-auto w-full min-w-0 max-w-[620px] lg:max-w-none"
          >
            <div className="absolute -inset-1 translate-x-2 translate-y-2 rounded-2xl bg-accent/20 pointer-events-none" aria-hidden />
            <div className="relative">
              <SummonAnimation />
            </div>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fade}
            custom={0}
            className="text-center lg:text-right"
          >
            <p className="mb-5 font-pixel text-xs font-bold uppercase tracking-[0.18em] text-accent">
              The summon is the magic
            </p>
            <h2 className="font-pixel text-3xl font-bold leading-tight sm:text-5xl md:text-6xl">
              Summon a trusted human developer in minutes to help launch your project.
            </h2>
            <p className="mx-auto mt-8 max-w-[680px] text-lg leading-8 text-muted-foreground md:text-xl md:leading-9 lg:ml-auto lg:mr-0">
              AI gets the first build moving. Summon brings in a vetted developer when the work needs judgment, fixes, integrations, deployment help, or someone accountable enough to get it across the line.
            </p>
          </motion.div>
        </div>
      </Section>

      {/* ═══ Vision preview ═══ */}
      <Section id="vision" className="px-4 py-16 md:px-6 md:py-28">
        <div className="mx-auto grid max-w-[1180px] items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="text-left">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fade}
              custom={0}
            >
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1">
                <span className="h-2 w-2 rounded-xs bg-accent" />
                <span className="font-pixel text-[11px] uppercase tracking-[0.16em] text-accent">
                  Our Vision
                </span>
              </div>
              <h2 className="font-pixel text-3xl font-bold leading-tight sm:text-5xl">
                The human layer powering AI software.
              </h2>
              <p className="mt-6 max-w-[620px] text-lg leading-8 text-muted-foreground">
                AI is making software creation available to everyone. That does not make humans less important. It makes the right humans more important, closer to the work, and needed at the exact moment the machine reaches the edge of its judgment.
              </p>
              <p className="mt-5 max-w-[620px] text-lg leading-8 text-muted-foreground">
                Summon is building the trusted network for that moment: vetted developers, live handoff, verified work records, and project protection built into the AI build flow.
              </p>
              <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row">
                <Button className="rounded-full bg-accent px-7 text-accent-foreground hover:bg-accent/90" asChild>
                  <Link to="/waitlist">
                    <PixelLightning size={14} white /> Join the Waitlist
                  </Link>
                </Button>
                <Button variant="outline" className="rounded-full px-7" asChild>
                  <Link to="/vision">
                    Read the Vision <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fade}
            custom={1}
            className="relative min-w-0"
          >
            <div className="absolute -inset-1 translate-x-2 translate-y-2 rounded-md bg-accent/25 pointer-events-none" aria-hidden />
            <div className="relative overflow-hidden rounded-md border-2 border-white/15 bg-black shadow-2xl shadow-accent/10">
              <div className="relative aspect-[4/3] w-full">
                <HumanBreakoutHero />
              </div>
              
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 text-white backdrop-blur-xs">
                <span className="h-2 w-2 rounded-xs bg-accent animate-pulse" />
                <span className="font-pixel text-[10px] uppercase tracking-[0.16em]">Human layer active</span>
              </div>
            </div>
          </motion.div>
        </div>

      </Section>

      {/* ═══ Human layer ═══ */}
      <Section className="py-16 md:py-24 px-4 md:px-6 overflow-hidden">
        <div className="max-w-[1100px] mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fade}
            custom={0}
            className="text-center mb-8 md:mb-12"
          >
            <p className="text-accent font-pixel text-xs uppercase tracking-[0.2em] mb-3">
              The layer behind the AI
            </p>
            <h2 className="font-pixel text-2xl md:text-4xl font-bold mb-3">
              Real humans. Real sessions. Real code.
            </h2>
            <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto">
              Hover to disrupt the signal. Every particle is a person ready to drop in.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={scaleIn}
            className="relative mx-auto h-[220px] sm:h-[280px] md:h-[360px] lg:h-[420px] w-full max-w-[1000px] rounded-2xl border border-border/50 bg-card/30"
          >
            <CursorDrivenParticleTypography
              text="HUMAN"
              fontFamily="Pixelify Sans, sans-serif"
              fontSize={220}
              particleSize={2}
              particleDensity={5}
              dispersionStrength={18}
              returnSpeed={0.07}
              className="text-primary"
            />
          </motion.div>
        </div>
      </Section>

      {/* Pricing removed, coming later */}

      {/* ═══ Chrome Extension, Works Everywhere ═══ */}
      <Section className="py-16 md:py-32 px-4 md:px-6">
        <div className="max-w-[900px] mx-auto text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={0} className="mb-8">
            <SummonGlobe className="max-w-[380px] md:max-w-[460px]" />
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Vetted devs on standby worldwide
            </p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={0}>
            <h2 className="font-pixel text-3xl md:text-5xl font-bold mb-4">
              Stuck? Summon a Dev. <span className="text-accent">Anywhere.</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-lg mx-auto mb-12">
              Our Chrome extension brings expert developers to any coding platform
            </p>
          </motion.div>

          {/* Platform logos, scrolling marquee */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={1} className="mb-16 overflow-hidden">
            <div className="flex animate-marquee gap-8 w-max">
              {[...platformLogos, ...platformLogos].map((p, i) => (
                <div key={`${p.name}-${i}`} className="flex items-center gap-3 px-5 py-3 rounded-xl border border-border/40 bg-card/30 shrink-0 hover:border-accent/30 transition-colors">
                  <p.Logo />
                  <span className="text-sm font-medium text-muted-foreground">{p.name}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* 3-step how it works */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              { step: "1", icon: PixelStore, title: "Install Extension", desc: "Add SUMMON to Chrome in one click" },
              { step: "2", icon: PixelChat, title: "Click When Stuck", desc: "Hit the SUMMON button on any coding platform" },
              { step: "3", icon: PixelLightning, title: "Dev Joins in 60s", desc: "A vetted developer drops into your session" },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fade}
                custom={i + 2}
                className="relative rounded-2xl border border-border/50 bg-card/50 p-7 text-center"
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center justify-center font-pixel">
                  {s.step}
                </div>
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-4 mt-2">
                  <s.icon size={24} />
                </div>
                <h3 className="font-pixel text-lg font-bold mb-1">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={5}>
            <Button
              size="lg"
              className="rounded-full px-8 bg-accent text-accent-foreground hover:bg-accent/90 text-base font-medium shadow-[0_0_30px_rgba(249,115,22,0.3)]"
              asChild
            >
              <Link to="/waitlist">
                <PixelLightning size={14} white /> Get Early Access
              </Link>
            </Button>
          </motion.div>
        </div>
      </Section>

      {/* ═══ Final CTA ═══ */}
      <section className="py-16 md:py-32 px-4 md:px-6 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full bg-accent/5 blur-[120px]" />
        </div>
        <div className="max-w-[600px] mx-auto text-center relative">
          <PixelMascot size="md" mood="happy" className="mx-auto mb-6" />
          <h2 className="font-pixel text-4xl md:text-6xl font-bold leading-[1.05] tracking-tight mb-5">
            Stuck in AI.
            <br />
            <span className="text-accent">Summon a real human.</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Hit a wall with AI? A vetted developer drops into your live build session in seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              size="lg"
              className="rounded-full px-10 bg-accent text-accent-foreground hover:bg-accent/90 text-base font-medium shadow-[0_0_30px_rgba(249,115,22,0.3)]"
              asChild
            >
              <Link to="/signup">
                <PixelLightning size={14} white /> Get Started Free
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="rounded-full px-8 text-base" asChild>
              <Link to="/waitlist">Join the Waitlist <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ═══ Developer CTA ═══ */}
      <Section id="developers" className="py-16 md:py-32 px-4 md:px-6">
        <div className="max-w-[700px] mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fade}
            custom={0}
            className="rounded-2xl border border-accent/30 bg-accent/5 p-10 md:p-14 text-center relative overflow-hidden"
          >
            {/* Developer access badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/40 bg-background/60 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              <span className="text-[11px] font-pixel uppercase tracking-wider text-accent">
                Developer Access Opens For 2027 Launch
              </span>
            </div>

            <PixelHammer size={32} className="mx-auto mb-5" />
            <h2 className="font-pixel text-2xl md:text-3xl font-bold mb-3">
              Are you a developer? Request your early access
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-2 max-w-md mx-auto">
              Apply for the <span className="text-foreground font-semibold">2027 launch cohort</span>. Approved developers earn Summon tokens for approved work and build reputation through completed jobs, client trust, and verified skill.
            </p>
            <p className="text-sm text-muted-foreground/80 mb-8 max-w-md mx-auto">
              Early applicants get reviewed before paid sessions open.
            </p>

            <Button
              size="lg"
              className="rounded-full px-8 bg-accent text-accent-foreground hover:bg-accent/90 text-base font-medium shadow-[0_0_30px_rgba(249,115,22,0.3)]"
              asChild
            >
              <Link to="/dev-apply">
                Request Early Access <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
            <p className="text-xs text-muted-foreground mt-4">
              Tokenomics are being finalized. Apply now to be reviewed before public launch.
            </p>
          </motion.div>
        </div>
      </Section>

      {/* ═══ Footer ═══ */}
      <footer className="py-12 md:py-16 px-4 md:px-6 border-t border-border/50">
        <div className="max-w-[1000px] mx-auto">
          <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-10">
            <div>
              <span className="font-logo text-xl font-bold">SUMMON</span>
              <p className="text-sm text-muted-foreground mt-2 max-w-[260px]">
                Build with AI. Ship with developers. The fastest way from idea to production.
              </p>
            </div>
            <div className="flex gap-8 sm:gap-12 md:gap-16 text-sm">
              <div className="space-y-3">
                <p className="font-medium text-foreground">Product</p>
                <Link to="/builder" className="block text-muted-foreground hover:text-accent transition-colors">
                  Builder
                </Link>
                <Link to="/trust" className="block text-muted-foreground hover:text-accent transition-colors">
                  Trust
                </Link>
                <Link to="/vision" className="block text-muted-foreground hover:text-accent transition-colors">
                  Vision
                </Link>
                <Link to="/faq" className="block text-muted-foreground hover:text-accent transition-colors">
                  FAQ
                </Link>
                <Link to="/partners" className="block text-muted-foreground hover:text-accent transition-colors">
                  Partners
                </Link>
              </div>
              <div className="space-y-3">
                <p className="font-medium text-foreground">Developers</p>
                <Link to="/dev-apply" className="block text-muted-foreground hover:text-accent transition-colors">
                  Become a Developer →
                </Link>
                <Link to="/dev-portal" className="block text-muted-foreground hover:text-accent transition-colors">
                  Dev Portal
                </Link>
                <Link to="/careers" className="block text-muted-foreground hover:text-accent transition-colors">
                  Careers
                </Link>
              </div>
              <div className="space-y-3">
                <p className="font-medium text-foreground">Legal</p>
                <Link to="/terms" className="block text-muted-foreground hover:text-accent transition-colors">
                  Terms
                </Link>
                <Link to="/privacy" className="block text-muted-foreground hover:text-accent transition-colors">
                  Privacy
                </Link>
                <Link to="/terms/developer" className="block text-muted-foreground hover:text-accent transition-colors">
                  Developer Agreement
                </Link>
              </div>
              <div className="space-y-3">
                <p className="font-medium text-foreground">Social</p>
                {socialLinks.map(({ label, href, icon: Icon }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`SUMMON on ${label}`}
                    className="flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="border-t border-border/50 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="text-sm text-muted-foreground">
              &copy; 2026 SUMMON. All rights reserved.
            </span>
            <span className="text-sm text-muted-foreground">
              A product by Unstuck Labs.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
