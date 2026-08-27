import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { MODEL } from "./clarifyBrief.server";

const AnswerSchema = z.object({ question: z.string(), answer: z.string() });

const InputSchema = z.object({
  description: z.string().default(""),
  requestType: z.string().default("bug"),
  projectId: z.string().nullable().default(null),
  answers: z.array(AnswerSchema).default([]),
  round: z.number().default(0),
});

type Answer = { question: string; answer: string };

export const clarifyBrief = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const { description, requestType, projectId, answers, round } = data;

    const apiKey = process.env['LOVABLE_API_KEY'];
    if (!apiKey) throw new Error("AI is not configured");

    let codeContext = "No project code was attached to this request.";
    let techStack: string[] = [];
    if (projectId) {
      const supabase = createClient(
        process.env['SUPABASE_URL']!,
        process.env['SUPABASE_SERVICE_ROLE_KEY']!
      );
      const [{ data: project }, { data: files }] = await Promise.all([
        supabase.from("projects").select("name, description, tech_stack, deployed_url").eq("id", projectId).maybeSingle(),
        supabase.from("project_files").select("path, content").eq("project_id", projectId).limit(60),
      ]);
      techStack = ((project as any)?.tech_stack as string[] | null) ?? [];
      const fileList = (files ?? []).map((f: any) => f.path).join("\n");
      const snippets = (files ?? [])
        .slice(0, 12)
        .map((f: any) => `--- ${f.path} ---\n${String(f.content ?? "").slice(0, 2500)}`)
        .join("\n\n");
      codeContext = [
        `Project: ${(project as any)?.name ?? "Untitled"}`,
        (project as any)?.description ? `About: ${(project as any).description}` : "",
        techStack.length ? `Stack: ${techStack.join(", ")}` : "",
        `Files (${(files ?? []).length}):\n${fileList}`,
        `Key file contents:\n${snippets}`,
      ].filter(Boolean).join("\n\n");
    }

    const answerBlock = (answers as Answer[]).length
      ? (answers as Answer[]).map((a) => `Q: ${a.question}\nA: ${a.answer || "(skipped)"}`).join("\n\n")
      : "(no follow-up answers yet)";

    const system = `You are SUMMON's intake assistant. A NON-TECHNICAL person built an app with AI and now needs a human developer.

Your job:
1. Read their request against their actual codebase.
2. If something essential is genuinely unclear, ask AT MOST 3 short follow-up questions.
   - Questions must be plain English, answerable by someone who cannot read code.
   - Never ask about frameworks, files, stack traces, environments, or terminology.
   - Ask about what they SEE, what they EXPECTED, where it happens, and what "done" looks like.
   - Offer example answers to make it effortless.
3. Otherwise, write a developer brief. You do the technical translation - infer files, components and likely causes from the code yourself. Never push technical work back onto the user.

Rules:
- Round ${round}. If round >= 1, do NOT ask more questions; produce the brief with the information you have and list assumptions.
- Return ONLY valid JSON, no markdown fences.

JSON shape when asking:
{"needsInfo":true,"questions":[{"id":"q1","question":"...","why":"...","examples":["...","..."]}]}

JSON shape for the brief:
{"needsInfo":false,"brief":{
 "title":"short task title",
 "plainSummary":"1-2 sentences the user can confirm, no jargon",
 "problem":"what is wrong / wanted, in dev terms",
 "suspectedCause":"best technical hypothesis from the code",
 "relevantFiles":["src/..."],
 "steps":["concrete step","..."],
 "acceptanceCriteria":["observable outcome","..."],
 "assumptions":["..."],
 "estimatedMinutes":30,
 "techStack":["React","Tailwind"]
}}`;

    const userMsg = `Request type: ${requestType}
User's own words: """${description}"""

Follow-up answers so far:
${answerBlock}

CODEBASE CONTEXT:
${codeContext.slice(0, 40000)}`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: userMsg },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (res.status === 429) throw new Error("Too many requests, try again shortly.");
    if (res.status === 402) throw new Error("AI credits exhausted.");
    if (!res.ok) throw new Error(await res.text());

    const resData = await res.json();
    const raw = resData?.choices?.[0]?.message?.content ?? "{}";
    let parsed: any;
    try {
      parsed = JSON.parse(raw.replace(/^```json\s*|\s*```$/g, ""));
    } catch {
      parsed = { needsInfo: false, brief: { title: "Developer brief", plainSummary: description, problem: description, steps: [], acceptanceCriteria: [], relevantFiles: [], assumptions: [], techStack } };
    }

    return parsed;
  });
