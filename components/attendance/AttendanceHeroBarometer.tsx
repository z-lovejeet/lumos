'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  ShieldCheck,
  Warning,
  ShieldWarning,
  CalendarCheck,
  CheckCircle,
  Clock,
} from '@phosphor-icons/react'

interface AttendanceHeroBarometerProps {
  overallPercentage: number
  totalAttended: number
  totalConducted: number
  totalSafeMissable: number
  criticalCount: number
  warningCount: number
  safeCount: number
  activeSemesterName: string
}

export function AttendanceHeroBarometer({
  overallPercentage,
  totalAttended,
  totalConducted,
  totalSafeMissable,
  criticalCount,
  warningCount,
  safeCount,
  activeSemesterName
}: AttendanceHeroBarometerProps) {
  const isWarning = overallPercentage >= 75 && overallPercentage < 80
  const isCritical = overallPercentage < 75

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Overall Attendance % */}
      <Card className={`clay-surface ${
        isCritical
          ? 'border-destructive/30'
          : isWarning
          ? 'border-secondary-accent/35'
          : 'border-primary/25'
      }`}>
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start gap-2">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Overall Attendance
            </CardDescription>
            <Badge variant="secondary" className="text-[11px] font-medium">
              {activeSemesterName}
            </Badge>
          </div>
          <CardTitle className={`text-3xl font-bold tracking-tight flex items-baseline gap-2 pt-1 tabular-nums ${
            isCritical ? 'text-destructive' : isWarning ? 'text-secondary-accent' : 'text-primary'
          }`}>
            <span>{overallPercentage.toFixed(1)}%</span>
            <span className="text-xs font-normal text-muted-foreground">
              (Min 75%)
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-2 pt-0 tabular-nums">
          <div className="flex justify-between items-center">
            <span>{totalAttended} / {totalConducted} classes attended</span>
          </div>
          <Progress value={Math.min(100, overallPercentage)} className="h-2 rounded-full" />
        </CardContent>
      </Card>

      {/* 2. Safe Bunk Allowance */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Safe Bunk Allowance
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <ShieldCheck className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight flex items-baseline gap-2 text-primary pt-1 tabular-nums">
            <span>{totalSafeMissable}</span>
            <span className="text-xs font-normal text-muted-foreground">classes</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Classes you can miss across safe courses without falling below 75%
        </CardContent>
      </Card>

      {/* 3. Compliance Health */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Compliance Status
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <CalendarCheck className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-xl font-bold tracking-tight pt-1">
            {criticalCount > 0 ? (
              <span className="text-destructive flex items-center gap-1.5 tabular-nums">
                <ShieldWarning className="h-5 w-5" weight="fill" />
                {criticalCount} At-Risk Course{criticalCount > 1 ? 's' : ''}
              </span>
            ) : warningCount > 0 ? (
              <span className="text-secondary-accent flex items-center gap-1.5 tabular-nums">
                <Warning className="h-5 w-5" weight="fill" />
                {warningCount} Near 75% Cutoff
              </span>
            ) : (
              <span className="text-primary flex items-center gap-1.5">
                <CheckCircle className="h-5 w-5" weight="fill" />
                All Courses Safe
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0 tabular-nums">
          {safeCount} Safe · {warningCount} Warning · {criticalCount} Critical
        </CardContent>
      </Card>

      {/* 4. Total Volume Logged */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Logged Volume
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-secondary-accent">
              <Clock className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight pt-1 text-foreground tabular-nums">
            {totalConducted} <span className="text-sm font-normal text-muted-foreground">Lectures</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0 tabular-nums">
          Across {safeCount + warningCount + criticalCount} enrolled courses
        </CardContent>
      </Card>
    </div>
  )
}
