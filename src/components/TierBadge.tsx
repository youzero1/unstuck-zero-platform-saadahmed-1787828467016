import { type DevTier, TIER_LABELS } from '@/lib/pricing';
import { PixelLightning, PixelStar } from './PixelIcons';

const TIER_STYLES: Record<DevTier, { bg: string; text: string; border: string; glow: string }> = {
  verified: { bg: 'bg-zinc-500/10', text: 'text-zinc-400', border: 'border-zinc-500/30', glow: '' },
  expert: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30', glow: 'shadow-[0_0_8px_rgba(59,130,246,0.15)]' },
  elite: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30', glow: 'shadow-[0_0_12px_rgba(245,158,11,0.2)]' },
};

interface Props {
  tier: DevTier;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export default function TierBadge({ tier, size = 'sm', showLabel = true }: Props) {
  const s = TIER_STYLES[tier];
  const iconSize = size === 'lg' ? 14 : size === 'md' ? 12 : 10;
  const textSize = size === 'lg' ? 'text-sm' : size === 'md' ? 'text-xs' : 'text-[10px]';
  const px = size === 'lg' ? 'px-3 py-1.5' : size === 'md' ? 'px-2.5 py-1' : 'px-2 py-0.5';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-bold ${s.bg} ${s.text} ${s.border} ${s.glow} ${px} ${textSize}`}>
      {tier === 'elite' ? <PixelStar size={iconSize} /> : <PixelLightning size={iconSize} />}
      {showLabel && TIER_LABELS[tier]}
    </span>
  );
}
