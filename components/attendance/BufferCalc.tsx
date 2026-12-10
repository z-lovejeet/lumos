import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Warning, CheckCircle, ShieldWarning } from '@phosphor-icons/react/ssr';

interface BufferCalcProps {
  canMiss: number;
  needToAttend: number;
  status: 'safe' | 'danger' | 'critical';
}

export function BufferCalc({ canMiss, needToAttend, status }: BufferCalcProps) {
  let icon = <CheckCircle className="h-5 w-5 text-primary" weight="fill" />;
  let color = "text-primary";

  if (status === 'danger') {
    icon = <Warning className="h-5 w-5 text-secondary-accent" weight="fill" />;
    color = "text-secondary-accent";
  } else if (status === 'critical') {
    icon = <ShieldWarning className="h-5 w-5 text-destructive" weight="fill" />;
    color = "text-destructive";
  }

  return (
    <Card className="clay-surface">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
          <span>Attendance Buffer</span>
          {icon}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-1">
          {status === 'critical' ? (
            <>
              <span className="text-2xl font-bold text-destructive tabular-nums">
                Must attend {needToAttend}
              </span>
              <span className="text-xs text-muted-foreground">
                consecutive classes to reach 75%
              </span>
            </>
          ) : (
            <>
              <span className={`text-2xl font-bold tabular-nums ${color}`}>
                Can miss {canMiss}
              </span>
              <span className="text-xs text-muted-foreground">
                more classes and stay above 75%
              </span>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
