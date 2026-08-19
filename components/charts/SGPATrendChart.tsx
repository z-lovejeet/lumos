'use client';

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CustomTooltip } from './CustomTooltip';
import { TrendingUp } from 'lucide-react';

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
      <Card className="border border-border/60 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-500" />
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
    <Card className="border border-border/60 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-500" />
            SGPA Trend History
          </CardTitle>
          <CardDescription className="text-xs">Semester-over-semester performance trajectory</CardDescription>
        </div>
        {prediction !== undefined && prediction !== null && (
          <div className="bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            Projected: {prediction.toFixed(2)}
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 15, right: 15, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSgpaV2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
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
                dataKey="sgpa" 
                name="SGPA"
                stroke="#3b82f6" 
                strokeWidth={3} 
                fillOpacity={1}
                fill="url(#colorSgpaV2)"
                activeDot={{ r: 6, fill: "#3b82f6", stroke: "var(--background)", strokeWidth: 3 }} 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
