'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { BookOpen, Stack, TrendUp, ShieldCheck } from '@phosphor-icons/react'

interface SubjectsHeroBarometerProps {
  totalSubjects: number
  totalCredits: number
  averagePercentage: number
  safeAttendanceCount: number
  activeSemesterName: string
}

export function SubjectsHeroBarometer({
  totalSubjects,
  totalCredits,
  averagePercentage,
  safeAttendanceCount,
  activeSemesterName
}: SubjectsHeroBarometerProps) {
  const attendanceRate = totalSubjects > 0 
    ? Math.round((safeAttendanceCount / totalSubjects) * 100) 
    : 100

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Courses */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start gap-2">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-primary" weight="duotone" />
              Total Subjects
            </CardDescription>
            <Badge variant="secondary" className="text-[11px] font-medium">
              {activeSemesterName || 'All Terms'}
            </Badge>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums text-foreground pt-1">
            {totalSubjects}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Enrolled curriculum courses
        </CardContent>
      </Card>

      {/* 2. Total Credit Load */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Workload
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <Stack className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums text-foreground pt-1">
            {totalCredits} <span className="text-xs font-normal text-muted-foreground">Credits</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Weight across enrolled courses
        </CardContent>
      </Card>

      {/* 3. Average Evaluated Performance */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Evaluated Performance
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <TrendUp className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums text-primary pt-1">
            {averagePercentage.toFixed(1)}%
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Average continuous assessment marks
        </CardContent>
      </Card>

      {/* 4. Attendance Compliance */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Attendance Safety
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-secondary-accent">
              <ShieldCheck className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight tabular-nums text-foreground pt-1">
            {safeAttendanceCount} / {totalSubjects} Safe
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0">
          <Progress value={attendanceRate} className="h-2 rounded-full" />
        </CardContent>
      </Card>
    </div>
  )
}
