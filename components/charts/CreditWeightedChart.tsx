'use client';

import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CustomTooltip } from './CustomTooltip';
import { Layers } from 'lucide-react';

interface CreditWeightedChartProps {
  data: {
    subject: string;
    credits: number;
    percentage: number;
  }[];
}

export function CreditWeightedChart({ data }: CreditWeightedChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="border border-border/60 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Layers className="h-4 w-4 text-violet-500" />
            Credit Weight vs Performance
          </CardTitle>
          <CardDescription className="text-xs">Bubble size represents credit impact on final SGPA</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px] flex items-center justify-center text-xs text-muted-foreground">
          No credit-weighted data available.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border/60 shadow-sm overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold flex items-center gap-2">
          <Layers className="h-4 w-4 text-violet-500" />
          Credit Weight vs Performance Impact
        </CardTitle>
        <CardDescription className="text-xs">
          Bubble size indicates course credit weighting (larger bubbles have higher mathematical impact on SGPA)
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 10, left: -25 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" strokeOpacity={0.5} />
              <XAxis 
                type="category" 
                dataKey="subject" 
                name="Subject" 
                stroke="var(--muted-foreground)" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
                tickMargin={8}
                tickFormatter={(value) => value?.length > 8 ? value.substring(0, 8) + '…' : value || ''}
              />
              <YAxis 
                type="number" 
                dataKey="percentage" 
                name="Performance" 
                domain={[0, 100]} 
                stroke="var(--muted-foreground)" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
                tickMargin={8}
                tickFormatter={(value) => `${value}%`}
              />
              <ZAxis 
                type="number" 
                dataKey="credits" 
                name="Credits" 
                range={[250, 1200]} 
              />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
              <Scatter 
                name="Courses" 
                data={data} 
                fill="#8b5cf6" 
                fillOpacity={0.8}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
