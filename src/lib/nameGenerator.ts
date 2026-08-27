// Cool auto-generated project names for SUMMON deploys
// Two-word format: adjective-noun, slug-safe

const adjectives = [
  'neon', 'pixel', 'cosmic', 'velvet', 'turbo', 'hyper', 'cyber', 'retro',
  'nova', 'zen', 'flux', 'pulse', 'echo', 'drift', 'blaze', 'vapor',
  'prism', 'lunar', 'solar', 'sonic', 'frost', 'ember', 'onyx', 'jade',
  'ruby', 'iron', 'vivid', 'swift', 'bold', 'crisp', 'stark', 'steel',
  'azure', 'coral', 'amber', 'ivory', 'slate', 'storm', 'spark', 'glow',
  'dark', 'nite', 'dawn', 'dusk', 'wild', 'keen', 'pure', 'apex',
  'mint', 'sage',
];

const nouns = [
  'app', 'hub', 'lab', 'kit', 'forge', 'deck', 'nest', 'core', 'base',
  'vault', 'dock', 'grid', 'flow', 'hive', 'node', 'link', 'wave',
  'loop', 'dash', 'lens', 'port', 'gate', 'edge', 'beam', 'bolt',
  'cast', 'sync', 'zone', 'rack', 'cube', 'orb', 'arc', 'pod',
  'tap', 'rig', 'bay', 'den', 'pad', 'box', 'log', 'map',
  'pen', 'pin', 'run', 'set', 'tag', 'view', 'web', 'stack',
  'ship', 'craft',
];

export function generateCoolName(): string {
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  return `${adj}-${noun}`;
}

export function generateUniqueSubdomain(existingSubdomains: string[]): string {
  const existing = new Set(existingSubdomains);
  let attempts = 0;
  while (attempts < 100) {
    const name = generateCoolName();
    if (!existing.has(name)) return name;
    attempts++;
  }
  // Fallback: append random digits
  const name = generateCoolName();
  return `${name}-${Math.floor(Math.random() * 900 + 100)}`;
}
