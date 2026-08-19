'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, ReferenceLine, Cell, CartesianGrid } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CustomTooltip } from './CustomTooltip';
import { CalendarDays } from 'lucide-react';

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
      <Card className="border border-border/60 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-emerald-500" />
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
    <Card className="border border-border/60 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-emerald-500" />
            Subject Attendance Overview
          </CardTitle>
          <CardDescription className="text-xs">Attendance rate with statutory 75% minimum threshold</CardDescription>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 text-emerald-500 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Safe (≥75%)
          </span>
          <span className="flex items-center gap-1 text-destructive font-semibold">
            <span className="w-2 h-2 rounded-full bg-destructive inline-block" /> Danger (&lt;75%)
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 15, right: 15, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" strokeOpacity={0.5} />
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
                stroke="#ef4444" 
                strokeDasharray="4 4" 
                strokeWidth={1.5}
                label={{ value: '75% Cutoff', fill: '#ef4444', fontSize: 10, position: 'right' }} 
              />
              <Bar dataKey="percentage" name="Attendance" radius={[6, 6, 0, 0]} maxBarSize={45}>
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.percentage >= 75 ? '#10b981' : '#ef4444'} 
                    fillOpacity={0.85}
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
