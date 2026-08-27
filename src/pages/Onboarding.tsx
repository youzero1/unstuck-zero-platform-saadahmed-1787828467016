import { useState, useEffect } from "react";
import { useNavigate } from "@/lib/router-compat";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Sparkles, 
  Code, 
  Rocket,
  Users,
  Zap,
  X,
  Bot,
  BriefcaseBusiness,
  Gamepad2,
  Globe,
  LayoutDashboard,
  ShoppingCart,
  Smartphone,
  Workflow
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import PixelMascot from "@/components/PixelMascot";

const onboardingSteps = [
  {
    id: 'welcome',
    title: 'Welcome to SUMMON!',
    subtitle: 'Let\'s get you set up to build amazing things',
    component: WelcomeStep,
  },
  {
    id: 'profile', 
    title: 'Tell us about yourself',
    subtitle: 'Help us personalize your experience',
    component: ProfileStep,
  },
  {
    id: 'interests',
    title: 'What do you want to build?',
    subtitle: 'We\'ll suggest templates and features for you',
    component: InterestsStep,
  },
  {
    id: 'first-build',
    title: 'Try your first build',
    subtitle: 'Let\'s create something together!',
    component: FirstBuildStep,
  },
  {
    id: 'complete',
    title: 'You\'re all set!',
    subtitle: 'Ready to start building amazing projects',
    component: CompleteStep,
  },
];

const fade = { 
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.3 }
};

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    role: '',
    experience: '',
    interests: [] as string[],
    bio: '',
    firstProject: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const progress = ((currentStep + 1) / onboardingSteps.length) * 100;
  const CurrentStepComponent = onboardingSteps[currentStep]!.component;

  const nextStep = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const skipOnboarding = () => {
    navigate('/dashboard');
  };

  const completeOnboarding = async () => {
    setIsLoading(true);
    try {
      // Update user profile with onboarding data
      await supabase
        .from('profiles')
        .update({
          role: formData.role || 'user',
          bio: formData.bio,
          onboarded: true,
        })
        .eq('id', user!.id);

      navigate('/dashboard');
      toast.success('Welcome to SUMMON! Ready to start building?');
    } catch (error: any) {
      toast.error('Failed to complete onboarding');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <PixelMascot size="sm" />
          <span className="font-logo text-xl font-bold">SUMMON</span>
        </div>
        <Button variant="ghost" onClick={skipOnboarding} className="text-muted-foreground">
          <X className="w-4 h-4 mr-1" />
          Skip
        </Button>
      </div>

      {/* Progress */}
      <div className="px-6 mb-8">
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between text-sm text-muted-foreground mt-2">
          <span>Step {currentStep + 1} of {onboardingSteps.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div key={currentStep} {...fade}>
              <div className="text-center mb-8">
                <h1 className="font-pixel text-2xl md:text-3xl font-bold mb-2">
                  {onboardingSteps[currentStep]!.title}
                </h1>
                <p className="text-muted-foreground">
                  {onboardingSteps[currentStep]!.subtitle}
                </p>
              </div>

              <CurrentStepComponent 
                formData={formData}
                setFormData={setFormData}
                onNext={nextStep}
                onComplete={completeOnboarding}
                isLoading={isLoading}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between p-6">
        <Button 
          variant="outline" 
          onClick={prevStep}
          disabled={currentStep === 0}
          className="flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </Button>

        {currentStep < onboardingSteps.length - 1 && (
          <Button 
            onClick={nextStep}
            className="flex items-center gap-2 bg-accent text-accent-foreground"
          >
            Continue
            <ChevronRight className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

function WelcomeStep({ onNext }: any) {
  return (
    <div className="text-center space-y-6">
      <div className="w-24 h-24 mx-auto mb-6">
        <PixelMascot size="xl" />
      </div>
      
      <div className="space-y-4">
        <p className="text-lg">
          SUMMON is your AI-powered code building companion. We'll help you create amazing projects with just a description!
        </p>
        
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          <div className="p-4 rounded-lg bg-secondary/50 border border-border">
            <Sparkles className="w-8 h-8 text-accent mb-3 mx-auto" />
            <h3 className="font-semibold mb-2">AI Builder</h3>
            <p className="text-sm text-muted-foreground">Describe your idea, get working code</p>
          </div>
          
          <div className="p-4 rounded-lg bg-secondary/50 border border-border">
            <Users className="w-8 h-8 text-accent mb-3 mx-auto" />
            <h3 className="font-semibold mb-2">Expert Devs</h3>
            <p className="text-sm text-muted-foreground">Get help from real developers</p>
          </div>
          
          <div className="p-4 rounded-lg bg-secondary/50 border border-border">
            <Rocket className="w-8 h-8 text-accent mb-3 mx-auto" />
            <h3 className="font-semibold mb-2">Deploy Fast</h3>
            <p className="text-sm text-muted-foreground">One-click deployment to Vercel</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileStep({ formData, setFormData }: any) {
  const roleOptions = [
    { id: 'beginner', label: 'Beginner', desc: 'New to coding, just exploring' },
    { id: 'user', label: 'Builder', desc: 'I want to create projects with AI' },
    { id: 'developer', label: 'Developer', desc: 'I want to help others build and earn' },
    { id: 'both', label: 'Builder & Developer', desc: 'I build my own projects and help others too' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Label className="text-base font-medium mb-4 block">What describes you best?</Label>
        <div className="grid gap-3">
          {roleOptions.map(option => (
            <button
              key={option.id}
              onClick={() => setFormData({ ...formData, role: option.id })}
              className={`p-4 rounded-lg border text-left transition-all ${
                formData.role === option.id
                  ? 'border-accent bg-accent/10'
                  : 'border-border hover:border-accent/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{option.label}</h3>
                  <p className="text-sm text-muted-foreground">{option.desc}</p>
                </div>
                {formData.role === option.id && (
                  <Check className="w-5 h-5 text-accent" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="bio" className="text-base font-medium">
          Tell us a bit about yourself (optional)
        </Label>
        <Textarea
          id="bio"
          value={formData.bio}
          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          placeholder="What projects are you working on? What do you hope to build?"
          className="mt-2"
          rows={3}
        />
      </div>
    </div>
  );
}

function InterestsStep({ formData, setFormData }: any) {
  const interestOptions = [
    'Web Apps', 'Mobile Apps', 'E-commerce', 'Blogs', 'Portfolios',
    'Dashboards', 'Games', 'APIs', 'AI/ML', 'Startups'
  ];

  const toggleInterest = (interest: string) => {
    const current = formData.interests || [];
    if (current.includes(interest)) {
      setFormData({ 
        ...formData, 
        interests: current.filter((i: string) => i !== interest) 
      });
    } else {
      setFormData({ 
        ...formData, 
        interests: [...current, interest] 
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Label className="text-base font-medium mb-4 block">
          What type of projects interest you? (Select any that apply)
        </Label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {interestOptions.map(interest => (
            <button
              key={interest}
              onClick={() => toggleInterest(interest)}
              className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                (formData.interests || []).includes(interest)
                  ? 'border-accent bg-accent text-accent-foreground'
                  : 'border-border hover:border-accent/50'
              }`}
            >
              {interest}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-lg bg-secondary/50 border border-border">
        <p className="text-sm text-muted-foreground">
          <Zap className="w-4 h-4 inline mr-1" />
          We'll use this to suggest templates and features that match your interests.
        </p>
      </div>
    </div>
  );
}

function FirstBuildStep({ formData, setFormData, onNext }: any) {
  const buildOptions = [
    { id: "website", label: "Website", icon: Globe },
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "internal-tool", label: "Internal Tool", icon: Workflow },
    { id: "ai-agent", label: "AI Agent", icon: Bot },
    { id: "marketplace", label: "Marketplace", icon: ShoppingCart },
    { id: "mobile-app", label: "Mobile App", icon: Smartphone },
    { id: "client-project", label: "Client Project", icon: BriefcaseBusiness },
    { id: "game", label: "Game", icon: Gamepad2 },
  ];
  const selectedBuilds = formData.firstProject ? formData.firstProject.split(",").filter(Boolean) : [];
  const toggleBuild = (id: string) => {
    const next = selectedBuilds.includes(id)
      ? selectedBuilds.filter((item: string) => item !== id)
      : [...selectedBuilds, id];
    setFormData({ ...formData, firstProject: next.join(",") });
  };

  return (
    <div className="space-y-6">
      <div>
        <Label className="text-base font-medium mb-4 block">
          What would you like to build first? Select any that apply.
        </Label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {buildOptions.map(({ id, label, icon: Icon }) => {
            const active = selectedBuilds.includes(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => toggleBuild(id)}
                className={`h-24 rounded-lg border text-sm font-medium transition-all flex flex-col items-center justify-center gap-2 ${
                  active
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border hover:border-accent/50"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-medium mb-2">Try a Template</h3>
          <p className="text-sm text-muted-foreground mb-4">Start with a proven template</p>
          <Button variant="outline" className="w-full" onClick={() => {}}>
            Browse Templates
          </Button>
        </div>
        
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-medium mb-2">Build from Scratch</h3>
          <p className="text-sm text-muted-foreground mb-4">Describe your idea to AI</p>
          <Button className="w-full bg-accent text-accent-foreground" onClick={() => {}}>
            <Code className="w-4 h-4 mr-1" />
            Start Building
          </Button>
        </div>
      </div>

      <div className="text-center">
        <Button variant="ghost" onClick={onNext}>
          I'll explore on my own →
        </Button>
      </div>
    </div>
  );
}

function CompleteStep({ onComplete, isLoading }: any) {
  return (
    <div className="text-center space-y-6">
      <div className="w-24 h-24 mx-auto mb-6">
        <div className="w-full h-full rounded-full bg-accent/10 flex items-center justify-center">
          <Check className="w-12 h-12 text-accent" />
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-2">You're all set!</h2>
        <p className="text-muted-foreground">
          Welcome to SUMMON! You're ready to start building amazing projects.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button 
          onClick={onComplete}
          disabled={isLoading}
          className="bg-accent text-accent-foreground"
        >
          <Rocket className="w-4 h-4 mr-1" />
          {isLoading ? 'Setting up...' : 'Go to Dashboard'}
        </Button>
      </div>

      <div className="text-sm text-muted-foreground">
        🎉 You've earned <strong>50 free credits</strong> to get started!
      </div>
    </div>
  );
}
