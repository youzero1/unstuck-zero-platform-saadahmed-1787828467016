import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Capture EVERYTHING about the request
    const headers: Record<string, string> = {};
    for (const [key, value] of req.headers.entries()) {
      headers[key] = value;
    }

    const body = await req.text();
    
    const debug = {
      method: req.method,
      url: req.url,
      headers: headers,
      body: body,
      bodyLength: body.length,
      timestamp: new Date().toISOString(),
      // Check environment
      hasAnthropicKey: !!Deno.env.get('ANTHROPIC_API_KEY'),
      anthropicKeyPrefix: Deno.env.get('ANTHROPIC_API_KEY')?.substring(0, 20) + '...',
    };

    console.log('🔍 DEBUG REQUEST:', JSON.stringify(debug, null, 2));

    return new Response(JSON.stringify(debug, null, 2), {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });

  } catch (error: any) {
    console.error('Debug request error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});