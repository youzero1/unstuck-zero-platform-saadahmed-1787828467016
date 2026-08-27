import posthog from 'posthog-js';

const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY || '';

let initialized = false;

// SSR guard: posthog-js touches window at init time; only run in the browser.
if (POSTHOG_KEY && typeof window !== 'undefined') {
  posthog.init(POSTHOG_KEY, {
    api_host: 'https://us.i.posthog.com',
    autocapture: false,
    capture_pageview: false,
  });
  initialized = true;
}

export function trackEvent(name: string, properties?: Record<string, any>) {
  if (!initialized) return;
  posthog.capture(name, properties);
}

export function identifyUser(userId: string, traits?: Record<string, any>) {
  if (!initialized) return;
  posthog.identify(userId, traits);
}

export function resetUser() {
  if (!initialized) return;
  posthog.reset();
}
