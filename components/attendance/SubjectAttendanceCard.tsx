'use client'

import { Card, CardContent, CardHeader, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { SubjectAttendanceMetrics } from '@/lib/calculations/attendance'
import {
  Check,
  X,
  ShieldCheck,
  ShieldWarning,
  Sliders,
} from '@phosphor-icons/react'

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
  const isWarning = metrics.status === 'warning'
  const isDanger = metrics.status === 'danger' || metrics.status === 'critical'

  return (
    <Card className="clay-surface-interactive flex flex-col justify-between">
      <div>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm text-foreground tracking-tight">
                  {subjectCode}
                </span>
                <Badge variant="outline" className="text-[11px] font-semibold tabular-nums">
                  {credits} cr
                </Badge>
              </div>
              <CardDescription className="text-xs text-muted-foreground line-clamp-1 mt-1 font-normal">
                {subjectName}
              </CardDescription>
            </div>

            {/* Attendance % & Status Badge */}
            <div className="text-right shrink-0">
              <Badge
                variant="outline"
                className={`text-sm font-bold px-2.5 py-0.5 tabular-nums ${
                  isDanger
                    ? 'bg-destructive/10 text-destructive border-destructive/25'
                    : isWarning
                    ? 'bg-secondary-accent/12 text-secondary-accent border-secondary-accent/30'
                    : 'bg-primary/10 text-primary border-primary/25'
                }`}
              >
                {metrics.currentPercentage.toFixed(1)}%
              </Badge>
              <span className="text-[11px] text-muted-foreground block mt-1 font-medium tabular-nums">
                {metrics.attended} / {metrics.delivered} classes
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3.5 pt-0">
          {/* Progress bar */}
          <div className="space-y-1.5">
            <Progress
              value={Math.min(100, metrics.currentPercentage)}
              className={`h-2 rounded-full ${
                isDanger
                  ? '[&_[data-slot=progress-indicator]]:bg-destructive'
                  : isWarning
                  ? '[&_[data-slot=progress-indicator]]:bg-secondary-accent'
                  : ''
              }`}
            />
            <div className="flex justify-between items-center text-[11px] text-muted-foreground tabular-nums">
              <span>0%</span>
              <span className="font-semibold text-foreground">75% Cutoff</span>
              <span>100%</span>
            </div>
          </div>

          {/* Safe Bunk or Recovery Callout */}
          {metrics.currentPercentage >= 75 ? (
            <div className="clay-well p-3 rounded-2xl border border-primary/20 text-primary text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="h-4 w-4 shrink-0" weight="fill" />
                <span className="text-[11px] font-medium">
                  Safely miss <strong className="tabular-nums">{metrics.safeMissable}</strong> upcoming {metrics.safeMissable === 1 ? 'class' : 'classes'}
                </span>
              </div>
              <Badge variant="outline" className="text-[10px] px-2 py-0 bg-primary/10 text-primary border-primary/25 font-semibold shrink-0">
                Safe
              </Badge>
            </div>
          ) : (
            <div className="clay-well p-3 rounded-2xl border border-destructive/25 text-destructive text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldWarning className="h-4 w-4 shrink-0" weight="fill" />
                <span className="text-[11px] font-medium">
                  Attend next <strong className="tabular-nums">{metrics.needToAttend}</strong> {metrics.needToAttend === 1 ? 'class' : 'classes'} to hit 75%
                </span>
              </div>
              <Badge variant="outline" className="text-[10px] px-2 py-0 bg-destructive/10 text-destructive border-destructive/25 font-semibold shrink-0">
                Recovery
              </Badge>
            </div>
          )}
        </CardContent>
      </div>

      {/* Quick Action Footer */}
      <div className="px-5 pb-4 pt-1 grid grid-cols-3 gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={isUpdating}
          onClick={() => onQuickLog(subjectId, 'attended')}
          className="text-xs h-9 px-2 text-primary hover:bg-primary/10 hover:border-primary/30 font-semibold gap-1"
        >
          <Check className="h-3.5 w-3.5" weight="bold" />
          +1 Pres.
        </Button>

        <Button
          size="sm"
          variant="outline"
          disabled={isUpdating}
          onClick={() => onQuickLog(subjectId, 'missed')}
          className="text-xs h-9 px-2 text-destructive hover:bg-destructive/10 hover:border-destructive/30 font-semibold gap-1"
        >
          <X className="h-3.5 w-3.5" weight="bold" />
          +1 Abs.
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={() => onOpenSimulator(subjectId)}
          className="text-xs h-9 px-2 text-muted-foreground hover:text-foreground font-medium gap-1"
        >
          <Sliders className="h-3.5 w-3.5" />
          Sim
        </Button>
      </div>
    </Card>
  )
}
