'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Library, Award, CalendarDays, CheckCircle2, TrendingUp, Sparkles } from 'lucide-react'

interface SemesterHeroBarometerProps {
  totalSemesters: number
  activeSemesterName: string
  activeSemesterSgpa: number
  activeSemesterCredits: number
  activeSemesterSubjectCount: number
  completedSemestersCount: number
  cumulativeCgpa: number
  totalDegreeCredits: number
}

export function SemesterHeroBarometer({
  totalSemesters,
  activeSemesterName,
  activeSemesterSgpa,
  activeSemesterCredits,
  activeSemesterSubjectCount,
  completedSemestersCount,
  cumulativeCgpa,
  totalDegreeCredits
}: SemesterHeroBarometerProps) {
  const completionRate = totalSemesters > 0 
    ? Math.round((completedSemestersCount / totalSemesters) * 100) 
    : 0

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Active Term Quick Status */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Active Semester
            </CardDescription>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-500/30 text-blue-600 dark:text-blue-400 font-semibold">
              Current
            </Badge>
          </div>
          <CardTitle className="text-2xl font-extrabold tracking-tight truncate">
            {activeSemesterName || 'None Set'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0 space-y-1">
          <div className="flex justify-between items-center text-[11px]">
            <span>SGPA: <strong className="text-foreground">{activeSemesterSgpa > 0 ? activeSemesterSgpa.toFixed(2) : 'In Progress'}</strong></span>
            <span>Credits: <strong className="text-foreground">{activeSemesterCredits} cr</strong></span>
          </div>
        </CardContent>
      </Card>

      {/* 2. Cumulative CGPA */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Cumulative CGPA
            </CardDescription>
            <Award className="h-4 w-4 text-violet-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-foreground">
            {cumulativeCgpa.toFixed(2)}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Across {totalDegreeCredits} completed credits
        </CardContent>
      </Card>

      {/* 3. Degree Term Progress */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Terms Completed
            </CardDescription>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight flex items-baseline gap-2 text-emerald-600 dark:text-emerald-400">
            <span>{completedSemestersCount}</span>
            <span className="text-xs font-normal text-muted-foreground">
              / {totalSemesters} Semesters
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0">
          <Progress value={completionRate} className="h-1.5 rounded-full" />
        </CardContent>
      </Card>

      {/* 4. Total Workload Volume */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Total Enrolled Load
            </CardDescription>
            <Library className="h-4 w-4 text-amber-500" />
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground">
            {totalDegreeCredits + activeSemesterCredits} Credits
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Across {totalSemesters} curriculum semesters
        </CardContent>
      </Card>
    </div>
  )
}
