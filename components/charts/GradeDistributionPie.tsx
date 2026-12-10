'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CustomTooltip } from './CustomTooltip';
import { ChartPieSlice } from '@phosphor-icons/react';

interface GradeDistributionPieProps {
  data: {
    grade: string;
    count: number;
    color?: string;
  }[];
}

const GRADE_COLORS: Record<string, string> = {
  'O': 'var(--chart-1)',
  'A+': '#568B78',
  'A': 'var(--chart-5)',
  'B+': 'var(--chart-3)',
  'B': 'var(--chart-2)',
  'C': '#B58463',
  'F': 'var(--destructive)',
  'N/A': 'var(--muted-foreground)'
};

const DEFAULT_PALETTE = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];

export function GradeDistributionPie({ data }: GradeDistributionPieProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <ChartPieSlice className="h-4 w-4 text-primary" weight="duotone" />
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
    <Card className="clay-surface overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <ChartPieSlice className="h-4 w-4 text-primary" weight="duotone" />
            Grade Distribution
          </CardTitle>
          <CardDescription className="text-xs">Breakdown of achieved and projected grades</CardDescription>
        </div>
        <div className="text-xs font-mono font-semibold tabular-nums text-muted-foreground shrink-0">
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
                innerRadius={56}
                outerRadius={82}
                paddingAngle={4}
                dataKey="count"
                nameKey="grade"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color || GRADE_COLORS[entry.grade] || DEFAULT_PALETTE[index % DEFAULT_PALETTE.length]}
                    stroke="var(--card)"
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
