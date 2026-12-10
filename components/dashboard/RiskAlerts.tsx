import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Info, Warning, XCircle } from '@phosphor-icons/react/ssr';
import { cn } from '@/lib/utils';
import { HealthAnalysis } from '@/lib/analysis/semester-health';

export function RiskAlerts({ health }: { health: HealthAnalysis }) {
  if (!health) return null;

  const { status, riskFactors, recommendations, insights } = health;

  let statusColor = '';
  let StatusIcon = Info;

  switch (status) {
    case 'Excellent':
      statusColor = 'text-primary border-primary/30';
      StatusIcon = CheckCircle;
      break;
    case 'Good':
      statusColor = 'text-info border-info/30';
      StatusIcon = Info;
      break;
    case 'Warning':
      statusColor = 'text-warning border-warning/35';
      StatusIcon = Warning;
      break;
    case 'Critical':
      statusColor = 'text-destructive border-destructive/35';
      StatusIcon = XCircle;
      break;
  }

  return (
    <Card className={cn('border', statusColor)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <StatusIcon weight="duotone" className="size-5" />
          Semester health: {status}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {riskFactors.length > 0 && (
          <div className="clay-well rounded-2xl p-4">
            <h4 className="font-semibold text-sm mb-2 text-destructive">Risk factors</h4>
            <ul className="space-y-1.5">
              {riskFactors.map((risk, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span className="text-destructive mt-0.5">•</span>
                  <span className="text-foreground">{risk}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="clay-well rounded-2xl p-4">
            <h4 className="font-semibold text-sm mb-2 text-warning">Recommendations</h4>
            <ul className="space-y-1.5">
              {recommendations.map((rec, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span className="text-warning mt-0.5">•</span>
                  <span className="text-foreground">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {insights.length > 0 && (
          <div className="clay-well rounded-2xl p-4">
            <h4 className="font-semibold text-sm mb-2 text-info">Insights</h4>
            <ul className="space-y-1.5">
              {insights.map((insight, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span className="text-info mt-0.5">•</span>
                  <span className="text-foreground">{insight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
