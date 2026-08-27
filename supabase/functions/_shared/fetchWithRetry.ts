/**
 * Fetch with exponential backoff retry for Anthropic API calls.
 * Retries on 429 (rate limit), 503 (service unavailable), 529 (overloaded).
 * Uses a single AbortController for the overall timeout budget.
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit & { signal?: AbortSignal },
  maxRetries = 3,
): Promise<Response> {
  const backoffSchedule = [2000, 4000, 8000]; // 2s, 4s, 8s
  const retryStatuses = new Set([429, 503, 529]);

  let lastResponse: Response | undefined;
  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      if (attempt > 0) {
        const delay = backoffSchedule[attempt - 1] || 8000;
        console.log(`Retry attempt ${attempt}/${maxRetries} after ${delay}ms...`);
        await new Promise(r => setTimeout(r, delay));
        // Check if aborted during wait
        if (options.signal?.aborted) {
          throw new DOMException('Aborted', 'AbortError');
        }
      }

      const response = await fetch(url, options);

      if (retryStatuses.has(response.status) && attempt < maxRetries) {
        console.log(`Got ${response.status}, will retry...`);
        lastResponse = response;
        continue;
      }

      return response;
    } catch (err: any) {
      if (err.name === 'AbortError') throw err;
      lastError = err;
      if (attempt >= maxRetries) break;
      console.log(`Fetch error on attempt ${attempt + 1}: ${err.message}`);
    }
  }

  // All retries exhausted
  if (lastResponse) return lastResponse;
  throw lastError || new Error('fetchWithRetry: all retries failed');
}
