// Stripe integration stub, @stripe/stripe-js is not installed
// When ready to integrate Stripe, install the package and uncomment loadStripe usage
const stripePromise: Promise<null> = Promise.resolve(null);

export { stripePromise };

// Credit package configurations
export const CREDIT_PACKAGES = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 100,
    price: 800, // $8.00 in cents
    stripePriceId: import.meta.env.VITE_STRIPE_PRICE_STARTER || 'price_starter_test',
    popular: false,
  },
  {
    id: 'builder',
    name: 'Builder Pack', 
    credits: 300,
    price: 2000, // $20.00 in cents
    stripePriceId: import.meta.env.VITE_STRIPE_PRICE_BUILDER || 'price_builder_test',
    popular: true,
  },
  {
    id: 'power',
    name: 'Power Pack',
    credits: 1000, 
    price: 5000, // $50.00 in cents
    stripePriceId: import.meta.env.VITE_STRIPE_PRICE_POWER || 'price_power_test',
    popular: false,
  },
  {
    id: 'mega',
    name: 'Mega Pack',
    credits: 3000,
    price: 12000, // $120.00 in cents
    stripePriceId: import.meta.env.VITE_STRIPE_PRICE_MEGA || 'price_mega_test',
    popular: false,
  },
];

// Subscription plan configurations
export const SUBSCRIPTION_PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    credits: 50,
    features: [
      'AI Builder (platform key)',
      '20 builds/day limit',
      'Community support',
    ],
    stripePriceId: null,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 2900, // $29.00 in cents
    credits: 500,
    features: [
      'BYOK option (unlimited AI builds)',
      'Priority dev matching', 
      'Unlimited projects',
      'One-click deploy',
    ],
    stripePriceId: import.meta.env.VITE_STRIPE_PRICE_PRO || 'price_pro_test',
    popular: true,
  },
  {
    id: 'team',
    name: 'Team',
    price: 9900, // $99.00 in cents
    credits: 2000,
    features: [
      'BYOK included',
      'Team workspace (5 seats)',
      'Dedicated dev pool',
      'Priority support',
    ],
    stripePriceId: import.meta.env.VITE_STRIPE_PRICE_TEAM || 'price_team_test',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 0, // Custom pricing
    credits: -1, // Unlimited
    features: [
      'SLA guarantee',
      'Dedicated devs',
      'Custom integrations',
      'On-premise option',
    ],
    stripePriceId: null, // Handled separately
  },
];

// Stripe client-side functions
export const redirectToCheckout = async (_priceId: string, _mode: 'payment' | 'subscription' = 'payment') => {
  throw new Error('Stripe is not configured. Install @stripe/stripe-js to enable payments.');
};

export const createPaymentIntent = async (packageId: string): Promise<string> => {
  const response = await fetch('/api/create-payment-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ packageId }),
  });
  if (!response.ok) throw new Error('Failed to create payment intent');
  const { clientSecret } = await response.json();
  return clientSecret;
};

export const createSubscription = async (planId: string): Promise<void> => {
  const response = await fetch('/api/create-subscription', {
    method: 'POST', 
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ planId }),
  });
  if (!response.ok) throw new Error('Failed to create subscription');
};

// Format price for display
export const formatPrice = (priceInCents: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(priceInCents / 100);
};

// Get package by ID
export const getPackageById = (packageId: string) => {
  return CREDIT_PACKAGES.find(pkg => pkg.id === packageId);
};

// Get plan by ID  
export const getPlanById = (planId: string) => {
  return SUBSCRIPTION_PLANS.find(plan => plan.id === planId);
};
