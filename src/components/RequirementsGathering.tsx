import { useState, useEffect } from "react";
import { generateQuestions } from "@/lib/generateQuestions.functions";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, MessageSquare, CheckCircle, Loader2 } from "lucide-react";
import PixelMascot from "./PixelMascot";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";

interface RequirementQuestion {
  id: string;
  question: string;
  type: 'choice' | 'text';
  choices?: string[];
  required: boolean;
  context?: string; // Additional explanation
}

interface RequirementsAnswer {
  questionId: string;
  answer: string;
}

interface RequirementsGatheringProps {
  projectType: string;
  initialPrompt: string;
  onComplete: (requirements: RequirementsAnswer[], projectBrief: string) => void;
  onBack?: () => void;
}

// Smart question generator based on project type
function generateQuestionsForProject(projectType: string, prompt: string): RequirementQuestion[] {
  const lowerPrompt = prompt.toLowerCase();
  
  // Detect project category
  const isCollectionApp = /vinyl|collection|catalog|inventory|tracker|library/i.test(prompt);
  const isSocialApp = /social|community|network|chat|message|post|feed/i.test(prompt);
  const isEcommerceApp = /shop|store|ecommerce|marketplace|cart|payment|product/i.test(prompt);
  const isAnalyticsApp = /dashboard|analytics|metrics|data|chart|graph|stats/i.test(prompt);
  
  let questions: RequirementQuestion[] = [];

  if (isCollectionApp) {
    questions = [
      {
        id: 'add_flow',
        question: 'When users add new items to their collection, how should that work?',
        type: 'choice',
        choices: [
          'Quick add with basic info only',
          'Search database first, then add if missing',
          'Full cataloging (condition, price, notes, photos)',
          'Scan barcode or photo recognition'
        ],
        required: true,
        context: 'This determines the complexity of the add item flow'
      },
      {
        id: 'primary_view',
        question: 'What should users see when they first open the app?',
        type: 'choice',
        choices: [
          'Grid view of their full collection',
          'Dashboard with stats + recent additions',
          'Featured/highest value items first',
          'Search interface to find specific items'
        ],
        required: true
      },
      {
        id: 'sharing',
        question: 'How should collection sharing work?',
        type: 'choice',
        choices: [
          'Public profile URLs anyone can view',
          'Private share links (user controls access)',
          'Export files only (no live sharing)',
          'Full social features (comments, follows)'
        ],
        required: true
      },
      {
        id: 'special_features',
        question: 'What makes this collection special? Any unique requirements?',
        type: 'text',
        required: false,
        context: 'Think about what separates this from a basic list app'
      }
    ];
  } else if (isSocialApp) {
    questions = [
      {
        id: 'content_type',
        question: 'What type of content will users primarily share?',
        type: 'choice',
        choices: [
          'Text posts with comments/likes',
          'Photos with captions',
          'Real-time chat messages',
          'Mixed media (text, images, links)'
        ],
        required: true
      },
      {
        id: 'user_discovery',
        question: 'How should users find and connect with each other?',
        type: 'choice',
        choices: [
          'Follow system (like Twitter)',
          'Friend requests (like Facebook)',
          'Join communities/groups',
          'Location or interest-based matching'
        ],
        required: true
      },
      {
        id: 'moderation',
        question: 'What level of content moderation is needed?',
        type: 'choice',
        choices: [
          'Basic (report/block users)',
          'Advanced (auto-filter inappropriate content)',
          'Community-driven (user voting)',
          'None (trusted user base)'
        ],
        required: true
      }
    ];
  } else if (isEcommerceApp) {
    questions = [
      {
        id: 'product_type',
        question: 'What type of products will be sold?',
        type: 'choice',
        choices: [
          'Physical products (shipping required)',
          'Digital products (downloads)',
          'Services (booking/scheduling)',
          'Mixed (physical + digital)'
        ],
        required: true
      },
      {
        id: 'payment_flow',
        question: 'How should the checkout process work?',
        type: 'choice',
        choices: [
          'Simple cart → checkout (like most stores)',
          'One-click buy now buttons',
          'Quote requests (B2B style)',
          'Marketplace (multiple sellers)'
        ],
        required: true
      },
      {
        id: 'inventory',
        question: 'How complex is inventory management?',
        type: 'choice',
        choices: [
          'Simple (in stock / out of stock)',
          'Quantity tracking with low stock alerts',
          'Variants (sizes, colors, options)',
          'Complex (SKUs, suppliers, locations)'
        ],
        required: true
      }
    ];
  } else if (isAnalyticsApp) {
    questions = [
      {
        id: 'data_source',
        question: 'Where does the data come from?',
        type: 'choice',
        choices: [
          'User manual input',
          'API integrations (external services)',
          'File uploads (CSV, Excel)',
          'Real-time tracking (web analytics)'
        ],
        required: true
      },
      {
        id: 'primary_metrics',
        question: 'What are the most important metrics to display?',
        type: 'text',
        required: true,
        context: 'e.g., "Sales revenue, conversion rate, user growth"'
      },
      {
        id: 'visualization',
        question: 'What types of charts and visualizations are needed?',
        type: 'choice',
        choices: [
          'Basic (line charts, bar charts, numbers)',
          'Advanced (heatmaps, funnels, cohorts)',
          'Real-time (live updating dashboards)',
          'Interactive (drill-down, filtering)'
        ],
        required: true
      }
    ];
  } else {
    // Generic questions for other app types
    questions = [
      {
        id: 'primary_purpose',
        question: 'What is the main problem this app solves for users?',
        type: 'text',
        required: true,
        context: 'Be specific about the core value proposition'
      },
      {
        id: 'user_flow',
        question: 'Describe the main user journey from start to finish',
        type: 'text',
        required: true,
        context: 'e.g., "User opens app → searches for X → adds to Y → shares with Z"'
      },
      {
        id: 'complexity',
        question: 'What level of functionality do you need?',
        type: 'choice',
        choices: [
          'MVP (core features only)',
          'Feature-rich (multiple workflows)',
          'Enterprise-grade (admin, analytics, APIs)',
          'Consumer-focused (simple and polished)'
        ],
        required: true
      }
    ];
  }

  return questions;
}

export default function RequirementsGathering({ 
  projectType, 
  initialPrompt, 
  onComplete, 
  onBack 
}: RequirementsGatheringProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<RequirementsAnswer[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [questions, setQuestions] = useState<RequirementQuestion[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);

  // Load AI-generated questions on mount
  useEffect(() => {
    async function loadQuestions() {
      setIsLoadingQuestions(true);
      try {
        const data = await generateQuestions({
          data: { prompt: initialPrompt }
        });

        setQuestions(data.questions || []);
      } catch (error) {
        console.error('Failed to load questions:', error);
        toast.error('Failed to generate questions. Using fallback.');
        // Fallback questions
        setQuestions([
          {
            id: 'main_purpose',
            question: 'What specific problem does this app solve that existing solutions don\'t?',
            type: 'text',
            choices: [],
            required: true,
            context: 'Understanding the unique value proposition shapes everything we build'
          },
          {
            id: 'target_users',
            question: 'Who will use this app and in what context?',
            type: 'text',
            choices: [],
            required: true,
            context: 'User context determines features, complexity, and design approach'
          },
          {
            id: 'core_features',
            question: 'What are the 3 most critical features this app absolutely must have?',
            type: 'text',
            choices: [],
            required: true,
            context: 'Focusing on core functionality prevents scope creep and ensures quality'
          }
        ]);
      } finally {
        setIsLoadingQuestions(false);
      }
    }

    if (initialPrompt) {
      loadQuestions();
    }
  }, [initialPrompt]);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const canProceed = currentAnswer.trim() !== '' || !currentQuestion?.required;

  const handleAnswerSubmit = () => {
    if (!canProceed) return;

    const newAnswer: RequirementsAnswer = {
      questionId: currentQuestion!.id,
      answer: currentAnswer
    };

    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);

    if (isLastQuestion) {
      // Generate project brief and complete
      const projectBrief = generateProjectBrief(initialPrompt, updatedAnswers, questions);
      onComplete(updatedAnswers, projectBrief);
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setCurrentAnswer('');
    }
  };

  const handleChoiceSelect = (choice: string) => {
    setCurrentAnswer(choice);
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      // Restore previous answer
      const prevAnswer = answers[currentQuestionIndex - 1];
      setCurrentAnswer(prevAnswer?.answer || '');
      // Remove the last answer since we're going back
      setAnswers(answers.slice(0, -1));
    } else if (onBack) {
      onBack();
    }
  };

  // Show loading state while generating questions
  if (isLoadingQuestions) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <PixelMascot size="sm" mood="thinking" />
          <div>
            <h3 className="font-pixel text-lg font-bold text-foreground">Analyzing your project...</h3>
            <p className="text-xs text-muted-foreground">
              Generating smart questions based on: "{initialPrompt}"
            </p>
          </div>
        </div>
        
        <div className="editorial-card p-8 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent mx-auto mb-4" />
          <p className="text-muted-foreground">
            Summon is analyzing your idea and crafting the right questions to understand your vision...
          </p>
        </div>
      </div>
    );
  }

  // Show error state if no questions loaded
  if (!questions.length) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <PixelMascot size="sm" mood="confused" />
          <div>
            <h3 className="font-pixel text-lg font-bold text-foreground">Something went wrong</h3>
            <p className="text-xs text-muted-foreground">
              Failed to generate questions for your project
            </p>
          </div>
        </div>
        
        <div className="editorial-card p-8 text-center">
          <p className="text-muted-foreground mb-4">
            Unable to generate contextual questions. Please try again or switch to Free mode.
          </p>
          <Button onClick={onBack} variant="outline">
            ← Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <PixelMascot size="sm" mood="thinking" />
        <div>
          <h3 className="font-pixel text-lg font-bold text-foreground">Let's plan this together</h3>
          <p className="text-xs text-muted-foreground">
            Question {currentQuestionIndex + 1} of {questions.length} • This ensures we build exactly what you need
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-secondary rounded-full h-2">
        <motion.div
          className="h-full bg-accent rounded-full"
          initial={{ width: "0%" }}
          animate={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="space-y-4"
        >
          {/* Question */}
          <div className="editorial-card p-6 space-y-4">
            <div className="flex items-start gap-3">
              <MessageSquare className="w-5 h-5 text-accent mt-0.5 shrink-0" />
              <div className="space-y-2">
                <h4 className="font-medium text-foreground leading-relaxed">
                  {currentQuestion?.question}
                </h4>
                {currentQuestion?.context && (
                  <p className="text-xs text-muted-foreground">
                    {currentQuestion.context}
                  </p>
                )}
              </div>
            </div>

            {/* Answer input */}
            {currentQuestion?.type === 'choice' && currentQuestion.choices ? (
              <div className="grid gap-2">
                {currentQuestion.choices.map((choice, i) => (
                  <button
                    key={i}
                    onClick={() => handleChoiceSelect(choice)}
                    className={`text-left p-3 rounded-lg border transition-all ${
                      currentAnswer === choice
                        ? 'border-accent bg-accent/5 text-foreground'
                        : 'border-border hover:border-accent/50 hover:bg-accent/5'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        currentAnswer === choice ? 'bg-accent' : 'bg-muted-foreground/40'
                      }`} />
                      <span className="text-sm">{choice}</span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <Textarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Type your answer here..."
                className="min-h-[100px] resize-none"
                autoFocus
              />
            )}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={handlePrevious}
              className="text-muted-foreground"
            >
              ← {currentQuestionIndex > 0 ? 'Previous' : 'Back'}
            </Button>
            
            <Button
              onClick={handleAnswerSubmit}
              disabled={!canProceed}
              className="rounded-full bg-accent text-accent-foreground hover:opacity-90 gap-2"
            >
              {isLastQuestion ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Start Planning
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>

          {/* Answer preview */}
          {answers.length > 0 && (
            <div className="text-xs text-muted-foreground">
              <p className="mb-1">Previous answers:</p>
              <div className="space-y-1">
                {answers.slice(-2).map((answer, i) => (
                  <p key={i} className="truncate">
                    <span className="font-medium">Q{answers.indexOf(answer) + 1}:</span> {answer.answer}
                  </p>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function generateProjectBrief(
  initialPrompt: string, 
  answers: RequirementsAnswer[], 
  questions: RequirementQuestion[]
): string {
  // Convert answers into a structured project brief
  const answerMap = new Map(answers.map(a => [a.questionId, a.answer]));
  
  let brief = `# PROJECT BRIEF\n\n`;
  brief += `## Original Request\n${initialPrompt}\n\n`;
  
  brief += `## Requirements Gathered\n`;
  questions.forEach(q => {
    const answer = answerMap.get(q.id);
    if (answer) {
      brief += `**${q.question}**\n${answer}\n\n`;
    }
  });

  brief += `## Intent & Goal\n`;
  brief += `Building a professional application that solves real user needs, not just a basic prototype. `;
  brief += `Focus on the core user flows and make it feel like a tool users would actually want to use daily.\n\n`;

  brief += `## Success Criteria\n`;
  brief += `- Complete, functional application with real interactivity\n`;
  brief += `- Professional UI that matches the intended user base\n`;
  brief += `- Proper data persistence and state management\n`;
  brief += `- Mobile-responsive design\n`;
  brief += `- Clean, maintainable code structure\n\n`;

  return brief;
}
