import { Link } from "@/lib/router-compat";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import PublicNav from "@/components/PublicNav";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  PixelCompass,
  PixelNote,
  PixelStore,
  PixelChat,
  PixelLightning,
  PixelStar,
  PixelCalendar,
  PixelHeart,
  PixelCard,
  PixelCheck,
  PixelClipboard,
  PixelParty,
} from "@/components/PixelIcons";
import AsciiImage from "@/components/effects/AsciiImage";
import AmbassadorApplyCta from "@/components/ambassador/AmbassadorApplyCta";
import eventPhoto1 from "@/assets/ambassador-event-1.jpg.asset.json";
import eventPhoto2 from "@/assets/ambassador-event-2.jpg.asset.json";
import eventPhoto3 from "@/assets/ambassador-event-3.jpg.asset.json";

const EVENT_PHOTOS = [
  {
    src: eventPhoto1.url,
    alt: "A full room of builders raising their hands during a SUMMON community night",
    caption: "Community night, Arlington",
    resolution: 112,
  },
  {
    src: eventPhoto2.url,
    alt: "Two SUMMON hosts running a live demo on stage in front of a large screen",
    caption: "Live demo on stage",
    resolution: 104,
  },
  {
    src: eventPhoto3.url,
    alt: "Builders working on laptops during a SUMMON workshop at Unstuck Labs",
    caption: "Build workshop, Unstuck Labs",
    resolution: 120,
  },
];


const ROLES = [
  {
    icon: PixelCompass,
    title: "City Leads",
    body: "Represent SUMMON in your city. Host meetups, show what local builders are shipping, and bring our campaigns to life on the ground.",
    looking: "Organizers with a track record who know how to fill a room.",
  },
  {
    icon: PixelNote,
    title: "Campus Leads",
    body: "Bring SUMMON to your campus through workshops, clubs, and build nights so classmates ship real projects.",
    looking: "Club founders, student leaders, and faculty at the center of campus life.",
  },
  {
    icon: PixelStore,
    title: "Industry Leads",
    body: "Drive adoption in your field. Use your network and your platform, and help us find new ways SUMMON fits your domain.",
    looking: "Respected practitioners who see where the work is going first.",
  },
  {
    icon: PixelChat,
    title: "Educator Leads",
    body: "Take people from curious to capable through content, office hours, livestreams, and hands-on instruction.",
    looking: "Natural teachers who love explaining how things actually work.",
  },
];

const DUTIES = [
  "Help builders get unstuck and improve how they work",
  "Host meetups, workshops, and hackathons online or locally",
  "Publish tips, tutorials, and build write-ups",
  "Give the team direct product feedback and test new features",
  "Keep community spaces welcoming and productive",
];

const PERKS = [
  {
    icon: PixelCard,
    title: "Build credits on us",
    body: "A monthly credit grant so you can keep shipping and keep teaching with the real product.",
  },
  {
    icon: PixelCalendar,
    title: "Your events, covered",
    body: "Event cost reimbursement, a ready-made toolkit, and hands-on coaching from our team.",
  },
  {
    icon: PixelChat,
    title: "A direct line to the team",
    body: "Bring feedback straight to the people building SUMMON and watch it land in the product.",
  },
  {
    icon: PixelStar,
    title: "A spotlight and a crew",
    body: "We amplify your work and add you to a private group of ambassadors around the world.",
  },
  {
    icon: PixelLightning,
    title: "Early access",
    body: "Try new features before launch and help shape them while they are still soft.",
  },
  {
    icon: PixelParty,
    title: "Swag worth wearing",
    body: "Ambassador-only gear, sent out as you hit program milestones.",
  },
];

const PROFILE = [
  {
    icon: PixelHeart,
    title: "You ship with SUMMON",
    body: "You are building real projects, not demos, and you like bringing other people along for the ride.",
  },
  {
    icon: PixelStore,
    title: "You bring people together",
    body: "Meetups, workshops, office hours, or a busy thread. You gather people and make good things happen.",
  },
  {
    icon: PixelCheck,
    title: "You are a natural helper",
    body: "Your first instinct is to unblock someone, and you celebrate their wins louder than your own.",
  },
];

const STEPS = [
  {
    label: "Step 1",
    title: "Fill out the application",
    body: "Tell us how you build, teach, and help others. It takes about ten minutes.",
  },
  {
    label: "Step 2",
    title: "We review on a rolling basis",
    body: "Our team reads every application and reaches out for a short call when there is a fit.",
  },
  {
    label: "Step 3",
    title: "Onboarding and your first event",
    body: "You get the toolkit, the private ambassador space, and support to run your first event.",
  },
];

const FAQS = [
  {
    q: "Is this a paid role?",
    a: "It is not a salaried job. Ambassadors get build credits, event budget, swag, and early access, plus real support from our team.",
  },
  {
    q: "Do I need a big following to apply?",
    a: "No. We care much more about how you help people than about follower counts.",
  },
  {
    q: "I have never hosted an event. Can I still apply?",
    a: "Yes. If you are willing to host your first one, we give you the toolkit, the budget, and coaching to run it well.",
  },
  {
    q: "How much time does this take?",
    a: "Plan for a few hours a month: one activity or piece of content, plus a check-in with the ambassador group.",
  },
  {
    q: "What happens after I apply?",
    a: "You get a confirmation right away. We review on a rolling basis and reply either way, usually within a few weeks.",
  },
  {
    q: "Can I be part of other advocacy programs?",
    a: "Yes. Many of our ambassadors lead in more than one community. We only ask that you keep confidential material confidential.",
  },
  {
    q: "Do I have to speak fluent English?",
    a: "No. Run your community in the language it lives in. Our team just needs enough shared language to support you.",
  },
  {
    q: "Where can I ask questions?",
    a: "Apply and mention your question in the notes, or reach the team from any page on this site. We read everything.",
  },
];

const Ambassadors = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNav />

      <div className="mx-auto max-w-5xl px-6 pb-24 pt-28">
        <Link
          to="/"
          className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        {/* Hero */}
        <section className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 border-2 border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <PixelStar size={14} />
            Ambassador Program
          </div>
          <h1 className="font-pixel text-4xl font-bold leading-tight md:text-6xl">
            SUMMON Ambassadors
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            Ambassadors are the builders who help everyone else ship. You host the
            meetups, answer the hard questions, and show people what is possible when
            AI speed meets real human craft.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AmbassadorApplyCta />
            <Button
              variant="outline"
              className="rounded-none border-2 px-7 font-pixel text-base"
              asChild
            >
              <a href="#program">See how it works</a>
            </Button>
          </div>
        </section>

        {/* Community photo strip, dithered pixel treatment */}
        <section className="mt-14">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EVENT_PHOTOS.map((photo) => (
              <figure
                key={photo.src}
                className="group border-2 border-border bg-card shadow-[4px_4px_0_0_hsl(var(--border))] transition-colors hover:border-accent/60"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <AsciiImage
                    src={photo.src}
                    className="block h-full w-full"
                    cellSize={3}
                    contrast={150}
                    density={18}
                    coverage={100}
                    saturation={120}
                    brightness={70}
                    dither={40}
                    bgOpacity={55}
                    animSpeed={90}
                    animIntensity={70}
                  />
                  <span className="sr-only">{photo.alt}</span>
                </div>
                <figcaption className="border-t-2 border-dashed border-border px-4 py-3 font-pixel text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>



        {/* Four ways to lead */}
        <section id="program" className="mt-20 scroll-mt-24">
          <SectionHeading eyebrow="Roles" title="Four ways to lead" />
          <div className="grid gap-4 md:grid-cols-2">
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <div
                  key={role.title}
                  className="border-2 border-border bg-card p-6 shadow-[4px_4px_0_0_hsl(var(--border))] transition-colors hover:border-accent/60"
                >
                  <Icon size={28} className="mb-4 text-foreground" />
                  <h3 className="font-pixel text-xl font-bold">{role.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{role.body}</p>
                  <p className="mt-4 border-t-2 border-dashed border-border pt-3 text-xs uppercase tracking-[0.12em] text-accent">
                    {role.looking}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* What ambassadors do */}
        <section className="mt-20">
          <SectionHeading eyebrow="The work" title="What ambassadors do" />
          <ul className="grid gap-3">
            {DUTIES.map((duty) => (
              <li
                key={duty}
                className="flex items-start gap-3 border-2 border-border bg-card px-5 py-4 text-sm leading-6"
              >
                <span className="mt-1">
                  <PixelCheck size={16} />
                </span>
                <span>{duty}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Perks */}
        <section className="mt-20">
          <SectionHeading eyebrow="Perks" title="What you get" />
          <div className="grid gap-4 md:grid-cols-3">
            {PERKS.map((perk) => {
              const Icon = perk.icon;
              return (
                <div key={perk.title} className="border-2 border-border bg-card p-5">
                  <Icon size={24} className="mb-4 text-foreground" />
                  <h3 className="font-pixel text-lg font-bold">{perk.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{perk.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Who we look for */}
        <section className="mt-20">
          <SectionHeading eyebrow="Fit" title="Who we are looking for" />
          <div className="grid gap-4 md:grid-cols-3">
            {PROFILE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border-2 border-accent/30 bg-accent/5 p-5"
                >
                  <Icon size={24} className="mb-4 text-foreground" />
                  <h3 className="font-pixel text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-6 border-2 border-dashed border-border p-5 text-sm leading-6 text-muted-foreground">
            We ask ambassadors to show up in the community at least once a week, put
            about an hour a month into program activity, share feedback during early
            access, and uphold the SUMMON code of conduct.
          </p>
        </section>

        {/* How to apply */}
        <section className="mt-20">
          <SectionHeading eyebrow="Process" title="How to apply" />
          <div className="grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.label} className="border-2 border-border bg-card p-5">
                <span className="font-pixel text-xs uppercase tracking-[0.18em] text-accent">
                  {step.label}
                </span>
                <h3 className="mt-3 font-pixel text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-20">
          <SectionHeading eyebrow="Questions" title="Ambassador FAQs" />
          <Accordion type="single" collapsible className="border-2 border-border bg-card">
            {FAQS.map((faq) => (
              <AccordionItem
                key={faq.q}
                value={faq.q}
                className="border-b-2 border-border px-5 last:border-b-0"
              >
                <AccordionTrigger className="text-left font-pixel text-base hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-6 text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Closing CTA */}
        <section className="mt-20 border-2 border-accent/40 bg-accent/10 p-8 text-center">
          <PixelClipboard size={28} className="mx-auto mb-4" />
          <h2 className="font-pixel text-2xl font-bold md:text-3xl">
            Ready to lead your corner of the community?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            Applications are reviewed on a rolling basis. Tell us how you build and who
            you help, and we will take it from there.
          </p>
          <AmbassadorApplyCta className="mt-6" />
        </section>
      </div>
    </div>
  );
};

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-6">
      <span className="font-pixel text-xs uppercase tracking-[0.18em] text-accent">
        {eyebrow}
      </span>
      <h2 className="mt-2 font-pixel text-2xl font-bold md:text-3xl">{title}</h2>
    </div>
  );
}

export default Ambassadors;
