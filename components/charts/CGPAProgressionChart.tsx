'use client';

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CustomTooltip } from './CustomTooltip';
import { Medal } from '@phosphor-icons/react';

interface CGPAProgressionChartProps {
  data: {
    semester: string;
    cgpa: number;
  }[];
}

export function CGPAProgressionChart({ data }: CGPAProgressionChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Medal className="h-4 w-4 text-secondary-accent" weight="duotone" />
            Cumulative CGPA Growth
          </CardTitle>
          <CardDescription className="text-xs">Degree-wide cumulative GPA progression</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px] flex items-center justify-center text-xs text-muted-foreground">
          No CGPA progression data available yet.
        </CardContent>
      </Card>
    );
  }

  const latestCgpa = data[data.length - 1]?.cgpa;

  return (
    <Card className="clay-surface overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Medal className="h-4 w-4 text-secondary-accent" weight="duotone" />
            Cumulative CGPA Growth
          </CardTitle>
          <CardDescription className="text-xs">Degree-wide cumulative GPA progression</CardDescription>
        </div>
        {latestCgpa !== undefined && (
          <div className="bg-secondary-accent/12 border border-secondary-accent/25 text-secondary-accent px-3 py-1 rounded-full text-xs font-mono font-semibold tabular-nums shrink-0">
            Current: {latestCgpa.toFixed(2)}
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 15, right: 15, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCgpaClay" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" strokeOpacity={0.55} />
              <XAxis
                dataKey="semester"
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={[0, 10]}
                tickFormatter={(value) => value.toFixed(1)}
                tickMargin={8}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="cgpa"
                name="CGPA"
                stroke="var(--chart-2)"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorCgpaClay)"
                activeDot={{ r: 5.5, fill: 'var(--chart-2)', stroke: 'var(--card)', strokeWidth: 2.5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
