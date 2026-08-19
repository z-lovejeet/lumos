'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { SubjectAttendanceMetrics } from '@/lib/calculations/attendance'
import { 
  Check, 
  X, 
  ShieldCheck, 
  AlertTriangle, 
  AlertOctagon, 
  Plus, 
  Minus,
  Sliders,
  Sparkles
} from 'lucide-react'

interface SubjectAttendanceCardProps {
  subjectId: string
  subjectCode: string
  subjectName: string
  credits: number
  metrics: SubjectAttendanceMetrics
  onQuickLog: (subjectId: string, type: 'attended' | 'missed') => void
  onOpenSimulator: (subjectId: string) => void
  isUpdating?: boolean
}

export function SubjectAttendanceCard({
  subjectId,
  subjectCode,
  subjectName,
  credits,
  metrics,
  onQuickLog,
  onOpenSimulator,
  isUpdating = false
}: SubjectAttendanceCardProps) {
  const isSafe = metrics.status === 'safe'
  const isWarning = metrics.status === 'warning'
  const isDanger = metrics.status === 'danger' || metrics.status === 'critical'

  return (
    <Card className="relative overflow-hidden border bg-card/80 hover:bg-card hover:border-primary/30 transition-all duration-200 shadow-sm flex flex-col justify-between">
      <div>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base text-foreground tracking-tight">
                  {subjectCode}
                </span>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-semibold">
                  {credits} cr
                </Badge>
              </div>
              <CardDescription className="text-xs text-muted-foreground line-clamp-1 mt-0.5 font-normal">
                {subjectName}
              </CardDescription>
            </div>

            {/* Attendance % & Status Badge */}
            <div className="text-right shrink-0">
              <Badge 
                variant="outline" 
                className={`text-sm font-extrabold px-2.5 py-1 shadow-xs ${
                  isDanger 
                    ? 'bg-destructive/10 text-destructive border-destructive/30' 
                    : isWarning 
                    ? 'bg-amber-500/10 text-amber-600 border-amber-500/30' 
                    : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                }`}
              >
                {metrics.currentPercentage.toFixed(1)}%
              </Badge>
              <span className="text-[10px] text-muted-foreground block mt-0.5 font-medium">
                {metrics.attended} / {metrics.delivered} classes
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3.5 pt-0">
          {/* Progress bar */}
          <div className="space-y-1">
            <Progress 
              value={Math.min(100, metrics.currentPercentage)} 
              className={`h-2 rounded-full ${
                isDanger ? '[&>div]:bg-destructive' : isWarning ? '[&>div]:bg-amber-500' : '[&>div]:bg-emerald-500'
              }`}
            />
            <div className="flex justify-between items-center text-[10px] text-muted-foreground">
              <span>0%</span>
              <span className="font-semibold text-foreground">75% Cutoff</span>
              <span>100%</span>
            </div>
          </div>

          {/* Safe Bunk or Recovery Callout */}
          {metrics.currentPercentage >= 75 ? (
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span className="text-[11px] font-semibold">
                  You can safely miss <strong>{metrics.safeMissable}</strong> upcoming {metrics.safeMissable === 1 ? 'class' : 'classes'}
                </span>
              </div>
              <Badge variant="outline" className="text-[9px] px-1 py-0 bg-emerald-500/20 text-emerald-600 border-emerald-500/40 font-bold shrink-0">
                Safe Buffer
              </Badge>
            </div>
          ) : (
            <div className="p-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <AlertOctagon className="h-4 w-4 shrink-0" />
                <span className="text-[11px] font-semibold">
                  Attend next <strong>{metrics.needToAttend}</strong> consecutive {metrics.needToAttend === 1 ? 'class' : 'classes'} to reach 75%
                </span>
              </div>
              <Badge variant="outline" className="text-[9px] px-1 py-0 bg-destructive/20 text-destructive border-destructive/40 font-bold shrink-0">
                Recovery Needed
              </Badge>
            </div>
          )}
        </CardContent>
      </div>

      {/* Quick Action Footer */}
      <div className="p-3 pt-0 border-t border-border/40 grid grid-cols-3 gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={isUpdating}
          onClick={() => onQuickLog(subjectId, 'attended')}
          className="text-xs h-8 px-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/30 font-semibold"
        >
          <Check className="h-3.5 w-3.5 mr-1" />
          +1 Present
        </Button>

        <Button
          size="sm"
          variant="outline"
          disabled={isUpdating}
          onClick={() => onQuickLog(subjectId, 'missed')}
          className="text-xs h-8 px-2 text-destructive hover:bg-destructive/10 hover:border-destructive/30 font-semibold"
        >
          <X className="h-3.5 w-3.5 mr-1" />
          +1 Absent
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={() => onOpenSimulator(subjectId)}
          className="text-xs h-8 px-2 text-muted-foreground hover:text-foreground font-medium"
        >
          <Sliders className="h-3.5 w-3.5 mr-1" />
          Simulate
        </Button>
      </div>
    </Card>
  )
}
