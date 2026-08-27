/**
 * Multi-provider AI router for SUMMON's AI engine
 * Provides automatic fallback between Claude → GPT-4o → Gemini → DeepSeek
 * Supports streaming SSE responses and BYOK (Bring Your Own Key)
 */

import { fetchWithRetry } from "./fetchWithRetry.ts";
import { logger } from "./debugLogger.ts";

export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string | any[];
}

export type ModelTier = 'fast' | 'standard' | 'premium' | 'kimi' | 'kimi-k3' | 'fable';

export interface AIRouterConfig {
  messages: AIMessage[];
  systemPrompt: string;
  maxTokens: number;
  userApiKey?: string; // BYOK key (Anthropic or OpenRouter)
  isAnthropicKey?: boolean; // true if userApiKey is an Anthropic key
  tier?: ModelTier; // Model tier selection (defaults to 'standard')
}

export interface AIStreamEvent {
  type: 'plan' | 'status' | 'delta' | 'heartbeat' | 'done' | 'error';
  text?: string;
  data?: any;
}

export const CREDIT_MULTIPLIER: Record<ModelTier, number> = {
  fast: 0.5,    // half a credit
  standard: 1,  // 1 credit per build
  premium: 3,   // 3 credits per build (Opus)
  kimi: 1,      // 1 credit per build (Kimi K2)
  'kimi-k3': 1, // 1 credit per build (Kimi K3)
  fable: 3,     // 3 credits per build (Claude Fable)
};

// Model priority chain with fallback (by tier)
const MODEL_CHAINS: Record<ModelTier, { id: string; provider: string }[]> = {
  fast: [
    { id: 'anthropic/claude-haiku-4.5', provider: 'openrouter' },
    { id: 'deepseek/deepseek-chat', provider: 'openrouter' },
    { id: 'google/gemini-2.0-flash', provider: 'openrouter' },
  ],
  standard: [
    { id: 'anthropic/claude-sonnet-4.5', provider: 'openrouter' },
    { id: 'openai/gpt-4o', provider: 'openrouter' },
    { id: 'google/gemini-2.0-flash', provider: 'openrouter' },
    { id: 'deepseek/deepseek-chat', provider: 'openrouter' }
  ],
  premium: [
    { id: 'anthropic/claude-opus-4.5', provider: 'openrouter' },
    { id: 'anthropic/claude-sonnet-4.5', provider: 'openrouter' },
    { id: 'openai/gpt-4o', provider: 'openrouter' },
  ],
  kimi: [
    { id: 'moonshotai/kimi-k2-thinking', provider: 'openrouter' },
    { id: 'moonshotai/kimi-k2', provider: 'openrouter' },
    { id: 'anthropic/claude-sonnet-4.5', provider: 'openrouter' },
  ],
  'kimi-k3': [
    { id: 'moonshotai/kimi-k3-thinking', provider: 'openrouter' },
    { id: 'moonshotai/kimi-k3', provider: 'openrouter' },
    { id: 'moonshotai/kimi-k2-thinking', provider: 'openrouter' },
    { id: 'anthropic/claude-sonnet-4.5', provider: 'openrouter' },
  ],
  fable: [
    { id: 'anthropic/claude-fable-4.6', provider: 'openrouter' },
    { id: 'anthropic/claude-opus-4.5', provider: 'openrouter' },
    { id: 'anthropic/claude-sonnet-4.5', provider: 'openrouter' },
  ]
};

/**
 * Route AI request through best available provider with automatic fallback
 */
export async function routeAI(config: AIRouterConfig): Promise<ReadableStream> {
  logger.log('routeAI_start', {
    hasUserApiKey: !!config.userApiKey,
    isAnthropicKey: config.isAnthropicKey,
    messagesCount: config.messages.length,
    maxTokens: config.maxTokens,
    systemPromptLength: config.systemPrompt.length
  });

  // Check environment variables
  const envStatus = {
    anthropicKey: !!Deno.env.get('ANTHROPIC_API_KEY'),
    openRouterKey: !!Deno.env.get('OPENROUTER_API_KEY')
  };
  logger.log('env_check', envStatus);

  // Kimi tier: call Moonshot directly when a Kimi key is configured
  if (config.tier === 'kimi' || config.tier === 'kimi-k3') {
    const moonshotKey = Deno.env.get('MOONSHOT_API_KEY');
    const orKey = Deno.env.get('OPENROUTER_API_KEY');
    const anthropicFallbackKey = config.userApiKey || Deno.env.get('ANTHROPIC_API_KEY');

    if (moonshotKey) {
      logger.log('routing', { type: 'moonshot_direct' });
      try {
        return await createMoonshotStream(config, moonshotKey);
      } catch (err: any) {
        console.log(`⚠️ Moonshot failed (${err.message})`);
        if (orKey) {
          try {
            return await createOpenRouterStream(config, orKey);
          } catch (err2: any) {
            console.log(`⚠️ OpenRouter Kimi failed (${err2.message})`);
          }
        }
        if (anthropicFallbackKey) {
          console.log('↩️ Falling back to Claude (standard) so the build can continue');
          logger.log('routing', { type: 'kimi_anthropic_fallback' });
          return createAnthropicStream({
            ...config,
            tier: 'standard',
            userApiKey: anthropicFallbackKey,
            isAnthropicKey: true,
          });
        }
        throw err;
      }
    }
    if (orKey) return createOpenRouterStream(config, orKey);
    if (anthropicFallbackKey) {
      return createAnthropicStream({
        ...config,
        tier: 'standard',
        userApiKey: anthropicFallbackKey,
        isAnthropicKey: true,
      });
    }
    throw new Error('Kimi selected but no MOONSHOT_API_KEY or OPENROUTER_API_KEY configured');
  }


  // If user provided an Anthropic key, call Anthropic directly (skip OpenRouter)
  if (config.userApiKey && config.isAnthropicKey) {
    logger.log('routing', { type: 'byok_anthropic' });
    return createAnthropicStream(config);
  }

  // Try Anthropic direct first, fall back to OpenRouter if overloaded
  const anthropicKey = config.userApiKey || Deno.env.get('ANTHROPIC_API_KEY');
  const openRouterKey = Deno.env.get('OPENROUTER_API_KEY');
  
  if (!anthropicKey && !openRouterKey) {
    logger.log('error', { type: 'no_api_key', envStatus });
    throw new Error('No API key available - need ANTHROPIC_API_KEY or OPENROUTER_API_KEY');
  }
  
  if (anthropicKey) {
    try {
      logger.log('routing', { type: 'direct_anthropic' });
      return await createAnthropicStream({ ...config, userApiKey: anthropicKey, isAnthropicKey: true });
    } catch (err: any) {
      if (openRouterKey) {
        console.log(`⚠️ Anthropic direct failed (${err.message}), falling back to OpenRouter`);
        logger.log('routing', { type: 'openrouter_fallback', reason: err.message });
        return createOpenRouterStream(config, openRouterKey);
      }
      throw err;
    }
  }
  
  // No Anthropic key, use OpenRouter directly
  logger.log('routing', { type: 'openrouter_direct' });
  return createOpenRouterStream(config, openRouterKey!);
}

/**
 * Get model name for tier
 */
interface ModelOption {
  id: string;
  maxTokens: number; // Model-specific max output tokens
}

function getModelsForTier(tier: ModelTier = 'standard'): ModelOption[] {
  // NOTE: claude-3-haiku-20240307 (4096 tokens) is intentionally excluded from standard/premium
  // because it can't generate multi-file React apps (needs 8K+ tokens minimum for complete apps)
  const models: Record<ModelTier, ModelOption[]> = {
    fast: [
      { id: 'claude-haiku-4-5-20251001', maxTokens: 16384 },
      { id: 'claude-sonnet-4-5-20250929', maxTokens: 24000 },
    ],
    standard: [
      { id: 'claude-sonnet-4-6', maxTokens: 40000 },
      { id: 'claude-sonnet-4-5-20250929', maxTokens: 40000 },
      { id: 'claude-haiku-4-5-20251001', maxTokens: 24000 },
    ],
    premium: [
      { id: 'claude-opus-4-5-20251101', maxTokens: 40000 },
      { id: 'claude-sonnet-4-6', maxTokens: 40000 },
      { id: 'claude-haiku-4-5-20251001', maxTokens: 24000 },
    ],
    // Kimi never runs on Anthropic; this is only a safety fallback
    kimi: [
      { id: 'claude-sonnet-4-6', maxTokens: 40000 },
    ],
    'kimi-k3': [
      { id: 'claude-sonnet-4-6', maxTokens: 40000 },
    ],
    fable: [
      { id: 'claude-fable-4-6', maxTokens: 40000 },
      { id: 'claude-opus-4-5-20251101', maxTokens: 40000 },
      { id: 'claude-sonnet-4-6', maxTokens: 40000 },
    ],
  };

  return models[tier];
}

function getModelForTier(tier: ModelTier = 'standard'): string {
  return getModelsForTier(tier)[0].id;
}

/**
 * Create streaming response from Anthropic API directly
 */
async function createAnthropicStream(config: AIRouterConfig): Promise<ReadableStream> {
  const tier = config.tier || 'standard';
  const models = getModelsForTier(tier);
  
  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': config.userApiKey!,
    'anthropic-version': '2023-06-01',
  };

  // Try each model in the fallback chain
  for (let i = 0; i < models.length; i++) {
    const modelOpt = models[i];
    const isLastModel = i === models.length - 1;

    console.log(`🔄 Trying model ${modelOpt.id} (${i + 1}/${models.length})`);

    // Use the lesser of requested max_tokens and model's limit
    const effectiveMaxTokens = Math.min(config.maxTokens, modelOpt.maxTokens);
    
    const requestBody = {
      model: modelOpt.id,
      max_tokens: effectiveMaxTokens,
      stream: true,
      system: config.systemPrompt,
      messages: config.messages,
    };

    logger.log('anthropic_request', { model: modelOpt.id, tier, attempt: i + 1, maxTokens: effectiveMaxTokens });

    try {
      const response = await fetchWithRetry('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Model ${modelOpt.id} failed: ${response.status} ${errorText}`);
        if (!isLastModel) {
          console.log(`Falling back to next model: ${models[i + 1].id}`);
          continue;
        }
        throw new Error(`Anthropic API error: ${response.status} ${errorText}`);
      }

      console.log(`✅ Using model ${modelOpt.id} (max_tokens: ${effectiveMaxTokens})`);
      return parseAnthropicStream(response);
    } catch (error: any) {
      console.error(`Model ${modelOpt.id} exception: ${error.message}`);
      if (!isLastModel) {
        console.log(`Falling back to next model: ${models[i + 1].id}`);
        continue;
      }
      logger.log('anthropic_exception', {
        errorMessage: error.message,
        errorStack: error.stack,
        errorName: error.name,
      });
      throw error;
    }
  }
  
  throw new Error('All models failed');
}

/**
 * Create streaming response from OpenRouter with fallback chain
 */
async function createMoonshotStream(config: AIRouterConfig, apiKey: string): Promise<ReadableStream> {
  const models = config.tier === 'kimi-k3'
    ? ['kimi-k3-turbo-preview', 'kimi-k3', 'kimi-latest', 'kimi-k2-turbo-preview', 'kimi-k2-0711-preview', 'moonshot-v1-128k']
    : ['kimi-k2-turbo-preview', 'kimi-k2-0711-preview', 'kimi-latest', 'moonshot-v1-128k'];
  // Moonshot has two regional endpoints; the key only works on one of them.
  const endpoints = [
    'https://api.moonshot.ai/v1/chat/completions',
    'https://api.moonshot.cn/v1/chat/completions',
  ];
  const errors: string[] = [];

  for (const endpoint of endpoints) {
    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      const body = {
        model,
        messages: [
          { role: 'system', content: config.systemPrompt },
          ...config.messages,
        ],
        max_tokens: Math.min(config.maxTokens, 32000),
        stream: true,
        temperature: 0.6,
      };

      logger.log('moonshot_request', { endpoint, model, attempt: i + 1, maxTokens: body.max_tokens });

      try {
        const response = await fetchWithRetry(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify(body),
        }, 1);

        if (response.ok) {
          console.log(`✅ Using Kimi model ${model} @ ${endpoint}`);
          return parseOpenRouterStream(response);
        }

        const errorText = await response.text();
        errors.push(`${model}: ${response.status} ${errorText.slice(0, 200)}`);
        console.log(`❌ Kimi model ${model} failed: ${response.status}`);
        // Auth problems won't be fixed by trying more models on this host
        if (response.status === 401 || response.status === 403) break;
      } catch (err: any) {
        errors.push(`${model}: ${err.message}`);
      }
    }
  }

  throw new Error(`Moonshot (Kimi) failed: ${errors.join('; ')}`);
}


async function createOpenRouterStream(config: AIRouterConfig, apiKey: string): Promise<ReadableStream> {
  const errors: string[] = [];
  const tier = config.tier || 'standard';
  const modelChain = MODEL_CHAINS[tier];
  
  // Try each model in the tier's chain
  for (let i = 0; i < modelChain.length; i++) {
    const model = modelChain[i];
    
    try {
      console.log(`🔄 Attempting model ${i + 1}/${modelChain.length}: ${model.id} (max_tokens: ${config.maxTokens})`);
      
      // Convert system prompt + messages to OpenAI format
      const openaiMessages = [
        { role: 'system', content: config.systemPrompt },
        ...config.messages
      ];
      
      const requestBody = {
        model: model.id,
        messages: openaiMessages,
        max_tokens: config.maxTokens,
        stream: true,
        temperature: 0.7,
      };
      
      logger.log('openrouter_request', { 
        model: model.id, 
        tier, 
        attempt: i + 1, 
        maxTokens: config.maxTokens,
        messagesCount: openaiMessages.length 
      });
      
      const response = await fetchWithRetry('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://summon.dev',
          'X-Title': 'SUMMON AI Builder',
        },
        body: JSON.stringify(requestBody),
      }, 2); // Only 2 retries for each model to fail fast

      if (response.ok) {
        console.log(`✅ Successfully connected to ${model.id}`);
        return parseOpenRouterStream(response);
      } else {
        const errorText = await response.text();
        const error = `${model.id}: ${response.status} ${errorText}`;
        errors.push(error);
        console.log(`❌ Model ${model.id} failed: ${error}`);
        
        // Don't retry on client errors (except rate limiting), move to next model
        if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          console.log(`⚠️ Client error (${response.status}), skipping to next model`);
          continue;
        }
      }
    } catch (err: any) {
      const error = `${model.id}: ${err.message}`;
      errors.push(error);
      console.log(`❌ Model ${model.id} exception: ${error}`);
    }
  }
  
  // All models failed
  throw new Error(`All AI providers failed: ${errors.join('; ')}`);
}

/**
 * Parse Anthropic streaming response into our standard format
 */
function parseAnthropicStream(response: Response): ReadableStream {
  return new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
      const heartbeat = setInterval(() => {
        try { 
          controller.enqueue(enc.encode(`data: ${JSON.stringify({ type: 'heartbeat' })}\n\n`)); 
        } catch {}
      }, 5000);

      // Safety: emit initial heartbeat immediately so client knows stream is alive
      try { controller.enqueue(enc.encode(`data: ${JSON.stringify({ type: 'heartbeat' })}\n\n`)); } catch {}
      
      if (!response.body) {
        console.error('Anthropic response has no body!');
        controller.enqueue(enc.encode(`data: ${JSON.stringify({ type: 'error', error: 'AI service returned no response body' })}\n\n`));
        clearInterval(heartbeat);
        controller.close();
        return;
      }
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';
      let planEmitted = false;
      let lastStatusIdx = 0;
      let chunkCount = 0;

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            console.log(`Stream done after ${chunkCount} chunks, fullText length: ${fullText.length}, buffer remaining: "${buffer.substring(0, 100)}"`);
            if (fullText.length === 0) {
              controller.enqueue(enc.encode(`data: ${JSON.stringify({ type: 'error', error: 'Anthropic AI is currently experiencing high load. Your request couldn\'t be processed, please wait 30 seconds and try again. Check status.anthropic.com for updates.' })}\n\n`));
            }
            break;
          }
          chunkCount++;
          const decoded = decoder.decode(value, { stream: true });
          if (chunkCount <= 2) {
            console.log(`Chunk ${chunkCount} (${value.length} bytes): ${decoded.substring(0, 300)}`);
          }

          buffer += decoded;
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;
              
              try {
                const parsed = JSON.parse(data);
                if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
                  fullText += parsed.delta.text;
                  
                  // Extract PLAN comment
                  if (!planEmitted && fullText.includes('-->')) {
                    const planMatch = fullText.match(/<!--\s*PLAN:\s*([\s\S]*?)-->/);
                    if (planMatch) {
                      controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'plan', text: planMatch[1].trim() })}\n\n`));
                      planEmitted = true;
                    }
                  }
                  
                  // Extract STATUS comments
                  const statusRegex = /<!--\s*STATUS:\s*([\s\S]*?)-->/g;
                  let statusMatch;
                  statusRegex.lastIndex = lastStatusIdx;
                  while ((statusMatch = statusRegex.exec(fullText)) !== null) {
                    controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'status', text: statusMatch[1].trim() })}\n\n`));
                    lastStatusIdx = statusMatch.index + statusMatch[0].length;
                  }
                  
                  // Stream text delta
                  controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'delta', text: parsed.delta.text })}\n\n`));
                } else if (parsed.type === 'message_stop') {
                  // Send complete response
                  controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'done', fullText })}\n\n`));
                }
              } catch {}
            }
          }
        }
      } catch (err) {
        console.error('Anthropic stream error:', err);
        controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'error', error: String(err) })}\n\n`));
      }

      clearInterval(heartbeat);
      controller.close();
    }
  });
}

/**
 * Parse OpenRouter/OpenAI streaming response into our standard format
 */
function parseOpenRouterStream(response: Response): ReadableStream {
  return new ReadableStream({
    async start(controller) {
      const heartbeat = setInterval(() => {
        try { 
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'heartbeat' })}\n\n`)); 
        } catch {}
      }, 5000);
      
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';
      let planEmitted = false;
      let lastStatusIdx = 0;

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6).trim();
              if (data === '[DONE]') {
                // OpenAI format completion
                controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'done', fullText })}\n\n`));
                continue;
              }
              
              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta?.content;
                
                if (delta) {
                  fullText += delta;
                  
                  // Extract PLAN comment
                  if (!planEmitted && fullText.includes('-->')) {
                    const planMatch = fullText.match(/<!--\s*PLAN:\s*([\s\S]*?)-->/);
                    if (planMatch) {
                      controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'plan', text: planMatch[1].trim() })}\n\n`));
                      planEmitted = true;
                    }
                  }
                  
                  // Extract STATUS comments
                  const statusRegex = /<!--\s*STATUS:\s*([\s\S]*?)-->/g;
                  let statusMatch;
                  statusRegex.lastIndex = lastStatusIdx;
                  while ((statusMatch = statusRegex.exec(fullText)) !== null) {
                    controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'status', text: statusMatch[1].trim() })}\n\n`));
                    lastStatusIdx = statusMatch.index + statusMatch[0].length;
                  }
                  
                  // Stream text delta
                  controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'delta', text: delta })}\n\n`));
                } else if (parsed.choices?.[0]?.finish_reason) {
                  // Stream completed
                  controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'done', fullText })}\n\n`));
                }
              } catch {}
            }
          }
        }
      } catch (err) {
        console.error('OpenRouter stream error:', err);
        controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'error', error: String(err) })}\n\n`));
      }

      clearInterval(heartbeat);
      controller.close();
    }
  });
}

/**
 * Determine if a BYOK key is for Anthropic (vs OpenRouter)
 */
export function isAnthropicKey(apiKey: string): boolean {
  return apiKey.startsWith('sk-ant-');
}
