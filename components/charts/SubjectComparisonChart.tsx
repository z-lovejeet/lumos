'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CustomTooltip } from './CustomTooltip';
import { ChartBar } from '@phosphor-icons/react';

interface SubjectComparisonChartProps {
  data: {
    subject: string;
    percentage: number;
    classAverage?: number;
  }[];
}

export function SubjectComparisonChart({ data }: SubjectComparisonChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <ChartBar className="h-4 w-4 text-primary" weight="duotone" />
            Subject Score Distribution
          </CardTitle>
          <CardDescription className="text-xs">Comparative percentage standing across current subjects</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px] flex items-center justify-center text-xs text-muted-foreground">
          No subject data available.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="clay-surface overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold flex items-center gap-2">
          <ChartBar className="h-4 w-4 text-primary" weight="duotone" />
          Subject Score Distribution
        </CardTitle>
        <CardDescription className="text-xs">Comparative percentage standing across current subjects</CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 15, right: 15, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorBarSubjectClay" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.92} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.55} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" strokeOpacity={0.55} />
              <XAxis
                dataKey="subject"
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => value.length > 9 ? value.substring(0, 8) + '…' : value}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
                tickMargin={8}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
              <Bar
                dataKey="percentage"
                name="Score"
                fill="url(#colorBarSubjectClay)"
                radius={[8, 8, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
