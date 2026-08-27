import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Link, useNavigate } from "@/lib/router-compat";
import { ArrowRight, Check, Play, Star, Users, Zap, Code, Rocket, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import { PixelHammer, PixelLightning, PixelRobot, PixelStore } from "@/components/PixelIcons";
import PixelMascot from "@/components/PixelMascot";
import { useAuth } from "@/contexts/AuthContext";

const fade = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number] },
  }),
};

const features = [
  {
    icon: PixelHammer,
    title: "AI Code Builder",
    description: "Describe your idea in plain English. Get production-ready React code with TypeScript, Tailwind, and modern best practices.",
    badge: "Core Feature"
  },
  {
    icon: PixelStore,
    title: "Expert Developer Network",
    description: "Get stuck? Connect with verified developers who can help debug, add features, or guide your project to completion.",
    badge: "Human Help"
  },
  {
    icon: PixelRobot,
    title: "One-Click Deploy",
    description: "Deploy your projects to Vercel with a single click. Custom domains, automatic builds, and global CDN included.",
    badge: "Zero Config"
  },
  {
    icon: PixelLightning,
    title: "Multi-File Projects",
    description: "Build complex applications with multiple components, routes, and database integration. Not just simple prototypes.",
    badge: "Production Ready"
  },
];

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Startup Founder",
    company: "TechFlow",
    content: "Built our entire MVP in 2 days. The AI understood exactly what we needed, and when we got stuck, a developer helped us add payment integration.",
    rating: 5,
    avatar: "SC"
  },
  {
    name: "Marcus Rivera",  
    role: "Product Manager",
    company: "InnovateCorp",
    content: "SUMMON bridges the gap between idea and execution perfectly. Our team can prototype and iterate faster than ever before.",
    rating: 5,
    avatar: "MR"
  },
  {
    name: "Aisha Patel",
    role: "Designer",
    company: "PixelCraft",
    content: "Finally, a tool that lets me turn my designs into working code without learning to program. The output quality is incredible.",
    rating: 5,
    avatar: "AP"
  },
];

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/mo",
    description: "Perfect for trying out SUMMON",
    features: [
      "20 AI builds per day",
      "Community support",
      "Basic templates",
      "Deploy to Vercel"
    ],
    cta: "Get Started Free",
    popular: false
  },
  {
    name: "Pro",
    price: "$29", 
    period: "/mo",
    description: "For builders who need more power",
    features: [
      "Unlimited AI builds",
      "Priority developer matching",
      "Advanced templates",
      "Custom domains",
      "Priority support"
    ],
    cta: "Start Pro Trial",
    popular: true
  },
  {
    name: "Team",
    price: "$99",
    period: "/mo", 
    description: "For teams and agencies",
    features: [
      "Everything in Pro",
      "5 team seats",
      "Shared projects",
      "Team analytics",
      "Dedicated support"
    ],
    cta: "Contact Sales",
    popular: false
  },
];

const stats = [
  { number: "10,000+", label: "Projects Built" },
  { number: "1,200+", label: "Active Builders" },
  { number: "98%", label: "Success Rate" },
  { number: "2 min", label: "Avg Build Time" }
];

export default function Marketing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const isHeroInView = useInView(heroRef, { once: true });

  const handleGetStarted = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/signup');
    }
  };

  const handleTryDemo = () => {
    if (user) {
      navigate('/builder');
    } else {
      navigate('/signup?demo=true');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      {/* Header */}
      <header className="fixed top-0 w-full bg-background/80 backdrop-blur-lg border-b border-border z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <PixelMascot size="sm" />
              <span className="font-logo text-xl font-bold">SUMMON</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium hover:text-accent transition-colors">Features</a>
              <a href="#pricing" className="text-sm font-medium hover:text-accent transition-colors">Pricing</a>
              <a href="#testimonials" className="text-sm font-medium hover:text-accent transition-colors">Reviews</a>
            </nav>
            <div className="flex items-center gap-3">
              <ThemeSwitcher />
              {user ? (
                <Button onClick={() => navigate('/dashboard')} className="bg-accent text-accent-foreground">
                  Dashboard
                </Button>
              ) : (
                <>
                  <Button variant="ghost" onClick={() => navigate('/login')}>Sign In</Button>
                  <Button onClick={handleGetStarted} className="bg-accent text-accent-foreground">
                    Get Started
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section ref={heroRef} className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <motion.div
              initial="hidden"
              animate={isHeroInView ? "visible" : "hidden"}
              variants={fade}
              custom={0}
            >
              <Badge className="mb-6 bg-accent/10 text-accent border-accent/20">
                🚀 Now in public beta - Join thousands of builders
              </Badge>
              <h1 className="font-pixel text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
                Build Apps with
                <br />
                <span className="bg-gradient-to-r from-accent to-accent/70 bg-clip-text text-transparent">
                  AI + Human Help
                </span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                Describe your app idea in plain English. Get production-ready React code in minutes. 
                When you need help, connect with expert developers instantly.
              </p>
            </motion.div>

            <motion.div 
              initial="hidden"
              animate={isHeroInView ? "visible" : "hidden"}
              variants={fade}
              custom={1}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
            >
              <Button size="lg" onClick={handleGetStarted} className="bg-accent text-accent-foreground text-lg px-8">
                <Rocket className="w-5 h-5 mr-2" />
                Start Building Free
              </Button>
              <Button size="lg" variant="outline" onClick={handleTryDemo} className="text-lg px-8">
                <Play className="w-5 h-5 mr-2" />
                Try Demo
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial="hidden"
              animate={isHeroInView ? "visible" : "hidden"}
              variants={fade}
              custom={2}
              className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto"
            >
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="font-pixel text-2xl md:text-3xl font-bold text-accent mb-1">
                    {stat.number}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-pixel text-3xl md:text-4xl font-bold mb-4">
              Everything you need to build and ship
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From idea to deployed app in minutes, not months. AI handles the code, humans handle the complexity.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fade}
                custom={index}
                className="editorial-card p-8"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <feature.icon size={24} className="text-accent" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{feature.title}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {feature.badge}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 bg-secondary/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-pixel text-3xl md:text-4xl font-bold mb-4">
              Trusted by builders worldwide
            </h2>
            <p className="text-lg text-muted-foreground">
              See what our community is building with SUMMON
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fade}
                custom={index}
                className="bg-background rounded-lg p-6 border border-border"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-accent">
                      {testimonial.avatar}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role} at {testimonial.company}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-pixel text-3xl md:text-4xl font-bold mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-lg text-muted-foreground">
              Start free, upgrade when you need more power
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fade}
                custom={index}
                className={`relative bg-background rounded-lg border p-8 ${
                  plan.popular ? 'border-accent shadow-lg ring-1 ring-accent/20' : 'border-border'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-accent text-accent-foreground">Most Popular</Badge>
                  </div>
                )}
                
                <div className="text-center mb-6">
                  <h3 className="font-pixel text-xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{plan.description}</p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="font-pixel text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <Check className="w-4 h-4 text-accent flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button 
                  className={`w-full ${
                    plan.popular ? 'bg-accent text-accent-foreground' : ''
                  }`}
                  variant={plan.popular ? 'default' : 'outline'}
                  onClick={handleGetStarted}
                >
                  {plan.cta}
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-accent/5">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fade}
            custom={0}
          >
            <h2 className="font-pixel text-3xl md:text-4xl font-bold mb-4">
              Ready to build something amazing?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of builders who are shipping faster with AI + human expertise
            </p>
            <Button size="lg" onClick={handleGetStarted} className="bg-accent text-accent-foreground text-lg px-8">
              <Sparkles className="w-5 h-5 mr-2" />
              Start Building Now
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary/30 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <PixelMascot size="sm" />
                <span className="font-logo text-xl font-bold">SUMMON</span>
              </div>
              <p className="text-muted-foreground mb-4">
                The fastest way to turn ideas into working applications with AI and expert developer support.
              </p>
              <div className="flex items-center gap-4">
                <Badge variant="secondary">🚀 Beta</Badge>
                <span className="text-sm text-muted-foreground">Made with ❤️ by builders</span>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a></li>
                <li><a href="/templates" className="hover:text-foreground transition-colors">Templates</a></li>
                <li><a href="/marketplace" className="hover:text-foreground transition-colors">Developers</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/about" className="hover:text-foreground transition-colors">About</a></li>
                <li><a href="/blog" className="hover:text-foreground transition-colors">Blog</a></li>
                <li><a href="/careers" className="hover:text-foreground transition-colors">Careers</a></li>
                <li><a href="/contact" className="hover:text-foreground transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center">
            <p className="text-sm text-muted-foreground">
              © 2024 SUMMON. All rights reserved.
            </p>
            <div className="flex items-center gap-6 mt-4 sm:mt-0">
              <a href="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy</a>
              <a href="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Terms</a>
              <a href="/security" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Security</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}