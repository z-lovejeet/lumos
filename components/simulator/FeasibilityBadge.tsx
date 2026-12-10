import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, WarningCircle } from '@phosphor-icons/react/ssr';

interface FeasibilityBadgeProps {
  isFeasible: boolean;
  requiredScoreFraction?: number; // 0 to 1+
}

export function FeasibilityBadge({ isFeasible, requiredScoreFraction }: FeasibilityBadgeProps) {
  if (!isFeasible) {
    return (
      <Badge variant="destructive" className="inline-flex items-center gap-1.5">
        <XCircle className="h-3.5 w-3.5" weight="fill" />
        <span>Not Feasible</span>
      </Badge>
    );
  }

  // If feasible, check how hard it is
  if (requiredScoreFraction !== undefined) {
    if (requiredScoreFraction > 0.9) {
      return (
        <Badge variant="outline" className="inline-flex items-center gap-1.5 bg-secondary-accent/12 text-secondary-accent border-secondary-accent/25 tabular-nums">
          <WarningCircle className="h-3.5 w-3.5" weight="fill" />
          <span>Very Hard ({(requiredScoreFraction * 100).toFixed(0)}%)</span>
        </Badge>
      );
    } else if (requiredScoreFraction > 0.75) {
      return (
        <Badge variant="outline" className="inline-flex items-center gap-1.5 bg-primary/10 text-primary border-primary/20 tabular-nums">
          <WarningCircle className="h-3.5 w-3.5" />
          <span>Challenging ({(requiredScoreFraction * 100).toFixed(0)}%)</span>
        </Badge>
      );
    }
  }

  return (
    <Badge variant="default" className="inline-flex items-center gap-1.5">
      <CheckCircle className="h-3.5 w-3.5" weight="fill" />
      <span>Feasible</span>
    </Badge>
  );
}
