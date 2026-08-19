'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CustomTooltip } from './CustomTooltip';
import { PieChart as PieIcon } from 'lucide-react';

interface GradeDistributionPieProps {
  data: {
    grade: string;
    count: number;
    color?: string;
  }[];
}

const GRADE_COLORS: Record<string, string> = {
  'O': '#10b981',   // emerald-500
  'A+': '#0ea5e9',  // sky-500
  'A': '#3b82f6',   // blue-500
  'B+': '#8b5cf6',  // violet-500
  'B': '#d946ef',   // fuchsia-500
  'C': '#f59e0b',   // amber-500
  'F': '#ef4444',   // red-500
  'N/A': '#94a3b8'  // slate-400
};

const DEFAULT_PALETTE = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'];

export function GradeDistributionPie({ data }: GradeDistributionPieProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="border border-border/60 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <PieIcon className="h-4 w-4 text-emerald-500" />
            Grade Distribution
          </CardTitle>
          <CardDescription className="text-xs">Breakdown of achieved and projected grades</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px] flex items-center justify-center text-xs text-muted-foreground">
          No grade distribution data available yet.
        </CardContent>
      </Card>
    );
  }

  const totalGrades = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <Card className="border border-border/60 shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <PieIcon className="h-4 w-4 text-emerald-500" />
            Grade Distribution
          </CardTitle>
          <CardDescription className="text-xs">Breakdown of achieved and projected grades</CardDescription>
        </div>
        <div className="text-xs font-semibold text-muted-foreground">
          {totalGrades} Course{totalGrades !== 1 ? 's' : ''}
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="45%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey="count"
                nameKey="grade"
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color || GRADE_COLORS[entry.grade] || DEFAULT_PALETTE[index % DEFAULT_PALETTE.length]} 
                    stroke="var(--background)"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle"
                wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} 
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
