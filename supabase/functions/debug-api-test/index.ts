import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const debugInfo: Record<string, any> = {
      timestamp: new Date().toISOString(),
      requestMethod: req.method,
      requestHeaders: Object.fromEntries([...req.headers.entries()]),
      environment: {
        SUPABASE_URL: !!Deno.env.get("SUPABASE_URL"),
        SUPABASE_SERVICE_ROLE_KEY: !!Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
        SUPABASE_ANON_KEY: !!Deno.env.get("SUPABASE_ANON_KEY"),
        ANTHROPIC_API_KEY: !!Deno.env.get("ANTHROPIC_API_KEY"),
        OPENROUTER_API_KEY: !!Deno.env.get("OPENROUTER_API_KEY")
      }
    };

    // Test direct Claude API call with environment key
    const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (anthropicKey) {
      try {
        const testResponse = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': anthropicKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: 'claude-sonnet-4-5-20250929',
            max_tokens: 100,
            messages: [{ role: 'user', content: 'Say "API test successful"' }],
          }),
        });

        const anthropicResult: Record<string, any> = {
          status: testResponse.status,
          statusText: testResponse.statusText,
          headers: Object.fromEntries([...testResponse.headers.entries()]),
          ok: testResponse.ok
        };

        if (testResponse.ok) {
          const data = await testResponse.json();
          anthropicResult['response'] = data;
        } else {
          const errorText = await testResponse.text();
          anthropicResult['error'] = errorText;
        }

        debugInfo['anthropicTest'] = anthropicResult;
      } catch (err: any) {
        debugInfo['anthropicTest'] = {
          error: 'Exception',
          message: err.message,
          stack: err.stack
        };
      }
    } else {
      debugInfo['anthropicTest'] = { error: 'No ANTHROPIC_API_KEY found' };
    }

    return new Response(JSON.stringify(debugInfo, null, 2), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({
      error: 'Debug function error',
      message: error.message,
      stack: error.stack
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});