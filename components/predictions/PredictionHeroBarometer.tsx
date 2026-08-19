'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { SemesterHolisticAnalysis } from '@/lib/predictions/holistic-engine'
import { 
  Sparkles, 
  TrendingUp, 
  Award, 
  Compass, 
  ShieldCheck, 
  AlertCircle,
  Activity
} from 'lucide-react'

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
      <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Projected Term SGPA
            </CardDescription>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-500/30 text-blue-600 dark:text-blue-400 font-semibold">
              {activeSemesterName}
            </Badge>
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight flex items-baseline gap-2">
            <span>{analysis.expectedSgpa.toFixed(2)}</span>
            <span className="text-xs font-normal text-muted-foreground">
              ({analysis.realisticSgpaRange.low.toFixed(2)} – {analysis.realisticSgpaRange.high.toFixed(2)})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0">
          <div className="flex justify-between items-center text-[11px]">
            <span>Best Case: <strong className="text-emerald-500">{analysis.bestPossibleSgpa.toFixed(2)}</strong></span>
            <span>Worst Case: <strong className="text-destructive">{analysis.worstPossibleSgpa.toFixed(2)}</strong></span>
          </div>
        </CardContent>
      </Card>

      {/* 2. Prediction Confidence Score */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Prediction Confidence
            </CardDescription>
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight flex items-baseline gap-2 text-emerald-600 dark:text-emerald-400">
            <span>{analysis.overallConfidence}%</span>
            <span className="text-xs font-normal text-muted-foreground">
              {analysis.overallConfidence >= 75 ? 'High Accuracy' : analysis.overallConfidence >= 50 ? 'Moderate' : 'Preliminary'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0">
          <div className="flex justify-between items-center text-[11px]">
            <span>Evaluated Syllabus</span>
            <span className="font-bold text-foreground">{analysis.evaluatedCurriculumPercentage}%</span>
          </div>
          <Progress value={analysis.evaluatedCurriculumPercentage} className="h-1.5 rounded-full" />
        </CardContent>
      </Card>

      {/* 3. Degree CGPA Impact */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Forecasted CGPA Impact
            </CardDescription>
            <Award className="h-4 w-4 text-violet-500" />
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight flex items-baseline gap-2">
            <span>{forecastedCgpa.toFixed(2)}</span>
            <Badge 
              variant="outline" 
              className={`text-[10px] px-1.5 py-0 font-bold ${
                sgpaDiff >= 0 
                  ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' 
                  : 'bg-destructive/10 text-destructive border-destructive/30'
              }`}
            >
              {sgpaDiff >= 0 ? `+${sgpaDiff.toFixed(2)}` : `${sgpaDiff.toFixed(2)}`}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1 pt-0">
          <div className="flex justify-between items-center text-[11px]">
            <span>Current CGPA: <strong>{currentCgpa.toFixed(2)}</strong></span>
            <span>Total: <strong>{analysis.totalCredits} cr</strong></span>
          </div>
        </CardContent>
      </Card>

      {/* 4. Projected Grade Distribution */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Grade Distribution
            </CardDescription>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            {analysis.gradeDistribution.map((item) => (
              <Badge 
                key={item.grade} 
                variant="outline" 
                className="text-xs px-2 py-0.5 font-bold bg-background/80 border-border/80"
              >
                {item.count}× <span className="text-primary ml-1">{item.grade}</span>
              </Badge>
            ))}
          </div>
        </CardHeader>
        <CardContent className="text-[11px] text-muted-foreground pt-1">
          Across {analysis.subjectPredictions.length} courses in {activeSemesterName}
        </CardContent>
      </Card>
    </div>
  )
}
