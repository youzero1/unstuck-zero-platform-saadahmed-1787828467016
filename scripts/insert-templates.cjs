const fs = require('fs');
const path = require('path');

const SUPABASE_URL = 'https://gvfmzkqauusmunclnxur.supabase.co';
const SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd2Zm16a3FhdXVzbXVuY2xueHVyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTU1NTUxNiwiZXhwIjoyMDg3MTMxNTE2fQ.Qjds2crgvKkXsltgZRRufZ8Mrj4F4PGDQI3BrsT94-A';

const templatesDir = path.join(__dirname, 'templates');

const templates = [
  {
    name: 'Analytics Dashboard',
    description: 'Enterprise analytics with live charts, data tables, KPI cards, and dark glass UI. Collapsible sidebar, activity feed, and pagination.',
    category: 'SaaS',
    tags: ['dashboard', 'analytics', 'dark-theme', 'charts', 'data-table'],
    file: 'analytics-dashboard.html',
    thumbnail_colors: ['#09090B', '#111113', '#3B82F6'],
    icon: 'dashboard',
    featured: true,
  },
  {
    name: 'Startup Landing',
    description: 'Modern startup landing page with sticky navbar, hero section, feature grid, bento layout, pricing toggle, testimonials, and scroll animations.',
    category: 'Marketing',
    tags: ['landing', 'startup', 'pricing', 'testimonials', 'scroll-animations'],
    file: 'startup-landing.html',
    thumbnail_colors: ['#FFFFFF', '#F9FAFB', '#6366F1'],
    icon: 'landing',
    featured: true,
  },
  {
    name: 'Luxury E-Commerce',
    description: 'Minimal editorial e-commerce with product grid, slide-out cart, quick-add, filter pills, and localStorage cart persistence.',
    category: 'E-Commerce',
    tags: ['ecommerce', 'store', 'cart', 'minimal', 'luxury'],
    file: 'luxury-ecommerce.html',
    thumbnail_colors: ['#FAFAF8', '#E8E6E3', '#111111'],
    icon: 'store',
    featured: true,
  },
  {
    name: 'Creative Portfolio',
    description: 'Dark portfolio with massive typography, project case studies, grain texture overlay, scroll fade-in animations, and contact section.',
    category: 'Personal',
    tags: ['portfolio', 'dark-theme', 'typography', 'creative', 'minimal'],
    file: 'creative-portfolio.html',
    thumbnail_colors: ['#0A0A0A', '#1A1A1A', '#E5E5E5'],
    icon: 'portfolio',
    featured: false,
  },
  {
    name: 'AI Product',
    description: 'AI/ML product landing with gradient accents, syntax-highlighted code block, animated metrics, bento grid, live demo section, and pricing.',
    category: 'SaaS',
    tags: ['ai', 'product', 'dark-theme', 'gradients', 'code', 'pricing'],
    file: 'ai-product.html',
    thumbnail_colors: ['#000000', '#0A0A0F', '#8B5CF6'],
    icon: 'landing',
    featured: true,
  },
  {
    name: 'Restaurant',
    description: 'Moody fine dining site with serif typography, dotted-line menu, reservation form, gallery grid, warm amber accents, and grain texture.',
    category: 'Marketing',
    tags: ['restaurant', 'food', 'dark-theme', 'serif', 'reservation'],
    file: 'restaurant.html',
    thumbnail_colors: ['#0C0A09', '#1C1917', '#B45309'],
    icon: 'restaurant',
    featured: false,
  },
];

async function main() {
  // First delete existing templates
  const delRes = await fetch(`${SUPABASE_URL}/rest/v1/templates?id=not.is.null`, {
    method: 'DELETE',
    headers: {
      'apikey': SERVICE_KEY,
      'Authorization': `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal',
    },
  });
  console.log('Deleted existing:', delRes.status);

  for (const t of templates) {
    const html = fs.readFileSync(path.join(templatesDir, t.file), 'utf-8');
    const body = {
      name: t.name,
      description: t.description,
      category: t.category,
      tags: t.tags,
      files: { 'index.html': html },
      thumbnail_colors: t.thumbnail_colors,
      icon: t.icon,
      featured: t.featured,
    };

    const res = await fetch(`${SUPABASE_URL}/rest/v1/templates`, {
      method: 'POST',
      headers: {
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const data = await res.json();
      console.log(`✅ ${t.name} → ${data[0].id}`);
    } else {
      const err = await res.text();
      console.error(`❌ ${t.name}: ${res.status} ${err}`);
    }
  }
}

main().catch(console.error);
