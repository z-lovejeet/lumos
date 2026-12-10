'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Medal, Clock, Sparkle, Percent } from '@phosphor-icons/react'

interface MarksHeroBarometerProps {
  totalSubjects: number
  overallAssessedWeight: number
  runningSgpa: number
  pendingTestsCount: number
  distinctionCount: number
  activeSemesterName: string
}

export function MarksHeroBarometer({
  totalSubjects,
  overallAssessedWeight,
  runningSgpa,
  pendingTestsCount,
  distinctionCount,
  activeSemesterName
}: MarksHeroBarometerProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Evaluated Term Progress */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start gap-2">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Percent className="h-3.5 w-3.5 text-primary" weight="duotone" />
              Evaluated Progress
            </CardDescription>
            <Badge variant="secondary" className="text-[10px] font-medium truncate max-w-[100px]">
              {activeSemesterName}
            </Badge>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums pt-1">
            {overallAssessedWeight.toFixed(0)}%
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0">
          <Progress value={Math.min(100, overallAssessedWeight)} className="h-2 rounded-full" />
        </CardContent>
      </Card>

      {/* 2. Running Term SGPA */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Running Term SGPA
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <Medal className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums text-foreground pt-1">
            {runningSgpa > 0 ? runningSgpa.toFixed(2) : '0.00'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0 tabular-nums">
          From {totalSubjects} evaluated courses
        </CardContent>
      </Card>

      {/* 3. Pending Assessment Tests */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Pending Tests
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-secondary-accent">
              <Clock className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums text-secondary-accent pt-1">
            {pendingTestsCount}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Components awaiting marks
        </CardContent>
      </Card>

      {/* 4. Distinction Courses (>80%) */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              High Distinctions
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <Sparkle className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums text-primary pt-1">
            {distinctionCount} <span className="text-xs font-normal text-muted-foreground">Courses</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Maintaining score ≥ 80%
        </CardContent>
      </Card>
    </div>
  )
}
