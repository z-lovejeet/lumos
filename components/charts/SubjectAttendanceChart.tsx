'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, ReferenceLine, Cell, CartesianGrid } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CustomTooltip } from './CustomTooltip';
import { CalendarBlank } from '@phosphor-icons/react';

interface SubjectAttendanceChartProps {
  data: {
    subject: string;
    percentage: number;
    attended: number;
    conducted: number;
  }[];
}

export function SubjectAttendanceChart({ data }: SubjectAttendanceChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <CalendarBlank className="h-4 w-4 text-primary" weight="duotone" />
            Subject Attendance Overview
          </CardTitle>
          <CardDescription className="text-xs">Current attendance percentage across all enrolled courses</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px] flex items-center justify-center text-xs text-muted-foreground">
          No attendance records available.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="clay-surface overflow-hidden">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <CalendarBlank className="h-4 w-4 text-primary" weight="duotone" />
            Subject Attendance Overview
          </CardTitle>
          <CardDescription className="text-xs">Attendance rate with 75% minimum threshold</CardDescription>
        </div>
        <div className="flex items-center gap-3 text-xs shrink-0">
          <span className="flex items-center gap-1.5 text-primary font-semibold">
            <span className="w-2 h-2 rounded-full bg-primary inline-block" /> Safe (≥75%)
          </span>
          <span className="flex items-center gap-1.5 text-destructive font-semibold">
            <span className="w-2 h-2 rounded-full bg-destructive inline-block" /> Risk (&lt;75%)
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 15, right: 15, left: -25, bottom: 0 }}>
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
                tickFormatter={(value) => `${value}%`}
                domain={[0, 100]}
                tickMargin={8}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
              <ReferenceLine
                y={75}
                stroke="var(--destructive)"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{ value: '75% Cutoff', fill: 'var(--destructive)', fontSize: 10, position: 'right' }}
              />
              <Bar dataKey="percentage" name="Attendance" radius={[8, 8, 0, 0]} maxBarSize={44}>
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.percentage >= 75 ? 'var(--chart-1)' : 'var(--destructive)'}
                    fillOpacity={0.86}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
