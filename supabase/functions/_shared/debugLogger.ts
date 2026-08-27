/**
 * Comprehensive debug logger for SUMMON 401 issue
 * This will help us trace the exact failure point
 */

export interface DebugLog {
  timestamp: string;
  requestId: string;
  phase: string;
  data: any;
}

class DebugLogger {
  private logs: DebugLog[] = [];
  private requestId: string;

  constructor() {
    this.requestId = this.generateRequestId();
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  log(phase: string, data: any) {
    const logEntry: DebugLog = {
      timestamp: new Date().toISOString(),
      requestId: this.requestId,
      phase,
      data
    };
    
    this.logs.push(logEntry);
    console.log(`[DEBUG ${this.requestId}] ${phase}:`, JSON.stringify(data, null, 2));
  }

  getAllLogs(): DebugLog[] {
    return this.logs;
  }

  getRequestId(): string {
    return this.requestId;
  }
}

export const logger = new DebugLogger();

// Helper function to safely extract headers for logging (mask sensitive data)
export function safeHeaders(headers: any): Record<string, string> {
  const safe: Record<string, string> = {};
  
  for (const [key, value] of Object.entries(headers || {})) {
    if (typeof value === 'string') {
      if (key.toLowerCase().includes('authorization')) {
        safe[key] = `${value.substring(0, 10)}...${value.substring(value.length - 10)}`;
      } else if (key.toLowerCase().includes('key')) {
        safe[key] = '***MASKED***';
      } else {
        safe[key] = value;
      }
    }
  }
  
  return safe;
}

// Helper to extract auth info from request
export function extractAuthInfo(req: Request) {
  const authHeader = req.headers.get('Authorization');
  const apiKeyHeader = req.headers.get('apikey');
  
  return {
    hasAuthHeader: !!authHeader,
    authHeaderPrefix: authHeader ? authHeader.substring(0, 20) + '...' : null,
    hasApiKey: !!apiKeyHeader,
    apiKeyPrefix: apiKeyHeader ? apiKeyHeader.substring(0, 20) + '...' : null,
    userAgent: req.headers.get('User-Agent'),
    origin: req.headers.get('Origin'),
    referer: req.headers.get('Referer')
  };
}

// Helper to check environment variables availability  
export function checkEnvironmentVars() {
  const vars = [
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY', 
    'SUPABASE_ANON_KEY',
    'ANTHROPIC_API_KEY',
    'OPENROUTER_API_KEY'
  ];
  
  const status: Record<string, boolean> = {};
  for (const varName of vars) {
    status[varName] = !!Deno.env.get(varName);
  }
  
  return status;
}