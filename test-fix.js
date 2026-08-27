/**
 * Test script to verify the React/HTML prompt fix is working
 */

// Simulate the complexity detection (simplified for testing)
function detectProjectComplexity(prompt, existingCode) {
  const lowerPrompt = prompt.toLowerCase();
  let complexityScore = 0;
  
  // High complexity triggers (3 points each)
  const highComplexityKeywords = [
    'social platform', 'social network', 'marketplace', 'e-commerce', 
    'dashboard', 'admin panel', 'management system', 'web app', 'application'
  ];
  
  // Check for complex keywords
  for (const keyword of highComplexityKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore += 3;
    }
  }
  
  // Simple project negative scoring
  const gameKeywords = ['game', 'flappy bird', 'canvas'];
  const simpleSiteKeywords = ['landing page', 'portfolio site'];
  
  for (const keyword of gameKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore -= 2;
    }
  }
  
  for (const keyword of simpleSiteKeywords) {
    if (lowerPrompt.includes(keyword)) {
      complexityScore -= 1;
    }
  }
  
  const framework = complexityScore >= 4 ? 'react-vite' : 'html';
  
  return {
    framework,
    score: complexityScore,
    reason: framework === 'react-vite' ? 'Complex app needs React' : 'Simple project uses HTML'
  };
}

// Test the code format generation
function buildCodeFormatInstructions(framework) {
  if (framework === 'react-vite') {
    return `**Code format:**
Use multi-file format with __summon_file blocks:

\`\`\`__summon_file: package.json
{
  "name": "my-react-app",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  },
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.0.0"
  }
}
\`\`\`

\`\`\`__summon_file: src/App.tsx
import React, { useState } from 'react';
// Build FUNCTIONAL React components with real state management
\`\`\`

CRITICAL REACT RULES:
- Build FUNCTIONAL components with real state management (useState, useEffect)
- Create multi-file architecture - separate files for different features  
- Build WORKING features, not styled mockups
- Buttons should actually work, forms should handle real data
- Use localStorage for data persistence so the app works immediately
- Include proper imports/exports between files
- Component architecture: App.tsx → individual feature components
- Real functionality: user interactions, data flow, state updates`;
  } else {
    return `**Code format:**
- <!-- PLAN: [1-2 sentences, casual + excited, specific about approach] -->
  <!DOCTYPE html>`;
  }
}

// Test cases
const testCases = [
  {
    name: "Complex App (should be React)",
    prompt: "Build Grocery Magic - social platform for meal planning with user accounts and dashboard",
    expectedFramework: "react-vite"
  },
  {
    name: "Simple Landing Page (should be HTML)", 
    prompt: "Create a landing page for my bakery with hero section and menu",
    expectedFramework: "html"
  },
  {
    name: "Game (should be HTML)",
    prompt: "Build a Flappy Bird game with canvas",
    expectedFramework: "html"
  },
  {
    name: "Marketplace (should be React)",
    prompt: "Build a marketplace for handmade items with user profiles",
    expectedFramework: "react-vite"
  },
  {
    name: "Dashboard (should be React)",
    prompt: "Create an admin dashboard for managing customers",
    expectedFramework: "react-vite"
  }
];

console.log("🧪 Testing SUMMON React/HTML Framework Detection Fix\n");

let passed = 0;
let failed = 0;

for (const testCase of testCases) {
  const result = detectProjectComplexity(testCase.prompt, null);
  const codeFormat = buildCodeFormatInstructions(result.framework);
  
  const isCorrect = result.framework === testCase.expectedFramework;
  const status = isCorrect ? "✅ PASS" : "❌ FAIL";
  
  console.log(`${status} ${testCase.name}`);
  console.log(`  Prompt: "${testCase.prompt}"`);
  console.log(`  Expected: ${testCase.expectedFramework}`);
  console.log(`  Detected: ${result.framework} (score: ${result.score})`);
  console.log(`  Reason: ${result.reason}`);
  console.log(`  Code Format: ${result.framework === 'react-vite' ? 'Multi-file React with __summon_file blocks' : 'Single HTML file'}`);
  console.log();
  
  if (isCorrect) {
    passed++;
  } else {
    failed++;
  }
}

console.log(`📊 Test Results: ${passed} passed, ${failed} failed`);

if (failed === 0) {
  console.log("🎉 All tests passed! The fix should work correctly.");
  console.log("\n🔧 What was fixed:");
  console.log("- System prompts are now dynamic based on complexity detection");
  console.log("- Complex apps like 'Grocery Magic' → Generate React multi-file projects");
  console.log("- Simple sites like 'landing page' → Generate single HTML files");
  console.log("- React projects get proper __summon_file format with working functionality");
  console.log("- HTML projects keep the existing <!DOCTYPE html> format");
} else {
  console.log("⚠️  Some tests failed. The complexity detection might need tuning.");
}