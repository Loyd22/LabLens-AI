import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import type { Comparison } from '@/contracts/reports';

const directions = {
  INCREASED: { label: 'Increased', icon: TrendingUp },
  DECREASED: { label: 'Decreased', icon: TrendingDown },
  UNCHANGED: { label: 'Unchanged', icon: Minus },
};

export default function BiomarkerChange({ comparison }: { comparison: Comparison }) {
  const { direction, changePercent: percent } = comparison;
  if (!direction) return null;
  const { icon: Icon, label } = directions[direction];

  return (
    <span className="change-direction numeric">
      <Icon aria-hidden="true" />
      <span>{label}{percent != null && ` ${percent > 0 ? '+' : ''}${percent.toFixed(1)}%`}</span>
    </span>
  );
}
