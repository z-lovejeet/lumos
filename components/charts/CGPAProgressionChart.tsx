'use client';

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CustomTooltip } from './CustomTooltip';
import { Award } from 'lucide-react';

interface CGPAProgressionChartProps {
  data: {
    semester: string;
    cgpa: number;
  }[];
}

export function CGPAProgressionChart({ data }: CGPAProgressionChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="border border-border/60 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Award className="h-4 w-4 text-violet-500" />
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
    <Card className="border border-border/60 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Award className="h-4 w-4 text-violet-500" />
            Cumulative CGPA Growth
          </CardTitle>
          <CardDescription className="text-xs">Degree-wide cumulative GPA progression</CardDescription>
        </div>
        {latestCgpa !== undefined && (
          <div className="bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            Current: {latestCgpa.toFixed(2)}
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 15, right: 15, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCgpaV2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" strokeOpacity={0.5} />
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
                stroke="#8b5cf6" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorCgpaV2)" 
                activeDot={{ r: 6, fill: "#8b5cf6", stroke: "var(--background)", strokeWidth: 3 }} 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
