'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  ShieldCheck, 
  AlertTriangle, 
  AlertOctagon, 
  CalendarCheck, 
  TrendingUp, 
  CheckCircle2,
  Clock
} from 'lucide-react'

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
  const isHealthy = overallPercentage >= 75
  const isWarning = overallPercentage >= 75 && overallPercentage < 80
  const isCritical = overallPercentage < 75

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Overall Attendance % */}
      <Card className={`relative overflow-hidden border shadow-sm ${
        isCritical 
          ? 'bg-gradient-to-br from-destructive/10 via-card to-background border-destructive/30' 
          : isWarning 
          ? 'bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/30'
          : 'bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/30'
      }`}>
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className={`text-xs font-bold uppercase tracking-wider ${
              isCritical ? 'text-destructive' : isWarning ? 'text-amber-500' : 'text-emerald-500'
            }`}>
              Overall Attendance
            </CardDescription>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-semibold">
              {activeSemesterName}
            </Badge>
          </div>
          <CardTitle className={`text-4xl font-extrabold tracking-tight flex items-baseline gap-2 ${
            isCritical ? 'text-destructive' : isWarning ? 'text-amber-500' : 'text-emerald-500'
          }`}>
            <span>{overallPercentage.toFixed(1)}%</span>
            <span className="text-xs font-normal text-muted-foreground">
              (Min: 75%)
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0">
          <div className="flex justify-between items-center text-[11px]">
            <span>{totalAttended} / {totalConducted} classes attended</span>
          </div>
          <Progress value={Math.min(100, overallPercentage)} className="h-1.5 rounded-full" />
        </CardContent>
      </Card>

      {/* 2. Safe Bunk Allowance */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Safe Bunk Allowance
            </CardDescription>
            <ShieldCheck className="h-4 w-4 text-blue-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight flex items-baseline gap-2 text-blue-600 dark:text-blue-400">
            <span>{totalSafeMissable}</span>
            <span className="text-xs font-normal text-muted-foreground">classes</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Total classes you can miss across all safe courses without falling below 75%
        </CardContent>
      </Card>

      {/* 3. Compliance Health */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Compliance Status
            </CardDescription>
            <CalendarCheck className="h-4 w-4 text-violet-500" />
          </div>
          <CardTitle className="text-xl font-bold tracking-tight pt-1">
            {criticalCount > 0 ? (
              <span className="text-destructive flex items-center gap-1.5">
                <AlertOctagon className="h-5 w-5" />
                {criticalCount} At-Risk Course{criticalCount > 1 ? 's' : ''}
              </span>
            ) : warningCount > 0 ? (
              <span className="text-amber-500 flex items-center gap-1.5">
                <AlertTriangle className="h-5 w-5" />
                {warningCount} Near 75% Cutoff
              </span>
            ) : (
              <span className="text-emerald-500 flex items-center gap-1.5">
                <CheckCircle2 className="h-5 w-5" />
                All Courses Safe
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          {safeCount} Safe • {warningCount} Warning • {criticalCount} Critical
        </CardContent>
      </Card>

      {/* 4. Total Volume Logged */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Logged Volume
            </CardDescription>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight pt-0.5 text-foreground">
            {totalConducted} Lectures
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Across {safeCount + warningCount + criticalCount} enrolled courses
        </CardContent>
      </Card>
    </div>
  )
}
