'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { BookOpen, Layers, TrendingUp, ShieldCheck, Award } from 'lucide-react'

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
      <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Total Subjects
            </CardDescription>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-500/30 text-blue-600 dark:text-blue-400 font-semibold">
              {activeSemesterName || 'All Terms'}
            </Badge>
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-foreground">
            {totalSubjects}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Enrolled curriculum courses
        </CardContent>
      </Card>

      {/* 2. Total Credit Load */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Total Workload
            </CardDescription>
            <Layers className="h-4 w-4 text-violet-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-foreground">
            {totalCredits} <span className="text-xs font-normal text-muted-foreground">Credits</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Weight across enrolled courses
        </CardContent>
      </Card>

      {/* 3. Average Evaluated Performance */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Evaluated Performance
            </CardDescription>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
            {averagePercentage.toFixed(1)}%
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Average continuous assessment marks
        </CardContent>
      </Card>

      {/* 4. Attendance Compliance */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Attendance Safety
            </CardDescription>
            <ShieldCheck className="h-4 w-4 text-amber-500" />
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground">
            {safeAttendanceCount} / {totalSubjects} Safe
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0">
          <Progress value={attendanceRate} className="h-1.5 rounded-full" />
        </CardContent>
      </Card>
    </div>
  )
}
