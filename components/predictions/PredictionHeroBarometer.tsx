'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { SemesterHolisticAnalysis } from '@/lib/predictions/holistic-engine'
import {
  Sparkle,
  Medal,
  ShieldCheck,
} from '@phosphor-icons/react'

interface PredictionHeroBarometerProps {
  analysis: SemesterHolisticAnalysis
  currentCgpa: number
  forecastedCgpa: number
  activeSemesterName: string
}

export function PredictionHeroBarometer({
  analysis,
  currentCgpa,
  forecastedCgpa,
  activeSemesterName
}: PredictionHeroBarometerProps) {
  const sgpaDiff = Number((forecastedCgpa - currentCgpa).toFixed(2))

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Forecasted Term SGPA */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start gap-2">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Projected Term SGPA
            </CardDescription>
            <Badge variant="secondary" className="text-[11px] font-medium">
              {activeSemesterName}
            </Badge>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight flex items-baseline gap-2 pt-1 tabular-nums">
            <span>{analysis.expectedSgpa.toFixed(2)}</span>
            <span className="text-xs font-normal text-muted-foreground">
              ({analysis.realisticSgpaRange.low.toFixed(2)} - {analysis.realisticSgpaRange.high.toFixed(2)})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0 tabular-nums">
          <div className="flex justify-between items-center text-[11px]">
            <span>Best Case: <strong className="text-primary">{analysis.bestPossibleSgpa.toFixed(2)}</strong></span>
            <span>Worst Case: <strong className="text-destructive">{analysis.worstPossibleSgpa.toFixed(2)}</strong></span>
          </div>
        </CardContent>
      </Card>

      {/* 2. Prediction Confidence Score */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Prediction Confidence
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <ShieldCheck className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight flex items-baseline gap-2 text-primary pt-1 tabular-nums">
            <span>{analysis.overallConfidence}%</span>
            <span className="text-xs font-normal text-muted-foreground">
              {analysis.overallConfidence >= 75 ? 'High Accuracy' : analysis.overallConfidence >= 50 ? 'Moderate' : 'Preliminary'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0 tabular-nums">
          <div className="flex justify-between items-center text-[11px]">
            <span>Evaluated Syllabus</span>
            <span className="font-semibold text-foreground">{analysis.evaluatedCurriculumPercentage}%</span>
          </div>
          <Progress value={analysis.evaluatedCurriculumPercentage} className="h-2 rounded-full" />
        </CardContent>
      </Card>

      {/* 3. Degree CGPA Impact */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Forecasted CGPA Impact
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <Medal className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight flex items-baseline gap-2 pt-1 tabular-nums">
            <span>{forecastedCgpa.toFixed(2)}</span>
            <Badge
              variant="outline"
              className={`text-[11px] px-2 py-0 font-bold tabular-nums ${
                sgpaDiff >= 0
                  ? 'bg-primary/10 text-primary border-primary/25'
                  : 'bg-destructive/10 text-destructive border-destructive/25'
              }`}
            >
              {sgpaDiff >= 0 ? `+${sgpaDiff.toFixed(2)}` : `${sgpaDiff.toFixed(2)}`}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1 pt-0 tabular-nums">
          <div className="flex justify-between items-center text-[11px]">
            <span>Current CGPA: <strong>{currentCgpa.toFixed(2)}</strong></span>
            <span>Total: <strong>{analysis.totalCredits} cr</strong></span>
          </div>
        </CardContent>
      </Card>

      {/* 4. Projected Grade Distribution */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Grade Distribution
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-secondary-accent">
              <Sparkle className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap pt-1.5">
            {analysis.gradeDistribution.map((item) => (
              <Badge
                key={item.grade}
                variant="outline"
                className="text-xs px-2.5 py-0.5 font-semibold clay-well tabular-nums"
              >
                {item.count}× <span className="text-primary ml-1 font-bold">{item.grade}</span>
              </Badge>
            ))}
          </div>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-1 tabular-nums">
          Across {analysis.subjectPredictions.length} courses in {activeSemesterName}
        </CardContent>
      </Card>
    </div>
  )
}
