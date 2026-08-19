'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { PenTool, Award, Clock, Sparkles, CheckCircle2 } from 'lucide-react'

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
      <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Evaluated Progress
            </CardDescription>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-500/30 text-blue-600 dark:text-blue-400 font-semibold truncate max-w-[100px]">
              {activeSemesterName}
            </Badge>
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight">
            {overallAssessedWeight.toFixed(0)}%
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0">
          <Progress value={Math.min(100, overallAssessedWeight)} className="h-1.5 rounded-full" />
        </CardContent>
      </Card>

      {/* 2. Running Term SGPA */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Running Term SGPA
            </CardDescription>
            <Award className="h-4 w-4 text-violet-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-foreground">
            {runningSgpa > 0 ? runningSgpa.toFixed(2) : '0.00'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          From {totalSubjects} evaluated courses
        </CardContent>
      </Card>

      {/* 3. Pending Assessment Tests */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Pending Tests
            </CardDescription>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-amber-600 dark:text-amber-400">
            {pendingTestsCount}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Components awaiting marks
        </CardContent>
      </Card>

      {/* 4. Distinction Courses (>80%) */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              High Distinctions
            </CardDescription>
            <Sparkles className="h-4 w-4 text-emerald-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
            {distinctionCount} <span className="text-xs font-normal text-muted-foreground">Courses</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Maintaining score $\ge 80\%$
        </CardContent>
      </Card>
    </div>
  )
}
