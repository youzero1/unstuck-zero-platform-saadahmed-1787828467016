import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Code, 
  FileText, 
  Palette, 
  Database, 
  Smartphone, 
  CheckCircle,
  Clock,
  Zap
} from "lucide-react";
import PixelMascot from "./PixelMascot";
import { PixelLightning } from "./PixelIcons";

interface CommentaryMessage {
  id: string;
  type: 'status' | 'file' | 'decision' | 'progress' | 'complete';
  message: string;
  timestamp: Date;
  icon?: React.ReactNode;
  details?: string | undefined;
}

interface BuildCommentaryProps {
  isBuilding: boolean;
  buildProgress: number; // 0-100
  currentPhase: string;
  onComplete?: () => void;
}

// Simulate realistic build commentary like Base 44
const BUILD_PHASES = [
  {
    name: 'Foundation',
    messages: [
      'Setting up project structure with React + TypeScript + Vite...',
      'Configuring Tailwind CSS with custom design tokens...',
      'Creating base layout components and routing structure...'
    ]
  },
  {
    name: 'Core Data',
    messages: [
      'Designing data models and TypeScript interfaces...',
      'Setting up local storage persistence layer...',
      'Creating custom hooks for state management...'
    ]
  },
  {
    name: 'Primary Features',
    messages: [
      'Building the main collection grid with advanced filtering...',
      'Creating the add item modal with form validation...',
      'Implementing search functionality with real-time results...',
      'Adding collection analytics and statistics dashboard...'
    ]
  },
  {
    name: 'Secondary Features',
    messages: [
      'Building export functionality (CSV/JSON)...',
      'Creating public profile sharing system...',
      'Adding collection value tracking and rarity scoring...',
      'Implementing user preferences and settings...'
    ]
  },
  {
    name: 'Polish',
    messages: [
      'Adding smooth animations and micro-interactions...',
      'Optimizing mobile responsive design...',
      'Implementing error boundaries and loading states...',
      'Final accessibility and SEO optimizations...'
    ]
  }
];

export default function BuildCommentary({ 
  isBuilding, 
  buildProgress, 
  currentPhase,
  onComplete 
}: BuildCommentaryProps) {
  const [messages, setMessages] = useState<CommentaryMessage[]>([]);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const addMessage = (type: CommentaryMessage['type'], message: string, icon?: React.ReactNode, details?: string) => {
    const newMessage: CommentaryMessage = {
      id: `${Date.now()}-${Math.random()}`,
      type,
      message,
      timestamp: new Date(),
      icon,
      details
    };
    
    setMessages(prev => [...prev, newMessage]);
    
    // Auto-scroll to bottom
    setTimeout(() => {
      if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
      }
    }, 100);
  };

  // Simulate build progress with realistic commentary
  useEffect(() => {
    if (!isBuilding) return;

    const interval = setInterval(() => {
      const currentPhaseData = BUILD_PHASES[currentPhaseIndex];
      if (!currentPhaseData) return;

      const currentMessage = currentPhaseData.messages[messageIndex];
      if (currentMessage) {
        // Determine icon based on message content
        let icon: React.ReactNode = <Code className="w-4 h-4 text-accent" />;
        if (currentMessage.includes('design') || currentMessage.includes('CSS')) {
          icon = <Palette className="w-4 h-4 text-purple-500" />;
        } else if (currentMessage.includes('data') || currentMessage.includes('storage')) {
          icon = <Database className="w-4 h-4 text-blue-500" />;
        } else if (currentMessage.includes('mobile') || currentMessage.includes('responsive')) {
          icon = <Smartphone className="w-4 h-4 text-green-500" />;
        } else if (currentMessage.includes('file') || currentMessage.includes('component')) {
          icon = <FileText className="w-4 h-4 text-amber-500" />;
        }

        addMessage('status', currentMessage, icon);
        
        // Move to next message
        if (messageIndex < currentPhaseData.messages.length - 1) {
          setMessageIndex(messageIndex + 1);
        } else {
          // Move to next phase
          if (currentPhaseIndex < BUILD_PHASES.length - 1) {
            setCurrentPhaseIndex(currentPhaseIndex + 1);
            setMessageIndex(0);
            
            // Add phase completion message
            setTimeout(() => {
              addMessage('progress', `✓ ${currentPhaseData.name} complete`, 
                <CheckCircle className="w-4 h-4 text-emerald-500" />);
            }, 500);
          } else {
            // Build complete
            setTimeout(() => {
              addMessage('complete', 'Build complete! Your app is ready to use.', 
                <PixelLightning size={16} />);
              onComplete?.();
            }, 1000);
            clearInterval(interval);
          }
        }
      }
    }, 1500 + Math.random() * 1000); // Vary timing to feel more natural

    return () => clearInterval(interval);
  }, [isBuilding, currentPhaseIndex, messageIndex]);

  // Add initial message when building starts
  useEffect(() => {
    if (isBuilding && messages.length === 0) {
      addMessage('status', 'Starting build process...', 
        <Zap className="w-4 h-4 text-accent" />);
    }
  }, [isBuilding]);

  if (!isBuilding && messages.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <PixelMascot size="sm" mood={isBuilding ? "building" : "happy"} />
        <div>
          <h4 className="font-pixel text-sm font-bold text-foreground">
            {isBuilding ? 'Building your app...' : 'Build Complete'}
          </h4>
          <p className="text-xs text-muted-foreground">
            {isBuilding ? `Phase: ${currentPhase}` : 'Ready to use'}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      {isBuilding && (
        <div className="w-full bg-secondary rounded-full h-2">
          <motion.div
            className="h-full bg-accent rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: `${buildProgress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      )}

      {/* Messages */}
      <div className="editorial-card p-4 max-h-80">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="space-y-3">
            <AnimatePresence>
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className={`flex items-start gap-3 p-2 rounded-lg ${
                    message.type === 'complete' ? 'bg-emerald-500/10' :
                    message.type === 'progress' ? 'bg-blue-500/10' :
                    'hover:bg-muted/50'
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {message.icon || <Code className="w-4 h-4 text-muted-foreground" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${
                      message.type === 'complete' ? 'text-emerald-700 dark:text-emerald-400 font-medium' :
                      message.type === 'progress' ? 'text-blue-700 dark:text-blue-400 font-medium' :
                      'text-foreground'
                    }`}>
                      {message.message}
                    </p>
                    {message.details && (
                      <p className="text-xs text-muted-foreground mt-1">{message.details}</p>
                    )}
                  </div>
                  <div className="shrink-0">
                    <p className="text-[10px] text-muted-foreground">
                      {message.timestamp.toLocaleTimeString('en-US', { 
                        hour12: false, 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator when building */}
            {isBuilding && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3 p-2"
              >
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-1.5 bg-accent rounded-xs"
                      animate={{ 
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 1, 0.5]
                      }}
                      transition={{ 
                        duration: 1,
                        repeat: Infinity,
                        delay: i * 0.2
                      }}
                    />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground italic">
                  Building components...
                </p>
              </motion.div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

// Hook for managing build progress simulation
export function useBuildProgress(isBuilding: boolean) {
  const [progress, setProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState('Foundation');

  useEffect(() => {
    if (!isBuilding) {
      setProgress(0);
      setCurrentPhase('Foundation');
      return;
    }

    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = Math.min(prev + Math.random() * 3 + 1, 100);
        
        // Update phase based on progress
        if (newProgress < 20) {
          setCurrentPhase('Foundation');
        } else if (newProgress < 40) {
          setCurrentPhase('Core Data');
        } else if (newProgress < 60) {
          setCurrentPhase('Primary Features');
        } else if (newProgress < 80) {
          setCurrentPhase('Secondary Features');  
        } else {
          setCurrentPhase('Polish');
        }
        
        return newProgress;
      });
    }, 800);

    return () => clearInterval(interval);
  }, [isBuilding]);

  return { progress, currentPhase };
}