'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { SubjectHolisticPrediction } from '@/lib/predictions/holistic-engine'
import { 
  Sparkles, 
  ArrowUpRight, 
  AlertTriangle, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp, 
  TrendingUp,
  Layers,
  Award
} from 'lucide-react'

interface SubjectPredictionCardProps {
  prediction: SubjectHolisticPrediction
}

export function SubjectPredictionCard({ prediction }: SubjectPredictionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const hasOpportunity = prediction.nextGradeOpportunity && prediction.nextGradeOpportunity.isClose
  const hasRisk = prediction.lowerGradeRisk && prediction.lowerGradeRisk.isAtRisk

  return (
    <Card className="relative overflow-hidden border bg-card/80 hover:bg-card hover:border-primary/30 transition-all duration-200 shadow-sm flex flex-col justify-between">
      {/* Background Grade Watermark */}
      <div className="absolute top-2 right-3 pointer-events-none select-none opacity-5 font-black text-6xl text-foreground">
        {prediction.expectedGrade}
      </div>

      <div>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base text-foreground tracking-tight">
                  {prediction.code}
                </span>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-semibold">
                  {prediction.credits} cr
                </Badge>
                {prediction.category && (
                  <Badge variant="secondary" className="text-[9px] px-1.5 py-0 capitalize">
                    {prediction.category}
                  </Badge>
                )}
              </div>
              <CardDescription className="text-xs text-muted-foreground line-clamp-1 mt-0.5 font-normal">
                {prediction.name}
              </CardDescription>
            </div>

            {/* Expected Grade Badge */}
            <div className="text-right shrink-0">
              <Badge 
                variant="outline" 
                className="text-sm font-extrabold px-2.5 py-1 bg-primary/10 text-primary border-primary/30 shadow-xs"
              >
                Grade {prediction.expectedGrade}
              </Badge>
              <span className="text-[10px] text-muted-foreground block mt-0.5 font-medium">
                {prediction.expectedGpa} pts
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          {/* Main Percentage & Realistic Range */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline text-xs">
              <span className="text-muted-foreground">Predicted Outcome</span>
              <span className="font-extrabold text-sm text-foreground">
                {prediction.expectedPercentage.toFixed(1)}%
              </span>
            </div>
            
            {/* Visual Range Bar (Worst ➔ Expected ➔ Best) */}
            <div className="space-y-1">
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden relative">
                {/* Expected progress fill */}
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, prediction.expectedPercentage)}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-muted-foreground">
                <span>Floor: <strong className="text-destructive">{prediction.worstPossiblePercentage.toFixed(0)}%</strong></span>
                <span>Range: <strong>{prediction.realisticLowPercentage.toFixed(0)}% – {prediction.realisticHighPercentage.toFixed(0)}%</strong></span>
                <span>Max: <strong className="text-emerald-500">{prediction.bestPossiblePercentage.toFixed(0)}%</strong></span>
              </div>
            </div>
          </div>

          {/* Confidence & Progress Pills */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t text-xs">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-[11px] font-semibold text-muted-foreground">
                Confidence: <strong className="text-foreground">{prediction.confidenceScore}%</strong>
              </span>
            </div>

            <span className="text-[11px] text-muted-foreground">
              Evaluated: <strong className="text-foreground">{prediction.evaluatedWeight}%</strong>
            </span>
          </div>

          {/* Strategic Boundary Callouts */}
          {hasOpportunity && prediction.nextGradeOpportunity && (
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span className="text-[11px] font-semibold">
                  Only <strong>{prediction.nextGradeOpportunity.distancePercentage}%</strong> away from Grade {prediction.nextGradeOpportunity.targetGrade}
                </span>
              </div>
              <Badge variant="outline" className="text-[9px] px-1 py-0 bg-emerald-500/20 text-emerald-600 border-emerald-500/40 font-bold shrink-0">
                Lift Ready
              </Badge>
            </div>
          )}

          {hasRisk && prediction.lowerGradeRisk && (
            <div className="p-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span className="text-[11px] font-semibold">
                  Only <strong>{prediction.lowerGradeRisk.dropPercentage}%</strong> above Grade {prediction.lowerGradeRisk.gradeBelow} boundary
                </span>
              </div>
              <Badge variant="outline" className="text-[9px] px-1 py-0 bg-destructive/20 text-destructive border-destructive/40 font-bold shrink-0">
                At Risk
              </Badge>
            </div>
          )}

          {/* Expandable Component Breakdown */}
          {isExpanded && (
            <div className="space-y-3 pt-3 border-t text-xs animate-in fade-in-50 duration-200">
              {prediction.evaluatedComponents.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Evaluated Assessments
                  </span>
                  <div className="space-y-1.5">
                    {prediction.evaluatedComponents.map((c) => (
                      <div key={c.name} className="p-2 rounded-md bg-muted/40 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-semibold block text-foreground">{c.name}</span>
                          <span className="text-[10px] text-muted-foreground">Weight: {c.weight}%</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-foreground">{c.obtainedMarks} / {c.maxMarks}</span>
                          <span className="text-[10px] text-emerald-500 block font-semibold">({c.percentage.toFixed(0)}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {prediction.remainingComponents.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Projected Remaining Exams
                  </span>
                  <div className="space-y-1.5">
                    {prediction.remainingComponents.map((rc) => (
                      <div key={rc.name} className="p-2 rounded-md bg-primary/5 border border-primary/15 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-semibold block text-foreground">{rc.name}</span>
                          <span className="text-[10px] text-muted-foreground">Weight: {rc.weight}%</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-primary">~{rc.projectedMarks} / {rc.maxMarks}</span>
                          <span className="text-[10px] text-muted-foreground block">Projected</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </div>

      {/* Expand/Collapse Toggle Footer */}
      <div className="px-4 pb-3 pt-0">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full text-xs h-7 text-muted-foreground hover:text-foreground font-medium"
        >
          {isExpanded ? (
            <>
              Hide Assessment Details <ChevronUp className="h-3.5 w-3.5 ml-1" />
            </>
          ) : (
            <>
              View Assessment Breakdown <ChevronDown className="h-3.5 w-3.5 ml-1" />
            </>
          )}
        </Button>
      </div>
    </Card>
  )
}
