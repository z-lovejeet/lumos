import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, ArrowUpRight, ArrowDownRight } from '@phosphor-icons/react/ssr';

interface SimulatedSGPACardProps {
  originalSgpa: number;
  simulatedSgpa: number;
}

export function SimulatedSGPACard({ originalSgpa, simulatedSgpa }: SimulatedSGPACardProps) {
  const diff = simulatedSgpa - originalSgpa;
  const isPositive = diff > 0;
  const isNegative = diff < 0;
  const isNeutral = diff === 0;

  return (
    <Card className="clay-surface border-primary/25">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Simulated SGPA</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-4 tabular-nums">
          <div className="text-5xl font-bold text-primary">{simulatedSgpa.toFixed(2)}</div>

          <div className="flex items-center gap-2 mb-1">
            <span className="text-muted-foreground line-through opacity-70 text-lg">
              {originalSgpa.toFixed(2)}
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />

            {isPositive && (
              <span className="flex items-center text-primary font-semibold">
                <ArrowUpRight className="h-4 w-4 mr-1" weight="bold" />
                +{diff.toFixed(2)}
              </span>
            )}

            {isNegative && (
              <span className="flex items-center text-destructive font-semibold">
                <ArrowDownRight className="h-4 w-4 mr-1" weight="bold" />
                {diff.toFixed(2)}
              </span>
            )}

            {isNeutral && (
              <span className="text-muted-foreground font-medium">
                No change
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
