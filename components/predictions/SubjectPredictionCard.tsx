'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SubjectHolisticPrediction } from '@/lib/predictions/holistic-engine'
import {
  Sparkle,
  Warning,
  ShieldCheck,
  CaretDown,
  CaretUp,
} from '@phosphor-icons/react'

interface SubjectPredictionCardProps {
  prediction: SubjectHolisticPrediction
}

export function SubjectPredictionCard({ prediction }: SubjectPredictionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const hasOpportunity = prediction.nextGradeOpportunity && prediction.nextGradeOpportunity.isClose
  const hasRisk = prediction.lowerGradeRisk && prediction.lowerGradeRisk.isAtRisk

  return (
    <Card className="clay-surface-interactive relative overflow-hidden flex flex-col justify-between">
      {/* Background Grade Watermark */}
      <div className="absolute top-2 right-3 pointer-events-none select-none opacity-5 font-black text-6xl text-foreground">
        {prediction.expectedGrade}
      </div>

      <div>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-sm text-foreground tracking-tight">
                  {prediction.code}
                </span>
                <Badge variant="outline" className="text-[11px] font-semibold tabular-nums">
                  {prediction.credits} cr
                </Badge>
                {prediction.category && (
                  <Badge variant="secondary" className="text-[10px] capitalize">
                    {prediction.category}
                  </Badge>
                )}
              </div>
              <CardDescription className="text-xs text-muted-foreground line-clamp-1 mt-1 font-normal">
                {prediction.name}
              </CardDescription>
            </div>

            {/* Expected Grade Badge */}
            <div className="text-right shrink-0">
              <Badge
                variant="outline"
                className="text-sm font-bold px-2.5 py-0.5 bg-primary/10 text-primary border-primary/25"
              >
                Grade {prediction.expectedGrade}
              </Badge>
              <span className="text-[11px] text-muted-foreground block mt-1 font-medium tabular-nums">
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
              <span className="font-bold text-sm text-foreground tabular-nums">
                {prediction.expectedPercentage.toFixed(1)}%
              </span>
            </div>

            {/* Visual Range Bar */}
            <div className="space-y-1.5">
              <div className="h-2 w-full clay-well rounded-full overflow-hidden relative">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, prediction.expectedPercentage)}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[11px] text-muted-foreground tabular-nums">
                <span>Floor: <strong className="text-destructive">{prediction.worstPossiblePercentage.toFixed(0)}%</strong></span>
                <span>Range: <strong>{prediction.realisticLowPercentage.toFixed(0)}% - {prediction.realisticHighPercentage.toFixed(0)}%</strong></span>
                <span>Max: <strong className="text-primary">{prediction.bestPossiblePercentage.toFixed(0)}%</strong></span>
              </div>
            </div>
          </div>

          {/* Confidence & Progress Pills */}
          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-border/50 text-xs">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" weight="fill" />
              <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                Confidence: <strong className="text-foreground">{prediction.confidenceScore}%</strong>
              </span>
            </div>

            <span className="text-[11px] text-muted-foreground tabular-nums">
              Evaluated: <strong className="text-foreground">{prediction.evaluatedWeight}%</strong>
            </span>
          </div>

          {/* Strategic Boundary Callouts */}
          {hasOpportunity && prediction.nextGradeOpportunity && (
            <div className="clay-well p-3 rounded-2xl border border-primary/20 text-primary text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkle className="h-3.5 w-3.5 shrink-0" weight="fill" />
                <span className="text-[11px] font-medium tabular-nums">
                  Only <strong>{prediction.nextGradeOpportunity.distancePercentage}%</strong> away from Grade {prediction.nextGradeOpportunity.targetGrade}
                </span>
              </div>
              <Badge variant="outline" className="text-[10px] px-2 py-0 bg-primary/10 text-primary border-primary/25 font-semibold shrink-0">
                Lift Ready
              </Badge>
            </div>
          )}

          {hasRisk && prediction.lowerGradeRisk && (
            <div className="clay-well p-3 rounded-2xl border border-destructive/25 text-destructive text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Warning className="h-3.5 w-3.5 shrink-0" weight="fill" />
                <span className="text-[11px] font-medium tabular-nums">
                  Only <strong>{prediction.lowerGradeRisk.dropPercentage}%</strong> above Grade {prediction.lowerGradeRisk.gradeBelow}
                </span>
              </div>
              <Badge variant="outline" className="text-[10px] px-2 py-0 bg-destructive/10 text-destructive border-destructive/25 font-semibold shrink-0">
                At Risk
              </Badge>
            </div>
          )}

          {/* Expandable Component Breakdown */}
          {isExpanded && (
            <div className="space-y-3 pt-3 border-t border-border/50 text-xs">
              {prediction.evaluatedComponents.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Evaluated Assessments
                  </span>
                  <div className="space-y-1.5">
                    {prediction.evaluatedComponents.map((c) => (
                      <div key={c.name} className="clay-well p-2.5 rounded-xl flex justify-between items-center text-xs tabular-nums">
                        <div>
                          <span className="font-semibold block text-foreground">{c.name}</span>
                          <span className="text-[10px] text-muted-foreground">Weight: {c.weight}%</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-foreground">{c.obtainedMarks} / {c.maxMarks}</span>
                          <span className="text-[10px] text-primary block font-semibold">({c.percentage.toFixed(0)}%)</span>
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
                      <div key={rc.name} className="clay-well p-2.5 rounded-xl border border-primary/15 flex justify-between items-center text-xs tabular-nums">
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
      <div className="px-5 pb-4 pt-1">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full text-xs h-8 text-muted-foreground hover:text-foreground font-medium gap-1.5"
        >
          {isExpanded ? (
            <>
              Hide Assessment Details <CaretUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              View Assessment Breakdown <CaretDown className="h-3.5 w-3.5" />
            </>
          )}
        </Button>
      </div>
    </Card>
  )
}
