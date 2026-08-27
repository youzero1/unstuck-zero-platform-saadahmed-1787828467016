import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  FileText, 
  Users, 
  Target, 
  CheckCircle, 
  AlertTriangle, 
  Smartphone, 
  Database,
  Palette,
  ArrowRight,
  Edit3
} from "lucide-react";
import PixelMascot from "./PixelMascot";
import { PixelLightning } from "./PixelIcons";

interface RequirementsAnswer {
  questionId: string;
  answer: string;
}

interface ProjectPlanningProps {
  initialPrompt: string;
  requirements: RequirementsAnswer[];
  projectBrief: string;
  onStartBuilding: () => void;
  onBack: () => void;
}

interface ProjectPlan {
  intent: string;
  audienceAndRoles: string;
  coreFlows: string[];
  technicalRequirements: string[];
  designPreferences: string[];
  whatNotToDo: string[];
  estimatedComplexity: 'Simple' | 'Moderate' | 'Complex';
  buildTime: string;
}

function generateDetailedPlan(prompt: string, requirements: RequirementsAnswer[]): ProjectPlan {
  // Analyze requirements to generate comprehensive plan
  const answerMap = new Map(requirements.map(r => [r.questionId, r.answer]));
  
  // Determine project type for better planning
  const isCollectionApp = /vinyl|collection|catalog|inventory|tracker|library/i.test(prompt);
  const isSocialApp = /social|community|network|chat|message|post|feed/i.test(prompt);
  const isEcommerceApp = /shop|store|ecommerce|marketplace|cart|payment|product/i.test(prompt);
  
  let intent = '';
  let audienceAndRoles = '';
  let coreFlows: string[] = [];
  let technicalRequirements: string[] = [];
  let designPreferences: string[] = [];
  let whatNotToDo: string[] = [];
  let estimatedComplexity: 'Simple' | 'Moderate' | 'Complex' = 'Moderate';
  
  if (isCollectionApp) {
    intent = 'A professional collection management system for serious collectors and enthusiasts. This should feel like a tool that power users would rely on daily, not a casual hobby app.';
    audienceAndRoles = 'Primary users are collectors who maintain valuable collections and want to track, analyze, and share their items professionally. No admin roles needed - this is a personal archive tool with optional public sharing.';
    
    coreFlows = [
      'User searches/browses items and adds them to their personal collection',
      'User catalogs items with detailed information (condition, value, notes)',  
      'User views their collection in organized layouts with filtering and sorting',
      'User analyzes their collection (total value, rarity breakdown, statistics)',
      'User shares their collection publicly via profile URLs or exports data'
    ];
    
    technicalRequirements = [
      'Advanced search and filtering capabilities',
      'Collection analytics and value tracking', 
      'Data export functionality (CSV/JSON)',
      'Public profile URLs for sharing collections',
      'Mobile-first responsive design',
      'localStorage persistence for offline functionality'
    ];
    
    designPreferences = [
      'Clean, professional interface that showcases the collection',
      'Grid/list view toggles with high-quality image display',
      'Rich typography that feels editorial, not generic',
      'Sophisticated color scheme appropriate for valuable collections',
      'Micro-interactions that feel premium and responsive'
    ];
    
    whatNotToDo = [
      "Don't make it feel like a basic inventory app with generic CRUD forms",
      "Don't use boring database-style layouts - make collections visually appealing", 
      "Don't overcomplicate the interface - focus on core collection workflows",
      "Don't ignore mobile users - many collectors browse on phones"
    ];
    
    estimatedComplexity = 'Complex';
  } else if (isSocialApp) {
    intent = 'A social platform that facilitates meaningful connections and content sharing within a specific community or interest area.';
    audienceAndRoles = 'Users who want to connect with like-minded people and share content. May include content creators, community moderators, and general participants.';
    
    coreFlows = [
      'User creates account and completes profile setup',
      'User discovers and follows/connects with other users',
      'User creates and shares content (posts, media, comments)',
      'User engages with others\' content through reactions and discussions',
      'User manages their network and privacy settings'
    ];
    
    technicalRequirements = [
      'User authentication and profile management',
      'Content creation and media upload capabilities',
      'Social interactions (likes, comments, follows)',
      'Feed algorithm and content discovery',
      'Real-time notifications and messaging',
      'Content moderation and reporting tools'
    ];
    
    estimatedComplexity = 'Complex';
  } else {
    // Generic app planning
    intent = 'A focused application that solves a specific problem for its target users through intuitive design and reliable functionality.';
    audienceAndRoles = 'Users who need an efficient solution to accomplish specific tasks or goals related to the application\'s core purpose.';
    
    coreFlows = [
      'User understands the app\'s value proposition immediately upon opening',
      'User completes primary tasks with minimal friction',
      'User can access their data and history reliably',
      'User can share or export their work when needed'
    ];
    
    technicalRequirements = [
      'Responsive design that works on all devices',
      'Data persistence and reliability', 
      'Clean, maintainable code structure',
      'Performance optimization for fast loading'
    ];
    
    estimatedComplexity = 'Moderate';
  }

  // Always include these base requirements
  technicalRequirements.push(
    'Professional error handling and loading states',
    'Accessibility considerations (keyboard navigation, screen readers)',
    'SEO-friendly structure and meta tags'
  );
  
  designPreferences.push(
    'Modern, clean aesthetic that doesn\'t feel generic',
    'Consistent spacing and typography throughout',
    'Thoughtful use of color and visual hierarchy',
    'Smooth animations and micro-interactions where appropriate'
  );

  whatNotToDo.push(
    'Don\'t build just a shell or prototype - create fully functional features',
    'Don\'t use placeholder text or fake data - populate with realistic content',
    'Don\'t ignore error states - handle edge cases gracefully'
  );

  const buildTime = estimatedComplexity === 'Complex' ? '6-8 minutes' : 
                   estimatedComplexity === 'Moderate' ? '4-6 minutes' : '2-4 minutes';

  return {
    intent,
    audienceAndRoles,
    coreFlows,
    technicalRequirements,
    designPreferences,
    whatNotToDo,
    estimatedComplexity,
    buildTime
  };
}

export default function ProjectPlanning({ 
  initialPrompt, 
  requirements, 
  projectBrief, 
  onStartBuilding, 
  onBack 
}: ProjectPlanningProps) {
  const [plan, setPlan] = useState<ProjectPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);

  useEffect(() => {
    // Simulate plan generation (in real implementation, this could be an AI call)
    const timer = setTimeout(() => {
      const generatedPlan = generateDetailedPlan(initialPrompt, requirements);
      setPlan(generatedPlan);
      setIsGenerating(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [initialPrompt, requirements]);

  if (isGenerating || !plan) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <PixelMascot size="sm" mood="building" />
          <div>
            <h3 className="font-pixel text-lg font-bold text-foreground">Analyzing requirements...</h3>
            <p className="text-xs text-muted-foreground">
              Creating a comprehensive project plan based on your answers
            </p>
          </div>
        </div>

        <div className="editorial-card p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <PixelLightning size={32} />
            </motion.div>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Mapping user flows and technical requirements...</p>
            <div className="w-full bg-secondary rounded-full h-1.5">
              <motion.div
                className="h-full bg-accent rounded-full"
                initial={{ width: "0%" }}
                animate={{ width: "85%" }}
                transition={{ duration: 2, ease: "easeInOut" }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <PixelMascot size="sm" mood="happy" />
        <div>
          <h3 className="font-pixel text-lg font-bold text-foreground">Project Plan Ready</h3>
          <p className="text-xs text-muted-foreground">
            Comprehensive specification • Estimated build time: {plan.buildTime}
          </p>
        </div>
      </div>

      {/* Plan Overview */}
      <div className="editorial-card p-6 space-y-6">
        {/* Intent & Goal */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-accent" />
            <h4 className="font-pixel text-sm font-bold text-foreground">Intent & Goal</h4>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{plan.intent}</p>
        </div>

        {/* Audience & Roles */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-accent" />
            <h4 className="font-pixel text-sm font-bold text-foreground">Audience & Roles</h4>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{plan.audienceAndRoles}</p>
        </div>

        {/* Core Flows */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-accent" />
            <h4 className="font-pixel text-sm font-bold text-foreground">Core User Flows</h4>
          </div>
          <div className="space-y-2">
            {plan.coreFlows.map((flow, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                <p className="text-sm text-muted-foreground">{flow}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Requirements */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-accent" />
            <h4 className="font-pixel text-sm font-bold text-foreground">Technical Requirements</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {plan.technicalRequirements.map((req, i) => (
              <div key={i} className="flex items-start gap-2">
                <CheckCircle className="w-3 h-3 text-emerald-500 mt-1 shrink-0" />
                <p className="text-xs text-muted-foreground">{req}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Design Preferences */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-accent" />
            <h4 className="font-pixel text-sm font-bold text-foreground">Design Approach</h4>
          </div>
          <div className="space-y-1">
            {plan.designPreferences.map((pref, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="w-1 h-1 rounded-full bg-blue-500 mt-2 shrink-0" />
                <p className="text-xs text-muted-foreground">{pref}</p>
              </div>
            ))}
          </div>
        </div>

        {/* What NOT to Do */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h4 className="font-pixel text-sm font-bold text-foreground">What NOT to Build</h4>
          </div>
          <div className="space-y-1">
            {plan.whatNotToDo.map((dont, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-red-500 text-xs font-bold mt-1 shrink-0">✗</span>
                <p className="text-xs text-muted-foreground">{dont}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Complexity Badge */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              plan.estimatedComplexity === 'Complex' ? 'bg-red-500/10 text-red-500' :
              plan.estimatedComplexity === 'Moderate' ? 'bg-amber-500/10 text-amber-500' :
              'bg-green-500/10 text-green-500'
            }`}>
              {plan.estimatedComplexity} Project
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Smartphone className="w-3 h-3" />
              Mobile-first responsive
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Build time: {plan.buildTime}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={onBack}
          className="text-muted-foreground gap-2"
        >
          <Edit3 className="w-4 h-4" />
          Revise Requirements
        </Button>

        <Button
          onClick={onStartBuilding}
          className="rounded-full bg-accent text-accent-foreground hover:opacity-90 gap-2"
        >
          <PixelLightning size={14} white />
          Start Building
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}