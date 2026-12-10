'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Medal,
  CheckCircle,
  GraduationCap,
  Heartbeat,
  ShieldCheck,
  Warning,
} from '@phosphor-icons/react'

interface HeroMetricsBarometerProps {
  currentSgpa: number
  predictedSgpa: number
  targetSgpa: number
  cgpa: number
  totalCreditsCompleted: number
  attendancePercentage: number
  healthScore: number
  healthStatus: string
  activeSemesterName: string
}

export function HeroMetricsBarometer({
  currentSgpa,
  predictedSgpa,
  targetSgpa,
  cgpa,
  totalCreditsCompleted,
  attendancePercentage,
  healthScore,
  healthStatus,
  activeSemesterName
}: HeroMetricsBarometerProps) {
  const isSgpaOnTrack = currentSgpa >= targetSgpa || predictedSgpa >= targetSgpa
  const isAttSafe = attendancePercentage >= 75

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Active Term SGPA */}
      <Card className="clay-surface-interactive">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center gap-2">
            <CardDescription className="text-xs font-semibold text-primary">
              Active term SGPA
            </CardDescription>
            <Badge variant="default" className="text-[11px]">
              {activeSemesterName}
            </Badge>
          </div>
          <CardTitle className="text-3xl sm:text-4xl font-bold tracking-tight flex items-baseline gap-2.5 pt-1">
            <span className="font-mono tabular-nums">{currentSgpa.toFixed(2)}</span>
            <span className="text-xs font-mono tabular-nums font-medium text-muted-foreground">
              Proj {predictedSgpa.toFixed(2)}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs text-muted-foreground pt-0">
          <div className="flex justify-between items-center">
            <span className="tabular-nums">Target {targetSgpa.toFixed(1)}</span>
            <span className={isSgpaOnTrack ? 'text-primary font-semibold inline-flex items-center gap-1' : 'text-warning font-semibold tabular-nums'}>
              {isSgpaOnTrack ? (
                <>
                  <CheckCircle weight="fill" className="size-3.5" />
                  On track
                </>
              ) : (
                `${(targetSgpa - currentSgpa).toFixed(2)} pts gap`
              )}
            </span>
          </div>
          <Progress value={Math.min(100, (currentSgpa / (targetSgpa || 10)) * 100)} />
        </CardContent>
      </Card>

      {/* Cumulative CGPA */}
      <Card className="clay-surface-interactive">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center gap-2">
            <CardDescription className="text-xs font-semibold text-muted-foreground">
              Cumulative CGPA
            </CardDescription>
            <span className="clay-well flex size-8 items-center justify-center rounded-xl text-primary">
              <GraduationCap weight="duotone" className="size-4" />
            </span>
          </div>
          <CardTitle className="text-3xl sm:text-4xl font-bold tracking-tight flex items-baseline gap-2 pt-1">
            <span className="font-mono tabular-nums">{cgpa.toFixed(2)}</span>
            <span className="text-xs font-mono tabular-nums font-normal text-muted-foreground">/ 10.00</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs text-muted-foreground pt-0">
          <div className="flex justify-between items-center">
            <span>Degree credits</span>
            <span className="font-mono tabular-nums font-semibold text-foreground">
              {totalCreditsCompleted} cr
            </span>
          </div>
          <Progress value={Math.min(100, (cgpa / 10) * 100)} />
        </CardContent>
      </Card>

      {/* Attendance Barometer */}
      <Card className="clay-surface-interactive">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center gap-2">
            <CardDescription className="text-xs font-semibold text-muted-foreground">
              Overall attendance
            </CardDescription>
            <span
              className={`clay-well flex size-8 items-center justify-center rounded-xl ${
                isAttSafe ? 'text-primary' : 'text-destructive'
              }`}
            >
              {isAttSafe ? (
                <ShieldCheck weight="duotone" className="size-4" />
              ) : (
                <Warning weight="duotone" className="size-4" />
              )}
            </span>
          </div>
          <CardTitle className="text-3xl sm:text-4xl font-bold tracking-tight pt-1">
            <span className={`font-mono tabular-nums ${isAttSafe ? 'text-foreground' : 'text-destructive'}`}>
              {attendancePercentage}%
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs text-muted-foreground pt-0">
          <div className="flex justify-between items-center">
            <span>Minimum threshold</span>
            <span className={isAttSafe ? 'text-primary font-semibold' : 'text-destructive font-semibold'}>
              {isAttSafe ? '75% cleared' : 'Below 75% cutoff'}
            </span>
          </div>
          <Progress
            value={attendancePercentage}
            className={isAttSafe ? '' : '[&_[data-slot=progress-indicator]]:bg-destructive'}
          />
        </CardContent>
      </Card>

      {/* Semester Health */}
      <Card className="clay-surface-interactive">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center gap-2">
            <CardDescription className="text-xs font-semibold text-muted-foreground">
              Semester health
            </CardDescription>
            <span className="clay-well flex size-8 items-center justify-center rounded-xl text-warning">
              <Heartbeat weight="duotone" className="size-4" />
            </span>
          </div>
          <CardTitle className="text-3xl sm:text-4xl font-bold tracking-tight flex items-baseline gap-2 pt-1">
            <span className="font-mono tabular-nums">{healthScore}</span>
            <span className="text-xs font-mono tabular-nums font-normal text-muted-foreground">/ 100</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs text-muted-foreground pt-0">
          <div className="flex justify-between items-center">
            <span>Diagnostic standing</span>
            <span className="font-semibold text-foreground inline-flex items-center gap-1">
              <Medal weight="duotone" className="size-3.5 text-primary" />
              {healthStatus}
            </span>
          </div>
          <Progress
            value={healthScore}
            className="[&_[data-slot=progress-indicator]]:bg-warning"
          />
        </CardContent>
      </Card>
    </div>
  )
}
