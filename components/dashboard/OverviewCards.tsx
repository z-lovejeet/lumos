import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BookOpen,
  CalendarCheck,
  Heartbeat,
  Medal,
  Target,
  TrendUp,
  WarningCircle,
} from '@phosphor-icons/react/ssr';
import { cn } from '@/lib/utils';
import { StaggerContainer } from '@/components/motion/StaggerContainer';
import { AnimatedCard } from '@/components/motion/AnimatedCard';
import { NumberCounter } from '@/components/motion/NumberCounter';

export interface DashboardMetrics {
  currentSgpa: number;
  predictedSgpa: number;
  cgpa: number;
  creditsCompleted: number;
  attendancePercentage: number;
  weakestSubject: string;
  strongestSubject: string;
  isCgpaSaved?: boolean;
  isSgpaSaved?: boolean;
}

export function OverviewCards({ metrics }: { metrics: DashboardMetrics }) {
  const cards = [
    {
      title: 'Current SGPA',
      value: metrics.currentSgpa,
      isNumber: true,
      decimals: 2,
      description: metrics.isSgpaSaved ? 'Saved to profile' : 'Calculated from entered marks',
      icon: Heartbeat,
      tone: 'text-primary',
    },
    {
      title: 'Predicted SGPA',
      value: metrics.predictedSgpa,
      isNumber: true,
      decimals: 2,
      description: 'Based on current trajectory',
      icon: TrendUp,
      tone: metrics.predictedSgpa >= metrics.currentSgpa ? 'text-primary' : 'text-warning',
    },
    {
      title: 'CGPA',
      value: metrics.cgpa,
      isNumber: true,
      decimals: 2,
      description: metrics.isCgpaSaved ? 'Saved to profile' : 'Cumulative across semesters',
      icon: Medal,
      tone: 'text-primary',
    },
    {
      title: 'Credits completed',
      value: metrics.creditsCompleted,
      isNumber: true,
      description: 'Total earned credits',
      icon: Target,
      tone: 'text-info',
    },
    {
      title: 'Attendance',
      value: metrics.attendancePercentage,
      isNumber: true,
      decimals: 1,
      suffix: '%',
      description: 'Overall attendance rate',
      icon: CalendarCheck,
      tone: metrics.attendancePercentage < 75 ? 'text-destructive' : 'text-primary',
    },
    {
      title: 'Strongest subject',
      value: metrics.strongestSubject || 'N/A',
      isString: true,
      description: 'Highest predicted grade',
      icon: BookOpen,
      tone: 'text-primary',
    },
    {
      title: 'Weakest subject',
      value: metrics.weakestSubject || 'N/A',
      isString: true,
      description: 'Needs focused review',
      icon: WarningCircle,
      tone: 'text-warning',
    },
  ];

  return (
    <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {cards.map((card, idx) => (
        <AnimatedCard key={idx} className="h-full">
          <Card className="clay-surface-interactive h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-semibold text-muted-foreground">
                {card.title}
              </CardTitle>
              <span className="clay-well flex size-9 items-center justify-center rounded-xl">
                <card.icon weight="duotone" className={cn('size-4', card.tone)} />
              </span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                {card.isNumber ? (
                  <NumberCounter
                    value={card.value as number}
                    decimals={card.decimals}
                    suffix={card.suffix}
                  />
                ) : (
                  <span className="truncate block">{card.value}</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                {card.description}
              </p>
            </CardContent>
          </Card>
        </AnimatedCard>
      ))}
    </StaggerContainer>
  );
}
