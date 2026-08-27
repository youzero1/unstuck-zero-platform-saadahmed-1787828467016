import { createFileRoute } from "@tanstack/react-router";

import { routeAI, type ModelTier } from "@/lib/server/aiRouter";

/**
 * generate-code-chain, Phased code generation for large multi-file apps.
 *
 * Instead of asking the AI to produce 15+ files in one shot (which blows the
 * 32K token limit), this function lets the caller run multiple phases:
 *
 *   Phase 1  → core skeleton (App.tsx, main.tsx, types, routing, layout)
 *   Phase 2+ → remaining pages/components that were imported but not yet created
 *
 * The caller (useAIBuilder) detects missing imports after each phase and
 * triggers the next one automatically.
 *
 * Returns the same SSE stream format as generate-code so the frontend
 * can reuse its existing stream parser.
 */

const corsHeaders: Record<string, string> = {};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Truncate file content to imports/exports + first 20 lines for context */
function summariseFile(content: string): string {
  const lines = content.split("\n");
  if (lines.length <= 40) return content;

  const important: string[] = [];
  for (const line of lines) {
    const t = line.trim();
    if (
      t.startsWith("import ") ||
      t.startsWith("export ") ||
      t.startsWith("interface ") ||
      t.startsWith("type ") ||
      t.startsWith("const ") ||
      t.startsWith("function ") ||
      t.startsWith("// ")
    ) {
      important.push(line);
    }
  }
  // Always include first 15 and last 5 lines for structure
  const head = lines.slice(0, 15);
  const tail = lines.slice(-5);
  const combined = [
    ...head,
    `\n// ... (${lines.length - 20} lines omitted, showing imports/exports only) ...\n`,
    ...important.filter(
      (l) => !head.includes(l) && !tail.includes(l)
    ),
    "",
    ...tail,
  ];
  return combined.join("\n");
}

/** Build a compact context block for all existing files */
function buildExistingFilesContext(
  files: Record<string, string>
): string {
  const entries = Object.entries(files);
  if (entries.length === 0) return "";

  let ctx = "## Existing project files (already generated, DO NOT recreate these)\n\n";
  for (const [path, content] of entries) {
    const ext = path.split(".").pop() || "txt";
    const summary = summariseFile(content);
    ctx += `### ${path}\n\`\`\`${ext}\n${summary}\n\`\`\`\n\n`;
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// System prompts per phase
// ---------------------------------------------------------------------------

function buildPhaseSystemPrompt(
  phase: number,
  totalPhases: number,
  plan: string,
  missingFiles: string[]
): string {
  const base = `You are Summon, the AI builder inside SUMMON.
You are in PHASED BUILD mode (phase ${phase} of ${totalPhases}).

CRITICAL RULES:
- Output ONLY \`\`\`__summon_file: path blocks. No markdown, no prose outside comments.
- Start with <!-- PLAN: one-liner about this phase -->
- End with <!-- BUILD_SUMMARY: what you created. SUGGESTIONS: a | b | c -->
- Use TypeScript + React + Tailwind. One component per file.
- Every import must resolve to a file that either already exists (listed below) or that you create NOW.
- DO NOT recreate files that already exist, they are provided for reference only.
`;

  if (phase === 1) {
    return `${base}
## Phase 1: Core Structure
Generate the foundational files for the app. Max 8 files:
- package.json, vite.config.ts, tsconfig.json, index.html
- src/main.tsx, src/App.tsx, src/index.css
- Shared types/interfaces if needed

In App.tsx, import all pages/components you plan to build in later phases.
Use lazy loading (React.lazy) for page components so the app compiles even
before those files exist (they'll be created in subsequent phases).

The user's plan:
${plan}
`;
  }

  // Phase 2+
  return `${base}
## Phase ${phase}: Generate Missing Files
The following files are imported in the project but don't exist yet.
You MUST create ALL of them in this phase (or as many as fit in ~30K tokens):

${missingFiles.map((f) => `- ${f}`).join("\n")}

Make each file fully functional with real UI, state, and Tailwind styling.
Match the design language of the existing files shown below.

The user's plan:
${plan}
`;
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export const Route = createFileRoute("/api/generate-code-chain")({
  server: {
    handlers: {
      POST: async ({ request: req }) => {
  try {
    const {
      prompt,
      history,
      existingFiles,
      phase,
      totalPhases,
      plan,
      missingFiles,
      user_id,
      tier,
    }: {
      prompt: string;
      history?: Array<{ role: string; content: string }>;
      existingFiles: Record<string, string>;
      phase: number;
      totalPhases: number;
      plan: string;
      missingFiles: string[];
      user_id?: string;
      tier?: string;
    } = await req.json();

    // Resolve API key (same logic as generate-code)
    let ANTHROPIC_API_KEY = process.env['ANTHROPIC_API_KEY'];
    let isByok = false;

    if (user_id) {
      const { createClient } = await import("@supabase/supabase-js");
      const supabase = createClient(
        process.env['SUPABASE_URL']!,
        process.env['SUPABASE_SERVICE_ROLE_KEY']!
      );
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
      } catch {}
    }

    if (!ANTHROPIC_API_KEY) {
      return new Response(
        JSON.stringify({ error: "ANTHROPIC_API_KEY not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const systemPrompt = buildPhaseSystemPrompt(
      phase,
      totalPhases,
      plan,
      missingFiles || []
    );

    // Build messages array
    const messages: import("@/lib/server/aiRouter").AIMessage[] = [];

    // Compact history (last 6 messages, heavily truncated)
    if (history && history.length > 0) {
      for (const msg of history.slice(-6)) {
        if (msg.role !== "user" && msg.role !== "assistant") continue;
        const content =
          msg.content.length > 400
            ? msg.content.substring(0, 400) + "..."
            : msg.content;
        if (
          messages.length === 0 ||
          messages[messages.length - 1]!.role !== msg.role
        ) {
          messages.push({ role: msg.role, content });
        }
      }
    }

    // User message with existing files context
    const filesContext = buildExistingFilesContext(existingFiles || {});
    const userContent =
      phase === 1
        ? `${prompt}\n\nBuild phase 1: core structure. Other pages will be generated in later phases.`
        : `${filesContext}\n\nGenerate the missing files listed in the system prompt. The original user request was:\n${prompt}`;

    messages.push({ role: "user", content: userContent });

    console.log(
      `🔗 Chain phase ${phase}/${totalPhases}, ${
        missingFiles?.length || 0
      } missing files, ${
        Object.keys(existingFiles || {}).length
      } existing files, prompt: ${prompt.substring(0, 80)}...`
    );

    const finalTier: ModelTier = (tier as ModelTier) || "standard";

    const stream = await routeAI({
      messages,
      systemPrompt,
      maxTokens: 32000,
      userApiKey: ANTHROPIC_API_KEY,
      isAnthropicKey: !isByok || ANTHROPIC_API_KEY.startsWith("sk-ant-"),
      tier: finalTier,
    });

    return new Response(stream, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Chain-Phase": String(phase),
        "X-Chain-Total": String(totalPhases),
      },
    });
  } catch (error: any) {
    console.error("generate-code-chain error:", error);
    return new Response(
      JSON.stringify({
        error: `generate-code-chain error: ${error.message || String(error)}`,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
      },
    },
  },
});
