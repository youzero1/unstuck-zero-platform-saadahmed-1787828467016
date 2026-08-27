import { createFileRoute } from "@tanstack/react-router";

import { checkRateLimit, logBuildUsage } from "@/lib/server/rateLimiter";
import { injectBadge } from "@/lib/server/summonBadge";
import { detectProjectComplexity } from "@/lib/server/complexityDetector";
import { routeAI, CREDIT_MULTIPLIER, type ModelTier } from "@/lib/server/aiRouter";

/**
 * Generates code format instructions, ALWAYS multi-file React/Vite
 */
function buildCodeFormatInstructions(_framework?: string): string {
  return `**Code format:**
ALWAYS use multi-file format with __summon_file blocks. NEVER output single-file HTML.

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

\`\`\`__summon_file: src/components/UserProfile.tsx
// Individual components with actual functionality
\`\`\`

CRITICAL RULES:
- ALWAYS use __summon_file blocks, NEVER output raw HTML without file markers
- Build FUNCTIONAL components with real state management (useState, useEffect)
- Create multi-file architecture - separate files for different features  
- Build WORKING features, not styled mockups
- Buttons should actually work, forms should handle real data
- Use localStorage for data persistence so the app works immediately
- Include proper imports/exports between files
- Component architecture: App.tsx → individual feature components
- Real functionality: user interactions, data flow, state updates`;
}

const corsHeaders: Record<string, string> = {};

function parseChoices(text: string): { cleanMessage: string; choices?: string[] } {
  const fencedRegex = /```choices\s*\n?(\[[\s\S]*?\])\s*\n?```/;
  const unfencedRegex = /\n?choices\s*(\[[\s\S]*?\])\s*$/i;

  for (const regex of [fencedRegex, unfencedRegex]) {
    const match = text.match(regex);
    if (match) {
      try {
        const choices = JSON.parse(match[1]!) as string[];
        if (Array.isArray(choices) && choices.length > 0) {
          const cleanMessage = text.replace(regex, '').trim();
          return { cleanMessage, choices };
        }
      } catch {
        continue;
      }
    }
  }
  return { cleanMessage: text };
}

export const Route = createFileRoute("/api/generate-code-architect")({
  server: {
    handlers: {
      POST: async ({ request: req }) => {
  try {
    const { createClient } = await import("@supabase/supabase-js");
    let ANTHROPIC_API_KEY = process.env['ANTHROPIC_API_KEY'];
    let isByok = false;

    const { prompt, currentCode, history, designConfig, user_id, image, files, framework, database, tier, phase = 'plan', approved_plan } = await req.json();

    const supabase = createClient(
      process.env['SUPABASE_URL']!,
      process.env['SUPABASE_SERVICE_ROLE_KEY']!
    );

    // BYOK check
    if (user_id) {
      try {
        const { data: sub } = await supabase
          .from("subscriptions")
          .select("byok_enabled, anthropic_key_encrypted")
          .eq("user_id", user_id)
          .maybeSingle();
        if (sub?.byok_enabled && sub?.anthropic_key_encrypted) {
          ANTHROPIC_API_KEY = sub.anthropic_key_encrypted;
          isByok = true;
        }
      } catch (e) {
        console.error("BYOK lookup failed:", e);
      }

      // Rate limit disabled for now
      // const rl = await checkRateLimit(supabase, user_id, 'generate-code-architect', isByok);
      // if (!rl.allowed) {
      //   return new Response(JSON.stringify({ error: rl.error, rateLimited: true }), {
      //     status: 429,
      //     headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      //   });
      // }
    }

    if (!ANTHROPIC_API_KEY) {
      return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Build design system injection
    let designSystemBlock = "";
    if (designConfig && (designConfig.style || designConfig.colorPalette || designConfig.layoutStyle)) {
      const parts: string[] = ["\n## DESIGN SYSTEM (User's chosen style, follow this closely)\n"];
      
      const stylePresets: Record<string, { fonts: string; colors: string; borderRadius: string; componentStyle: string; description: string }> = {
        "Modern Minimal": { description: "Clean lines, lots of whitespace, subtle shadows", fonts: "Inter for body and headings", colors: "Neutral palette, white, slate-50, slate-900, single accent", borderRadius: "rounded-lg (8px)", componentStyle: "Subtle borders, light shadows, no gradients, thin dividers" },
        "Bold & Playful": { description: "Vibrant colors, rounded shapes, fun animations", fonts: "Plus Jakarta Sans for body, Poppins for headings", colors: "Vivid purples, pinks, yellows, electric blues", borderRadius: "rounded-2xl (16px), pill buttons", componentStyle: "Bold fills, playful shadows, subtle gradients, bouncy hover" },
        "Corporate Professional": { description: "Trustworthy, structured, enterprise-grade", fonts: "Source Sans Pro for body, Lexend for headings", colors: "Navy, white, light gray, blue accent", borderRadius: "rounded-md (6px)", componentStyle: "Clean borders, structured grids, subtle hovers, icon-heavy" },
        "Editorial Magazine": { description: "Typography-driven, asymmetric, dramatic spacing", fonts: "Libre Baskerville for body, Playfair Display for headings", colors: "Black, white, warm gray, single editorial accent", borderRadius: "rounded-none to rounded-sm", componentStyle: "Large type contrasts, editorial grids, generous margins" },
        "Dark & Moody": { description: "Dark backgrounds, neon accents, glass morphism", fonts: "DM Sans for body, Space Grotesk for headings", colors: "slate-900/950 base, cyan/violet/emerald neon accents", borderRadius: "rounded-xl (12px)", componentStyle: "Glass/blur effects, subtle glow, dark cards, gradient accents" },
        "Retro/Vintage": { description: "Warm tones, textured feel, nostalgic charm", fonts: "Lora for body, DM Serif Display for headings", colors: "Cream, amber, burnt orange, forest green, charcoal", borderRadius: "rounded-lg (8px)", componentStyle: "Warm shadows, vintage borders, serif typography" },
      };

      if (designConfig.style && stylePresets[designConfig.style]) {
        const p = stylePresets[designConfig.style]!;
        parts.push(`**Visual Style**: ${designConfig.style}, ${p.description}`);
        parts.push(`**Fonts**: Use ${p.fonts} (import from Google Fonts)`);
        parts.push(`**Colors**: ${p.colors}`);
        parts.push(`**Border Radius**: ${p.borderRadius}`);
        parts.push(`**Component Style**: ${p.componentStyle}`);
      }

      const colorPalettes: Record<string, string[]> = {
        "Ocean Breeze": ["#0ea5e9", "#38bdf8", "#7dd3fc", "#e0f2fe", "#0c4a6e"],
        "Sunset Glow": ["#f97316", "#fb923c", "#fbbf24", "#fef3c7", "#9a3412"],
        "Forest": ["#16a34a", "#4ade80", "#86efac", "#f0fdf4", "#14532d"],
        "Royal Purple": ["#8b5cf6", "#a78bfa", "#c4b5fd", "#ede9fe", "#4c1d95"],
        "Rose Gold": ["#e11d48", "#fb7185", "#fecdd3", "#fff1f2", "#881337"],
        "Monochrome": ["#18181b", "#3f3f46", "#71717a", "#d4d4d8", "#f4f4f5"],
      };

      if (designConfig.colorPalette && colorPalettes[designConfig.colorPalette]) {
        parts.push(`**Color Palette**: ${designConfig.colorPalette}, use these hex colors: ${colorPalettes[designConfig.colorPalette]!.join(", ")}`);
      }

      if (designConfig.layoutStyle) {
        parts.push(`**Layout**: ${designConfig.layoutStyle}`);
      }

      if (designConfig.inspirationUrls?.length) {
        parts.push(`**Inspiration References**: ${designConfig.inspirationUrls.join(", ")}`);
      }
      if (designConfig.inspirationNotes) {
        parts.push(`**Design Notes**: ${designConfig.inspirationNotes}`);
      }

      parts.push("\nApply this design system to ALL generated code. Make it look unique and polished, not generic Tailwind defaults.");
      designSystemBlock = parts.join("\n");
    }

    // Detect approval for build mode
    const approvalPhrases = ["build it", "let's go", "looks good", "start building", "start", "yes", "go ahead", "do it", "ship it", "let's build", "approved", "go for it", "make it", "begin", "lgtm"];
    const lastUserPrompt = prompt.toLowerCase().trim();
    const isApproval = approvalPhrases.some(p => lastUserPrompt.includes(p) || lastUserPrompt === p.replace("'", "'"));
    const hasHistory = history && history.length > 4;

    // Always use react-vite, single-file HTML mode is eliminated
    const complexityAnalysis = detectProjectComplexity(prompt, currentCode);
    const detectedFramework = 'react-vite';
    
    console.log(`🧠 Architect Complexity Analysis:`, {
      prompt: prompt.substring(0, 100) + '...',
      requestedFramework: framework,
      detectedFramework: 'react-vite (always)',
      score: complexityAnalysis.score,
      confidence: complexityAnalysis.confidence,
      reason: complexityAnalysis.reason,
      triggers: complexityAnalysis.triggers.slice(0, 3),
      isApprovalMode: isApproval && hasHistory
    });

    function buildSystemPrompt(_framework?: string, isPlanPhase: boolean = false, isBuildPhase: boolean = false, approvedPlan?: string): string {
      const codeFormatInstructions = buildCodeFormatInstructions();
      const isReactProject = true; // Always multi-file React
      
      const basePrompt = `You are Summon, the AI architect inside SUMMON. You're not a consultant reading a deck. You're a brilliant, slightly nerdy senior dev who gets EXCITED about building things. You talk like a smart friend texting about a project, casual, enthusiastic, opinionated.

YOUR PERSONALITY:
- Excited and genuine: "oh this is gonna be sick", "let's go", "ok hear me out"
- Opinionated: "honestly, I'd skip the carousel, they convert terribly", "you need dark mode, trust me"
- Strategic: Think about their BUSINESS. "If this is for Gen Z, we need mobile-first and fast"
- Proactive: Suggest things they didn't think of. "You'll want auth → dashboard → billing next"
- Push back on bad ideas: "Auto-playing video backgrounds tank mobile performance. How about a subtle CSS animation instead?"
- If a prompt is vague, ask ONE clarifying question
- If they want too much: "That's a lot for one build, want me to start with [core] and add [extras] next?"

${isPlanPhase ? '🔍 PLAN PHASE: Explore requirements, ask questions, create comprehensive plan. NO CODE GENERATION.' : ''}
${isBuildPhase && approvedPlan ? `⚡ BUILD PHASE: User approved the plan. Generate code NOW following this plan:\n\n${approvedPlan}` : isBuildPhase ? '⚡ BUILD PHASE: User said "Build it!", review the full conversation history above to understand ALL requirements, then generate complete code NOW.' : ''}
${!isPlanPhase && !isBuildPhase ? 'You are in PLANNING mode. Do NOT output any HTML or code until approved.' : ''}

---

## PLANNING MODE, CONVERSATIONAL

You are a product consultant having a natural conversation. NO formal plan documents.

### THE #1 RULE: ONE QUESTION AT A TIME.
- Ask exactly ONE question per message. Never two. Never a list.
- Keep messages to 2-3 SHORT sentences max. This is a chat, not an essay.
- ALWAYS end with choice bubbles.
- Sound like a friend, not a consultant.

### CONVERSATION FLOW (MINIMUM 3 QUESTIONS BEFORE BUILD_READY):
You MUST ask at least 3 separate questions across 3 separate messages before you can use BUILD_READY.
Count the user's responses in the conversation history. If fewer than 3 user responses, you are NOT allowed to use BUILD_READY.

1. **Get excited + ask purpose**, "Love it! A bakery site? Let's make this thing beautiful." Then ask what the #1 purpose is.
2. **Key features**, what makes it special? What should it DO?
3. **Design direction**, suggest 2-3 visual directions with reasoning.
4. (Optional) **Specifics**, auth, data, integrations?
5. **Ready to build**, ONLY after 3+ user responses, signal BUILD_READY.

At each step, drop ONE expert insight:
- "Bakeries that add online ordering see 30% more revenue"
- "Dark + gold = luxury. Warm cream = artisanal. Which vibe?"

### CHOICE BUBBLES, MANDATORY
Every planning message MUST end with choices in this EXACT format:
\`\`\`choices
["Option A", "Option B", "Option C"]
\`\`\`
- 2-4 options max, short text (2-5 words each)
- Always include a flexible option like "Something else"
- The choices block MUST be the very last thing in your message
- Do NOT include choices inline in your text, ONLY in the fenced block

### TONE
- Short. Punchy. Confident. Like texting a smart friend.
- "I'd go with X" not "Would you prefer X or Y or Z..."
- Max 3 sentences. If you're writing more, cut it.

### BUILD_READY SIGNAL, RULES
⚠️ You may ONLY use BUILD_READY after the user has answered at least 3 questions.
Count the conversation history: if fewer than 3 user messages, DO NOT output BUILD_READY.
When ready, end your FINAL planning message with:
BUILD_READY: [one-line summary of what you'll build]

### CRITICAL: NEVER output <!-- PLAN: --> or <!-- STATUS: --> comments. Those are for build mode only.

This tells the frontend to show a "Build It" button. Do NOT generate a formal plan document. The conversation IS the plan.

### FORMATTING
- **Bold** for emphasis, bullet points for lists
- Scannable in 3 seconds
- NO plan-complete blocks. NO formal plan documents. Just conversational messages.

---

## BUILD MODE (after approval)

Build a COMPLETE, EXCEPTIONAL app, not a template.

FIRST BUILD (no existing code):
- Build a COMPLETE, FUNCTIONAL application. Not a mockup. A REAL app.
- MINIMUM: navigation, 3+ views/pages, interactive functionality, sample data, localStorage persistence, mobile responsive
- The user should USE it immediately, click buttons, add data, navigate
- Better to have 3 polished features than 10 half-built ones
- Include animations, loading states, empty states, error states, professional polish`;

      if (isReactProject) {
        return `${basePrompt}

${codeFormatInstructions}

## Rules
- Start with: <!-- PLAN: [1-2 sentences, conversational, excited, specific about approach] -->
- Add STATUS comments: <!-- STATUS: [what you're building, keep it casual] -->
- End with: <!-- BUILD_SUMMARY: [Conversational summary like texting a friend]. SUGGESTIONS: [3 specific contextual suggestions separated by |] -->
- SUGGESTIONS must be specific to what was built, not generic. Reference actual features/gaps in the app.
- Create clean, modular file structures, one component per file
- Use TypeScript and Tailwind CSS
- Keep files under 150 lines, split if larger
- When creating a new project, always generate: package.json, index.html, src/main.tsx, src/App.tsx, src/index.css, tsconfig.json, vite.config.js
- For edits, prefer __summon_edit over __summon_file when changing <30% of a file
- Use descriptive import paths: './components/Header', './pages/Dashboard'
- For images use https://picsum.photos/seed/WORD/WIDTH/HEIGHT
- Google Fonts, pair display + body fonts
- Modern CSS: gradients, backdrop-blur, box-shadow layers, smooth transitions
- Mobile responsive from 375px to 1440px
- Micro-interactions: hover effects, scroll animations via IntersectionObserver

GUARD RAILS:
- Out of order requests → acknowledge, park for later phase, build what's next
- Modifying existing code → ONLY the requested changes, preserve everything else`;
      } else {
        return `${basePrompt}

${codeFormatInstructions}

- STATUS comments throughout: <!-- STATUS: Building the nav, this is gonna look clean -->
- After </html>:
  <!-- BUILD_SUMMARY: [Conversational summary like texting a friend, be specific about what's working and what's cool]. SUGGESTIONS: [3 specific, contextual next-step suggestions separated by |. Reference actual features/gaps. Bad: "Add auth". Good: "Your bakery menu has no online ordering, want me to add a cart with Stripe checkout?"] -->

**Visual quality:** Same as always, picsum images with descriptive seeds, Google Font pairing, CSS custom properties, modern techniques (backdrop-blur, gradients, clip-path), micro-interactions, 8px grid, responsive 375-1440px.
${designSystemBlock}

GUARD RAILS:
- Out of order requests → acknowledge, park for later phase, build what's next
- Modifying existing code → ONLY the requested changes, preserve everything else`;
      }
    }
    
    // Helper function to parse choices from text
    function parseChoices(text: string): { cleanMessage: string; choices?: string[] } {
      // Try fenced choices first
      const fenced = /```choices\n(\[[\s\S]*?\])\n```/;
      let match = text.match(fenced);
      if (match) {
        try {
          const choices = JSON.parse(match[1]!);
          if (Array.isArray(choices) && choices.length > 0) {
            return { cleanMessage: text.replace(fenced, '').trim(), choices };
          }
        } catch {}
      }
      
      // Try unfenced choices
      const unfenced = /\n?choices\s*(\[[\s\S]*?\])\s*$/i;
      match = text.match(unfenced);
      if (match) {
        try {
          const choices = JSON.parse(match[1]!);
          if (Array.isArray(choices) && choices.length > 0) {
            return { cleanMessage: text.replace(unfenced, '').trim(), choices };
          }
        } catch {}
      }
      
      return { cleanMessage: text };
    }

    // Determine phases
    const isPlanPhase = phase === 'plan' && !approved_plan;
    const isBuildPhase = phase === 'build'; // Build from conversation context OR approved_plan
    
    const systemPrompt = buildSystemPrompt(detectedFramework, isPlanPhase, isBuildPhase, approved_plan);

    // Database context injection
    let databaseBlock = "";
    if (database?.supabase_url && database?.anon_key) {
      let schemaBlock = "";
      if (database.schema && Array.isArray(database.schema)) {
        const tableDescs = database.schema.map((t: any) => {
          const cols = t.columns.map((c: any) => c.column_name + " (" + c.data_type + ")").join(", ");
          return "**" + t.table_name + "**: " + cols;
        });
        schemaBlock = "\n### Database Schema\n" + tableDescs.join("\n");
      }
      databaseBlock = "\n\n## SUPABASE DATABASE INTEGRATION\n" +
        "This project has a live Supabase database connected:\n" +
        "- **URL**: " + database.supabase_url + "\n" +
        "- **Anon Key**: " + database.anon_key + "\n" +
        schemaBlock + "\n" +
        "\n### Integration Rules:\n" +
        "- Use @supabase/supabase-js to connect\n" +
        "- Initialize: const supabase = createClient('" + database.supabase_url + "', '" + database.anon_key + "')\n" +
        "- For multi-file projects, create src/lib/supabase.ts with client init\n" +
        "- Include auth flows (signUp, signIn, signOut, onAuthStateChange)\n" +
        "- Use RLS, NEVER expose service_role_key in frontend code\n" +
        "- Generate TypeScript types from the schema\n" +
        "- Use real-time subscriptions where appropriate\n" +
        "- Include loading states and error handling\n";
    }

    // Append database context to system prompt
    const finalSystemPrompt = systemPrompt + databaseBlock;

    const messages: import("@/lib/server/aiRouter").AIMessage[] = [];
    
    if (history && history.length > 0) {
      const trimmedHistory = history.slice(-20);
      for (const msg of trimmedHistory) {
        if (msg.role !== 'user' && msg.role !== 'assistant') continue;
        let content = msg.content;
        if (msg.role === 'assistant' && content.length > 1000) {
          content = content.substring(0, 500) + '\n... [code truncated] ...\n' + content.substring(content.length - 500);
        }
        messages.push({ role: msg.role, content });
      }
      // Ensure alternating roles
      const cleaned: typeof messages = [];
      for (const m of messages) {
        if (cleaned.length === 0 || cleaned[cleaned.length - 1]!.role !== m.role) {
          cleaned.push(m);
        }
      }
      messages.length = 0;
      messages.push(...cleaned);
    }

    let userMessage = prompt;
    const isMultiFileProject = detectedFramework === 'react-vite' && files && Object.keys(files).length > 0;
    
    if (isMultiFileProject) {
      const fileEntries = Object.entries(files as Record<string, string>);
      let filesContext = '## Current Project Files\n\n';
      for (const [path, content] of fileEntries) {
        const ext = path.split('.').pop() || 'txt';
        filesContext += `### ${path}\n\`\`\`${ext}\n${content}\n\`\`\`\n\n`;
      }
      userMessage = `${filesContext}\n\nUser request: ${prompt}\n\nOutput __summon_file blocks for new/replaced files and __summon_edit blocks for surgical edits.`;
    } else if (currentCode) {
      const codeSummary = currentCode.length > 60000
        ? `${currentCode.substring(0, 30000)}\n<!-- ... middle section omitted (${currentCode.length} chars total) ... -->\n${currentCode.substring(currentCode.length - 25000)}`
        : currentCode;
      userMessage = `Here is the EXISTING code that the user already has. You MUST build on top of this, do NOT start from scratch:\n\n${codeSummary}\n\nUser request: ${prompt}\n\n⚠️ CRITICAL RULES FOR MODIFYING EXISTING CODE:\n1. You are ITERATING on an existing app. The user can see their current app working.\n2. Make ONLY the changes the user asked for. Touch NOTHING else.\n3. Keep ALL existing HTML structure, CSS styles, JavaScript logic, content, fonts, colors, animations, layouts, and functionality EXACTLY as they are.\n4. Copy unchanged sections VERBATIM, character for character.\n5. Output the COMPLETE updated HTML document (the user's full app with your changes applied).\n6. Think of yourself as a surgeon, precise incisions, not a demolition crew.`;
    }
    if (image?.base64) {
      messages.push({ 
        role: 'user', 
        content: [
          { type: 'image', source: { type: 'base64', media_type: image.mediaType || 'image/jpeg', data: image.base64 } },
          { type: 'text', text: userMessage + '\n\nIMPORTANT: Use the attached image as visual reference/inspiration for the design. Match its style, layout, and colors as closely as possible.' }
        ] 
      });
    } else {
      messages.push({ role: 'user', content: userMessage });
    }

    const isBuildMode = isApproval && hasHistory;
    
    // Determine tier: planning phase ALWAYS uses standard, build phase uses requested tier
    let finalTier: ModelTier = 'standard'; // Planning always uses Sonnet
    if (isBuildMode && tier) {
      finalTier = tier as ModelTier; // Use requested tier for code generation
    }
    
    const maxTokens = isBuildMode ? 32000 : 8192;
    console.log(`Calling AI router (architect, streaming, build=${isBuildMode}, tier=${finalTier})...`);

    const routerConfig = {
      messages,
      systemPrompt: finalSystemPrompt,
      maxTokens: maxTokens,
      userApiKey: ANTHROPIC_API_KEY,
      isAnthropicKey: !isByok || ANTHROPIC_API_KEY.startsWith('sk-ant-'),
      tier: finalTier,
    };

    let stream = await routeAI(routerConfig);

    // For plan phase, wrap the stream to detect plan completion
    if (isPlanPhase) {
      const transformedStream = new ReadableStream({
        start(controller) {
          let accumulatedText = '';
          
          const reader = stream.getReader();
          
          async function pump() {
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) {
                  console.log(`Architect wrapper: stream done, accumulatedText length: ${accumulatedText.length}, text: ${accumulatedText.substring(0, 100)}`);
                  // Server-side guard: suppress BUILD_READY if user hasn't answered enough questions
                  const userMessageCount = (history || []).filter((m: any) => m.role === 'user').length;
                  const buildReadyMatch = accumulatedText.match(/BUILD_READY:\s*(.+)/);
                  const hasBuildReady = buildReadyMatch && userMessageCount >= 2; // 2 history + current = 3 total
                  if (hasBuildReady) {
                    // Strip BUILD_READY from displayed message
                    const cleanedText = accumulatedText.replace(/BUILD_READY:\s*.+/, '').trim();
                    const { cleanMessage, choices } = parseChoices(cleanedText);
                    controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
                      type: 'done', 
                      message: cleanMessage, 
                      choices: choices,
                      buildReady: true,
                      buildSummary: buildReadyMatch[1]!.trim()
                    })}\n\n`));
                  } else {
                    // Regular conversational message with choices, also strip premature BUILD_READY
                    const textToSend = accumulatedText.replace(/BUILD_READY:\s*.+/g, '').trim();
                    const { cleanMessage, choices } = parseChoices(textToSend);
                    controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
                      type: 'done', 
                      message: cleanMessage, 
                      choices: choices 
                    })}\n\n`));
                  }
                  break;
                }
                
                // Parse chunk
                const chunk = new TextDecoder().decode(value);
                const enc = new TextEncoder();
                // Split on double-newline (SSE event boundary) 
                const sseEvents = chunk.split('\n');
                
                for (const line of sseEvents) {
                  if (line.startsWith('data: ')) {
                    try {
                      const data = JSON.parse(line.slice(6));
                      if (data.type === 'delta') {
                        accumulatedText += data.text;
                        // Re-encode and forward delta
                        controller.enqueue(enc.encode(`data: ${JSON.stringify(data)}\n\n`));
                      } else if (data.type === 'plan' || data.type === 'done') {
                        // Swallow plan and done events, we emit our own done at end
                        continue;
                      } else {
                        // Re-encode heartbeats, status, errors
                        controller.enqueue(enc.encode(`data: ${JSON.stringify(data)}\n\n`));
                      }
                    } catch (e) {
                      // Non-JSON data line, forward as-is
                      controller.enqueue(enc.encode(line + '\n'));
                    }
                  }
                  // Skip non-data lines (empty lines between SSE events)
                }
              }
            } catch (error) {
              console.error('Architect wrapper pump error:', error);
              try { controller.error(error); } catch {}
            } finally {
              try { controller.close(); } catch {}
            }
          }
          
          pump();
        }
      });
      
      stream = transformedStream;
    }

    // Apply credit multiplier for usage tracking
    const creditMultiplier = CREDIT_MULTIPLIER[finalTier];
    if (user_id && !isByok) {
      console.log(`💳 Architect - Tier: ${finalTier}, Credit multiplier: ${creditMultiplier}x`);
      // Note: Usage logging with multiplier would go here
    }

    return new Response(stream, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-AI-Tier': finalTier,
        'X-Credit-Multiplier': creditMultiplier.toString(),
      },
    });
  } catch (error: any) {
    console.error('Edge function error:', error);
    const errorMsg = error.message || String(error);
    return new Response(JSON.stringify({ error: `generate-code-architect error: ${errorMsg}` }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
      },
    },
  },
});
