'use client';

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CustomTooltip } from './CustomTooltip';
import { TrendUp } from '@phosphor-icons/react';

interface SGPATrendChartProps {
  data: {
    semester: string;
    sgpa: number;
  }[];
  prediction?: number | null;
}

export function SGPATrendChart({ data, prediction }: SGPATrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <TrendUp className="h-4 w-4 text-primary" weight="duotone" />
            SGPA Trend History
          </CardTitle>
          <CardDescription className="text-xs">Semester-over-semester performance trajectory</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px] flex items-center justify-center text-xs text-muted-foreground">
          No semester history available yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="clay-surface overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <TrendUp className="h-4 w-4 text-primary" weight="duotone" />
            SGPA Trend History
          </CardTitle>
          <CardDescription className="text-xs">Semester-over-semester performance trajectory</CardDescription>
        </div>
        {prediction !== undefined && prediction !== null && (
          <div className="bg-primary/10 border border-primary/20 text-primary px-3 py-1 rounded-full text-xs font-mono font-semibold tabular-nums shrink-0">
            Projected: {prediction.toFixed(2)}
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 15, right: 15, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSgpaClay" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.38} />
                  <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0.0} />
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
                dataKey="sgpa"
                name="SGPA"
                stroke="var(--chart-1)"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorSgpaClay)"
                activeDot={{ r: 5.5, fill: 'var(--chart-1)', stroke: 'var(--card)', strokeWidth: 2.5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
