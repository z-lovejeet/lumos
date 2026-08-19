'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { calculateDegreeCgpaRequirement } from '@/lib/predictions/target-planner'
import { 
  GraduationCap, 
  Sparkles, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  TrendingUp,
  Compass,
  Zap
} from 'lucide-react'

interface DegreeTargetForecasterProps {
  currentCgpa: number
  completedCredits: number
  baselineCredits?: number | null
  initialTargetCgpa?: number
}

export function DegreeTargetForecaster({
  currentCgpa,
  completedCredits,
  baselineCredits,
  initialTargetCgpa = 8.5
}: DegreeTargetForecasterProps) {
  const [targetCgpaStr, setTargetCgpaStr] = useState<string>(String(initialTargetCgpa))
  const [totalDegreeCreditsStr, setTotalDegreeCreditsStr] = useState<string>('160')

  const targetCgpa = useMemo(() => {
    const num = parseFloat(targetCgpaStr)
    return isNaN(num) ? 8.5 : Math.max(0, Math.min(10, num))
  }, [targetCgpaStr])

  const totalDegreeCredits = useMemo(() => {
    const num = parseFloat(totalDegreeCreditsStr)
    return isNaN(num) || num <= 0 ? 160 : num
  }, [totalDegreeCreditsStr])

  const effectiveCompletedCredits = completedCredits

  const forecast = useMemo(() => {
    return calculateDegreeCgpaRequirement(
      currentCgpa,
      effectiveCompletedCredits,
      totalDegreeCredits,
      targetCgpa
    )
  }, [currentCgpa, effectiveCompletedCredits, totalDegreeCredits, targetCgpa])

  const completionPercentage = Math.min(100, Math.round((effectiveCompletedCredits / totalDegreeCredits) * 100))

  const presetTargets = [8.0, 8.5, 9.0, 9.5]

  // Scenarios for remaining semesters (assuming ~20 credits per semester)
  const remainingSemestersCount = Math.max(1, Math.ceil(forecast.remainingCredits / 20))

  return (
    <div className="space-y-6">
      {/* 1. Target Graduation CGPA Goal Setter */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 p-4 rounded-xl border bg-card/60 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-foreground">Degree Graduation CGPA Goal</h3>
            <p className="text-xs text-muted-foreground">
              Calculate the required average SGPA run-rate to reach your degree honors goal.
            </p>
          </div>
        </div>

        {/* Preset Chips */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Quick Goals:
          </span>
          <div className="flex items-center gap-1">
            {presetTargets.map((pt) => {
              const isSelected = Math.abs(targetCgpa - pt) < 0.05
              return (
                <Button
                  key={pt}
                  size="sm"
                  variant={isSelected ? 'default' : 'outline'}
                  onClick={() => setTargetCgpaStr(pt.toFixed(1))}
                  className={`text-xs h-7 px-2.5 rounded-lg ${isSelected ? 'font-bold shadow-xs' : 'text-muted-foreground'}`}
                >
                  {pt.toFixed(1)} CGPA
                </Button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 2. Top Metric Barometer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-xs">
          <CardHeader className="p-3.5 pb-1">
            <CardDescription className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Target Graduation CGPA
            </CardDescription>
            <div className="flex items-baseline gap-2 pt-0.5">
              <Input
                type="number"
                step="0.05"
                min="0"
                max="10"
                value={targetCgpaStr}
                onChange={(e) => setTargetCgpaStr(e.target.value)}
                className="h-8 w-24 text-xl font-black px-2 py-0 border-violet-500/40"
              />
              <span className="text-xs text-muted-foreground">/ 10.00</span>
            </div>
          </CardHeader>
          <CardContent className="p-3.5 pt-1 text-[11px] text-muted-foreground">
            Current CGPA: <strong className="text-foreground">{currentCgpa.toFixed(2)}</strong>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-xs">
          <CardHeader className="p-3.5 pb-1">
            <CardDescription className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Required Future SGPA
            </CardDescription>
            <CardTitle className={`text-2xl font-black ${forecast.feasible ? 'text-primary' : 'text-destructive'}`}>
              {forecast.requiredRemainingSgpa.toFixed(2)}
              <span className="text-xs font-normal text-muted-foreground ml-1">avg</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 pt-1 text-[11px] text-muted-foreground">
            Across {forecast.remainingCredits} remaining credits
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/20 shadow-xs">
          <CardHeader className="p-3.5 pb-1">
            <CardDescription className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Degree Progress
            </CardDescription>
            <CardTitle className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {completionPercentage}%
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 pt-1 text-[11px] text-muted-foreground">
            {effectiveCompletedCredits} / {totalDegreeCredits} Credits Earned
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-xs">
          <CardHeader className="p-3.5 pb-1">
            <CardDescription className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Target Feasibility
            </CardDescription>
            <CardTitle className="text-lg font-bold pt-0.5">
              {forecast.marginDifficulty === 'comfortable' && (
                <Badge variant="outline" className="text-xs px-2 py-0.5 bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-bold">
                  ✓ Easily Achievable
                </Badge>
              )}
              {forecast.marginDifficulty === 'moderate' && (
                <Badge variant="outline" className="text-xs px-2 py-0.5 bg-blue-500/10 text-blue-600 border-blue-500/30 font-bold">
                  Moderate Effort
                </Badge>
              )}
              {forecast.marginDifficulty === 'aggressive' && (
                <Badge variant="outline" className="text-xs px-2 py-0.5 bg-amber-500/10 text-amber-600 border-amber-500/30 font-bold">
                  Aggressive Run-Rate
                </Badge>
              )}
              {forecast.marginDifficulty === 'impossible' && (
                <Badge variant="outline" className="text-xs px-2 py-0.5 bg-destructive/10 text-destructive border-destructive/30 font-bold">
                  Mathematically Impossible
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 pt-1 text-[11px] text-muted-foreground">
            {forecast.feasible ? `Requires maintaining ≥ ${forecast.requiredRemainingSgpa.toFixed(2)} SGPA` : 'Required SGPA exceeds 10.0 scale'}
          </CardContent>
        </Card>
      </div>

      {/* 3. Detailed Degree Pathway & Scenario Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Degree Settings (4 cols) */}
        <Card className="lg:col-span-4 border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Compass className="h-4 w-4 text-primary" />
              Degree Configuration
            </CardTitle>
            <CardDescription className="text-xs">
              Customize your total graduation curriculum credit requirements.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Total Degree Credits</Label>
              <Input
                type="number"
                step="1"
                min="30"
                max="300"
                value={totalDegreeCreditsStr}
                onChange={(e) => setTotalDegreeCreditsStr(e.target.value)}
                className="h-8 text-xs font-bold"
              />
              <span className="text-[10px] text-muted-foreground block">
                Standard 4-Year B.Tech is 160 credits, 3-Year B.Sc is 120 credits.
              </span>
            </div>

            <div className="p-3 rounded-lg border bg-muted/20 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Completed Credits:</span>
                <span className="font-bold text-foreground">{effectiveCompletedCredits} cr</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Remaining Credits:</span>
                <span className="font-bold text-foreground">{forecast.remainingCredits} cr</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Estimated Remaining Terms:</span>
                <span className="font-bold text-foreground">~{remainingSemestersCount} Semesters</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>Credit Progress</span>
                <span>{completionPercentage}%</span>
              </div>
              <Progress value={completionPercentage} className="h-2 rounded-full" />
            </div>
          </CardContent>
        </Card>

        {/* Roadmap & Guidance (8 cols) */}
        <Card className="lg:col-span-8 border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              Strategic Run-Rate Recommendation
            </CardTitle>
            <CardDescription className="text-xs">
              Actionable roadmap to achieve {targetCgpa.toFixed(2)} CGPA upon graduation.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 pt-1">
            {forecast.feasible ? (
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-3">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-sm text-foreground">
                      Maintain an average of {forecast.requiredRemainingSgpa.toFixed(2)} SGPA
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      Across your remaining ~{remainingSemestersCount} semesters ({forecast.remainingCredits} credits), maintaining an average term SGPA of <strong>{forecast.requiredRemainingSgpa.toFixed(2)}</strong> will lift your cumulative degree standing to <strong>{targetCgpa.toFixed(2)} CGPA</strong>.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-border/50 text-xs">
                  <div className="p-2.5 rounded-lg border bg-background/80">
                    <span className="text-[10px] text-muted-foreground block uppercase font-bold">Conservative Plan</span>
                    <span className="font-bold text-sm text-foreground">{(forecast.requiredRemainingSgpa + 0.3).toFixed(2)} SGPA</span>
                    <span className="text-[10px] text-emerald-500 block font-semibold mt-0.5">Builds 0.15+ CGPA safety buffer</span>
                  </div>

                  <div className="p-2.5 rounded-lg border bg-background/80 ring-1 ring-primary/30">
                    <span className="text-[10px] text-primary block uppercase font-bold">Target Exact Run-Rate</span>
                    <span className="font-bold text-sm text-primary">{forecast.requiredRemainingSgpa.toFixed(2)} SGPA</span>
                    <span className="text-[10px] text-muted-foreground block font-semibold mt-0.5">Hits {targetCgpa.toFixed(2)} precisely</span>
                  </div>

                  <div className="p-2.5 rounded-lg border bg-background/80">
                    <span className="text-[10px] text-muted-foreground block uppercase font-bold">Minimum Floor</span>
                    <span className="font-bold text-sm text-foreground">{(forecast.requiredRemainingSgpa - 0.2).toFixed(2)} SGPA</span>
                    <span className="text-[10px] text-amber-500 block font-semibold mt-0.5">Results in {(targetCgpa - 0.1).toFixed(2)} CGPA</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-sm">Target CGPA {targetCgpa.toFixed(2)} is Unattainable</p>
                  <p className="opacity-90 leading-relaxed">
                    Even if you score a perfect 10.00 SGPA across all remaining {forecast.remainingCredits} credits, the maximum graduation CGPA achievable is{' '}
                    <strong>
                      {(((currentCgpa * effectiveCompletedCredits) + (10.0 * forecast.remainingCredits)) / totalDegreeCredits).toFixed(2)}
                    </strong>
                    .
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
