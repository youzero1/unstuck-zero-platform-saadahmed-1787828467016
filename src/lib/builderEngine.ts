export type BuilderEngineMode = "free" | "architect";

export interface BuilderEngineRequest {
  mode: BuilderEngineMode;
  prompt: string;
  currentCode?: string | undefined;
  history: Array<{ role: string; content: string }>;
  designConfig?: unknown | undefined;
  userId?: string | undefined;
  files?: Record<string, string> | undefined;
  framework?: string | undefined;
  image?: unknown | undefined;
  database?: unknown | undefined;
  tier?: "fast" | "standard" | "premium" | "kimi" | "kimi-k3" | "fable" | undefined;
  accessToken?: string | undefined;
  architect?: {
    phase: "plan" | "build";
    approvedPlan?: string | null | undefined;
  } | undefined;
  signal?: AbortSignal | undefined;
}

function shouldUseFlareEngine(): boolean {
  return import.meta.env["VITE_USE_FLARE_ENGINE"] === "true";
}

function getFlareEngineUrl(): string {
  return (import.meta.env["VITE_FLARE_ENGINE_URL"] || "").replace(/\/$/, "");
}

function toLegacySupabasePayload(request: BuilderEngineRequest) {
  return {
    prompt: request.prompt,
    currentCode: request.currentCode,
    history: request.history,
    designConfig: request.mode === "architect" ? request.designConfig : undefined,
    user_id: request.userId,
    ...(request.files && Object.keys(request.files).length > 0 ? { files: request.files } : {}),
    ...(request.framework ? { framework: request.framework } : {}),
    ...(request.image ? { image: request.image } : {}),
    ...(request.database ? { database: request.database } : {}),
    ...(request.tier ? { tier: request.tier } : {}),
    ...(request.mode === "architect"
      ? {
          phase: request.architect?.phase,
          approved_plan: request.architect?.approvedPlan || undefined,
        }
      : {}),
  };
}

function toFlarePayload(request: BuilderEngineRequest) {
  return {
    agentType: "coder",
    messages: request.history
      .concat([{ role: "user", content: request.prompt }])
      .map((message) => ({
        role: message.role === "assistant" ? "assistant" : "user",
        content: message.content,
      })),
    context: {
      currentCode: request.currentCode,
      files: request.files,
      framework: request.framework || "react-vite",
      designConfig: request.designConfig,
      database: request.database,
      image: request.image,
      mode: request.mode,
      architect: request.architect,
    },
  };
}

async function callLegacySupabaseEngine(request: BuilderEngineRequest): Promise<Response> {
  const functionName = request.mode === "architect" ? "generate-code-architect" : "generate-code";

  return fetch(`/api/${functionName}`, {
    method: "POST",
    signal: request.signal ?? null,
    headers: {
      "Content-Type": "application/json",
      ...(request.accessToken ? { Authorization: `Bearer ${request.accessToken}` } : {}),
    },
    body: JSON.stringify(toLegacySupabasePayload(request)),
  });
}

async function callFlareEngine(request: BuilderEngineRequest): Promise<Response> {
  const baseUrl = getFlareEngineUrl();
  if (!baseUrl) {
    throw new Error("FLARE2 engine is enabled but VITE_FLARE_ENGINE_URL is not configured.");
  }

  return fetch(`${baseUrl}/stream`, {
    method: "POST",
    signal: request.signal ?? null,
    headers: {
      "Content-Type": "application/json",
      ...(request.userId ? { "x-user-id": request.userId } : {}),
    },
    body: JSON.stringify(toFlarePayload(request)),
  });
}

export async function callBuilderEngine(request: BuilderEngineRequest): Promise<Response> {
  if (shouldUseFlareEngine()) {
    return callFlareEngine(request);
  }

  return callLegacySupabaseEngine(request);
}
