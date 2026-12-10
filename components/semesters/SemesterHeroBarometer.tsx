'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Books, CheckCircle, GraduationCap } from '@phosphor-icons/react'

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
  completedSemestersCount,
  cumulativeCgpa,
  totalDegreeCredits
}: SemesterHeroBarometerProps) {
  const completionRate = totalSemesters > 0
    ? Math.round((completedSemestersCount / totalSemesters) * 100)
    : 0

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <Card className="clay-surface-interactive">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center gap-2">
            <CardDescription className="text-xs font-semibold text-primary">
              Active semester
            </CardDescription>
            <Badge variant="default" className="text-[11px]">
              Current
            </Badge>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight truncate pt-1">
            {activeSemesterName || 'None set'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          <div className="flex justify-between items-center font-mono tabular-nums">
            <span>
              SGPA <strong className="text-foreground">{activeSemesterSgpa > 0 ? activeSemesterSgpa.toFixed(2) : 'In progress'}</strong>
            </span>
            <span>
              <strong className="text-foreground">{activeSemesterCredits}</strong> cr
            </span>
          </div>
        </CardContent>
      </Card>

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
          <CardTitle className="text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-tight pt-1">
            {cumulativeCgpa.toFixed(2)}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0 font-mono tabular-nums">
          Across {totalDegreeCredits} completed credits
        </CardContent>
      </Card>

      <Card className="clay-surface-interactive">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center gap-2">
            <CardDescription className="text-xs font-semibold text-muted-foreground">
              Terms completed
            </CardDescription>
            <span className="clay-well flex size-8 items-center justify-center rounded-xl text-primary">
              <CheckCircle weight="duotone" className="size-4" />
            </span>
          </div>
          <CardTitle className="text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-tight flex items-baseline gap-2 pt-1">
            <span>{completedSemestersCount}</span>
            <span className="text-xs font-sans font-normal text-muted-foreground">
              / {totalSemesters} semesters
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Progress value={completionRate} />
        </CardContent>
      </Card>

      <Card className="clay-surface-interactive">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center gap-2">
            <CardDescription className="text-xs font-semibold text-muted-foreground">
              Total enrolled load
            </CardDescription>
            <span className="clay-well flex size-8 items-center justify-center rounded-xl text-warning">
              <Books weight="duotone" className="size-4" />
            </span>
          </div>
          <CardTitle className="text-3xl font-bold font-mono tabular-nums tracking-tight pt-1">
            {totalDegreeCredits + activeSemesterCredits} cr
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Across {totalSemesters} curriculum semesters
        </CardContent>
      </Card>
    </div>
  )
}
