// Test script for the complexity detection system

// Simulate the detection function (simplified version for testing)
function detectProjectComplexity(prompt) {
  const lowerPrompt = prompt.toLowerCase();
  const triggers = [];
  let complexityScore = 0;
  
  const highComplexityKeywords = [
    'social platform', 'social network', 'marketplace', 'e-commerce', 'ecommerce',
    'dashboard', 'admin panel', 'management system', 'crm', 'erp',
    'saas', 'application', 'web app',
    'user accounts', 'authentication', 'login system', 'signup',
    'database', 'crud', 'data management', 'backend',
    'real-time', 'live updates', 'notifications', 'chat system', 'messaging',
    'booking system', 'reservation', 'scheduling'
  ];
  
  const mediumComplexityKeywords = [
    'platform', 'portal', 'workspace', 'hub',
    'user profiles', 'profiles', 'multiple pages', 'navigation',
    'forms', 'search functionality', 'filtering', 'api integration'
  ];
  
  const gameKeywords = [
    'game', 'flappy bird', 'snake', 'tetris', 'canvas', 'arcade'
  ];
  
  const simpleSiteKeywords = [
    'landing page', 'homepage', 'portfolio site', 'simple site'
  ];
  
  const complexDomains = [
    'grocery', 'food delivery', 'fitness', 'finance', 'travel', 'education'
  ];
  
  // Score calculation
  for (const keyword of highComplexityKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore += 3;
      triggers.push(keyword);
    }
  }
  
  for (const keyword of mediumComplexityKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore += 2;
      triggers.push(keyword);
    }
  }
  
  for (const domain of complexDomains) {
    if (lowerPrompt.includes(domain)) {
      complexityScore += 2;
      triggers.push(`${domain} domain`);
    }
  }
  
  // Negative scoring
  for (const keyword of gameKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore -= 2;
      triggers.push(`game: ${keyword}`);
    }
  }
  
  for (const keyword of simpleSiteKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore -= 1;
      triggers.push(`simple: ${keyword}`);
    }
  }
  
  const isGameProject = triggers.some(t => t.startsWith('game:'));
  const complexity = complexityScore >= 4 ? 'complex' : 'simple';
  const framework = (!isGameProject && complexity === 'complex') ? 'react-vite' : 'html';
  
  return {
    complexity,
    framework,
    score: complexityScore,
    triggers
  };
}

// Test cases
const testCases = [
  {
    name: "Grocery Magic - Complex Social Platform",
    prompt: "Build Grocery Magic, a social platform for meal planning and shopping lists with user accounts, recipe sharing, and social features"
  },
  {
    name: "Simple Landing Page",
    prompt: "Create a landing page for my bakery with contact info and menu"
  },
  {
    name: "E-commerce Marketplace", 
    prompt: "Build a marketplace where users can buy and sell handmade items with user authentication and payment processing"
  },
  {
    name: "Flappy Bird Game",
    prompt: "Create a Flappy Bird game with canvas and collision detection"
  },
  {
    name: "Dashboard Application",
    prompt: "Build a dashboard for managing customers and orders with real-time updates and database integration"
  },
  {
    name: "Portfolio Website",
    prompt: "Make a portfolio site to showcase my work and contact information"
  },
  {
    name: "Fitness Tracker App",
    prompt: "Create a fitness tracking application with user profiles, workout logging, and progress charts"
  },
  {
    name: "Simple Todo App",
    prompt: "Build a todo list app for personal task management"
  }
];

console.log("🟧 SUMMON Complexity Detection Test Results\n");
console.log("=" .repeat(80));

testCases.forEach((testCase, index) => {
  const result = detectProjectComplexity(testCase.prompt);
  const emoji = result.framework === 'react-vite' ? '⚛️' : '📄';
  const status = result.framework === 'react-vite' ? 'MULTI-FILE' : 'SINGLE HTML';
  
  console.log(`\n${index + 1}. ${testCase.name} ${emoji}`);
  console.log(`   Prompt: "${testCase.prompt}"`);
  console.log(`   Result: ${status} (${result.framework})`);
  console.log(`   Complexity: ${result.complexity} (score: ${result.score})`);
  console.log(`   Triggers: [${result.triggers.join(', ')}]`);
});

console.log("\n" + "=" .repeat(80));
console.log("✅ Test completed! React projects should be complex apps, HTML should be simple sites/games.");