/**
 * SUMMON Complexity Detection System
 * Automatically detects when to build React projects vs single HTML files
 */

export interface ComplexityResult {
  complexity: 'simple' | 'complex';
  framework: 'html' | 'react-vite';
  score: number;
  triggers: string[];
  confidence: number;
  reason?: string;
}

/**
 * Analyzes a user prompt and returns framework recommendation
 */
export function detectProjectComplexity(prompt: string, existingCode?: string): ComplexityResult {
  const lowerPrompt = prompt.toLowerCase();
  const triggers: string[] = [];
  let complexityScore = 0;

  // High complexity triggers (3 points each) - EXPANDED for more React defaults
  const highComplexityKeywords = [
    'social platform', 'social network', 'social media', 'marketplace', 'e-commerce', 'ecommerce',
    'dashboard', 'admin panel', 'management system', 'crm', 'erp', 'saas',
    'web app', 'application', 'platform', 'app for', 'build an app', 'create an app',
    'user accounts', 'authentication', 'login system', 'signup', 'sign up', 'auth',
    'database', 'crud', 'data management', 'backend integration',
    'real-time', 'live updates', 'notifications', 'chat system', 'messaging',
    'booking system', 'reservation', 'scheduling', 'calendar',
    'multi-user', 'collaboration', 'team workspace',
    'task management', 'project management', 'productivity', 'workflow',
    'social features', 'user generated content', 'comments', 'posts', 'feed',
    'collection app', 'collection manager', 'catalog', 'inventory app', 'tracker app'
  ];

  // Medium complexity triggers (2 points each) - EXPANDED for modern expectations
  const mediumComplexityKeywords = [
    'platform', 'portal', 'workspace', 'hub', 'system', 'tool', 'manager',
    'user profiles', 'profiles', 'multiple pages', 'navigation', 'routing',
    'forms', 'search functionality', 'filtering', 'api integration',
    'payment', 'billing', 'subscription', 'checkout',
    'analytics', 'reporting', 'tracking', 'monitoring',
    'interactive', 'dynamic', 'modern', 'responsive',
    'user interface', 'ui', 'user experience', 'ux',
    'components', 'state management', 'data visualization',
    'collection', 'library', 'catalog', 'database', 'tracker', 'organizer',
    'vinyl', 'music', 'movies', 'books', 'inventory', 'wishlist'
  ];

  // Complex business domains (2 points each)
  const complexDomains = [
    'grocery', 'food delivery', 'restaurant', 'recipe', 'meal planning',
    'fitness', 'workout', 'health', 'medical',
    'finance', 'banking', 'investment', 'trading',
    'travel', 'booking', 'hotel', 'flight',
    'education', 'learning', 'course', 'school',
    'real estate', 'property', 'rental',
    'job board', 'hiring', 'recruitment',
    'inventory', 'warehouse', 'supply chain'
  ];

  // Game and simple site detection (negative points)
  const gameKeywords = [
    'game', 'flappy bird', 'snake', 'tetris', 'pong', 'breakout', 'arcade',
    'canvas', 'sprite', 'physics', 'collision', 'pixel art', '8-bit', '8bit',
    'platformer', 'shooter', 'puzzle game', 'chess', 'tic tac toe', 'tic-tac-toe',
    'maze', 'racing', 'memory game', 'trivia', 'quiz game'
  ];

  const simpleSiteKeywords = [
    'landing page', 'homepage', 'portfolio site', 'simple site', 'brochure',
    'coming soon', 'under construction', 'contact page', 'about page'
  ];

  // Animation/visual projects (usually better as single HTML)
  const animationKeywords = [
    'animation', 'css animation', 'parallax', 'scroll animation', 'visual effects',
    'interactive art', 'canvas art', 'generative art'
  ];

  // Score calculation
  for (const keyword of highComplexityKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore += 3;
      triggers.push(`high: ${keyword}`);
    }
  }

  for (const keyword of mediumComplexityKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore += 2;
      triggers.push(`medium: ${keyword}`);
    }
  }

  for (const domain of complexDomains) {
    if (lowerPrompt.includes(domain)) {
      complexityScore += 2;
      triggers.push(`domain: ${domain}`);
    }
  }

  // Negative scoring for games and simple sites
  let isGameProject = false;
  for (const keyword of gameKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore -= 2;
      triggers.push(`game: ${keyword}`);
      isGameProject = true;
    }
  }

  // Check existing code for game patterns
  if (existingCode && /canvas|getContext\(['"]2d['"]\)|requestAnimationFrame|gameLoop|collision|physics|sprite/i.test(existingCode)) {
    complexityScore -= 3;
    triggers.push('existing: canvas game detected');
    isGameProject = true;
  }

  for (const keyword of simpleSiteKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore -= 1;
      triggers.push(`simple: ${keyword}`);
    }
  }

  for (const keyword of animationKeywords) {
    if (lowerPrompt.includes(keyword) && !lowerPrompt.includes('app') && !lowerPrompt.includes('platform')) {
      complexityScore -= 1;
      triggers.push(`animation: ${keyword}`);
    }
  }

  // Pattern-based detection
  const hasMultipleFeatures = (lowerPrompt.match(/\band\b/g) || []).length >= 3;
  if (hasMultipleFeatures) {
    complexityScore += 1;
    triggers.push('pattern: multiple features');
  }

  const hasUserFlow = /sign up|log in|profile|account|dashboard|settings/i.test(prompt);
  if (hasUserFlow) {
    complexityScore += 2;
    triggers.push('pattern: user flow');
  }

  const hasDataPersistence = /save|store|remember|history|favorites|bookmarks/i.test(prompt);
  if (hasDataPersistence && !isGameProject) {
    complexityScore += 1;
    triggers.push('pattern: data persistence');
  }

  const hasComplexUI = /tabs|modal|dropdown|accordion|carousel|sidebar|navigation/i.test(prompt);
  if (hasComplexUI) {
    complexityScore += 1;
    triggers.push('pattern: complex UI');
  }

  // Famous app names that should be React
  const famousApps = ['twitter', 'instagram', 'facebook', 'linkedin', 'airbnb', 'uber', 'spotify', 'netflix', 'discord', 'slack', 'notion', 'trello'];
  for (const app of famousApps) {
    if (lowerPrompt.includes(app)) {
      complexityScore += 3;
      triggers.push(`famous: ${app} clone`);
    }
  }

  // Boost score for business/professional contexts (modern apps expected)
  if (/business|company|startup|professional|commercial|client|customer/i.test(prompt)) {
    complexityScore += 1;
    triggers.push('context: professional/business');
  }

  // Calculate confidence based on trigger strength and clarity
  let confidence = Math.min(Math.max(complexityScore * 20, 20), 95);
  
  // Boost confidence for very clear indicators
  if (triggers.some(t => t.includes('social platform') || t.includes('dashboard') || t.includes('marketplace'))) {
    confidence = Math.min(confidence + 15, 95);
  }
  
  // Reduce confidence for ambiguous prompts
  if (prompt.length < 20 || prompt.split(' ').length < 5) {
    confidence = Math.max(confidence - 20, 20);
  }

  // Final decision logic - ULTRA AGGRESSIVE React defaults (Wa'il's direction: impressive multi-file apps)
  // EVEN LOWER threshold: 1+ points = React (almost everything should be React)
  const complexity = complexityScore >= 1 ? 'complex' : 'simple';
  
  // Default to React unless EXPLICITLY one of these narrow exceptions:
  const isExplicitlySimple = triggers.some(t => 
    t.includes('landing page') || 
    t.includes('portfolio site') || 
    t.includes('simple site') ||
    t.includes('coming soon') ||
    t.includes('contact page')
  );
  
  // Only use HTML for:
  // 1. Games (Canvas + vanilla JS is better)
  // 2. Explicitly simple sites (landing pages, portfolios) WITH negative score
  // 3. Pure animation projects (not apps)
  const shouldUseHTML = 
    isGameProject || 
    (isExplicitlySimple && complexityScore <= -1) ||
    (triggers.some(t => t.includes('animation') || t.includes('parallax')) && !lowerPrompt.includes('app'));
  
  const framework = shouldUseHTML ? 'html' : 'react-vite';

  let reason: string | undefined;
  if (isGameProject) {
    reason = 'Game detected - single HTML with Canvas API is optimal for games';
  } else if (framework === 'react-vite') {
    reason = `React multi-file app (score: ${complexityScore}) - modern users expect component-based architecture`;
  } else {
    reason = `Explicitly simple site (score: ${complexityScore}) with clear single-page intent`;
  }

  return {
    complexity,
    framework,
    score: complexityScore,
    triggers,
    confidence,
    reason
  };
}

/**
 * Quick frontend-friendly detection for immediate UI feedback
 */
export function quickComplexityHint(prompt: string): { shouldUseReact: boolean; confidence: 'low' | 'medium' | 'high' } {
  const result = detectProjectComplexity(prompt);
  
  let confidence: 'low' | 'medium' | 'high' = 'low';
  if (result.confidence >= 80) confidence = 'high';
  else if (result.confidence >= 60) confidence = 'medium';
  
  return {
    shouldUseReact: result.framework === 'react-vite',
    confidence
  };
}

/**
 * Test the complexity detection with common prompts
 */
export function testComplexityDetection() {
  const testCases = [
    "Build Grocery Magic, a social platform for meal planning", // Should be React
    "Create a landing page for my bakery", // Should be HTML (explicitly simple)
    "Build a marketplace for handmade items with user accounts", // Should be React
    "Make a Flappy Bird game", // Should be HTML (game)
    "Build a dashboard for managing customers", // Should be React
    "Create a portfolio website", // Should be HTML (explicitly simple)
    "Build a fitness tracking app with user profiles", // Should be React
    "Make a todo list", // Should be React (modern expectation)
    "Build a Twitter clone with posts and followers", // Should be React
    "Create a canvas animation with particles", // Should be HTML (animation)
    "Build an app for my business", // Should be React (business context)
    "Create a modern web tool", // Should be React (modern context)
  ];

  return testCases.map(prompt => ({
    prompt,
    result: detectProjectComplexity(prompt)
  }));
}