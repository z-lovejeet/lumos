'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import { GradeRange, getGradeFromPercentage } from '@/lib/calculations/sgpa'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import { calculateSemesterSgpaTarget, SemesterSubjectForPlanner } from '@/lib/predictions/target-planner'
import { 
  Target, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowUpRight, 
  TrendingUp, 
  Scale, 
  Layers,
  Calculator
} from 'lucide-react'
import Link from 'next/link'

interface SemesterTargetPlannerProps {
  semesters: any[]
  gradeScale: GradeRange[]
  selectedSemesterId: string
  onSemesterChange: (semId: string) => void
  initialTargetSgpa?: number
}

export function SemesterTargetPlanner({
  semesters,
  gradeScale,
  selectedSemesterId,
  onSemesterChange,
  initialTargetSgpa = 8.5
}: SemesterTargetPlannerProps) {
  const currentSemester = useMemo(() => {
    return semesters.find(s => s.id === selectedSemesterId) || semesters[0]
  }, [semesters, selectedSemesterId])

  const [targetSgpaStr, setTargetSgpaStr] = useState<string>(String(initialTargetSgpa))

  const targetSgpa = useMemo(() => {
    const num = parseFloat(targetSgpaStr)
    return isNaN(num) ? 8.5 : Math.max(0, Math.min(10, num))
  }, [targetSgpaStr])

  // Normalize semester subjects for planner
  const plannerSubjects: SemesterSubjectForPlanner[] = useMemo(() => {
    if (!currentSemester?.subjects) return []

    return currentSemester.subjects.map((sub: any) => {
      const components = (sub.markingScheme?.components || []) as CalculationComponent[]
      const currentPct = calculateSubjectPercentage(sub.marks || [], components)
      const autoGrade = sub.savedGrade || getGradeFromPercentage(currentPct, gradeScale)
      const gpaItem = gradeScale.find(g => g.grade === autoGrade)
      const predictedGpa = gpaItem?.gpaValue || (currentPct >= 90 ? 10 : currentPct >= 80 ? 9 : 8)

      return {
        id: sub.id,
        name: sub.name,
        code: sub.code,
        credits: sub.credits,
        category: sub.category,
        currentPercentage: currentPct,
        predictedGrade: autoGrade,
        predictedGpa,
        markingSchemeAvailable: components.length > 0
      }
    })
  }, [currentSemester, gradeScale])

  const plan = useMemo(() => {
    return calculateSemesterSgpaTarget(plannerSubjects, targetSgpa, gradeScale)
  }, [plannerSubjects, targetSgpa, gradeScale])

  const presetTargets = [7.5, 8.0, 8.5, 9.0, 9.5]

  return (
    <div className="space-y-6">
      {/* 1. Term Selector & Target Goal Setter */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 p-4 rounded-xl border bg-card/60 shadow-xs">
        {/* Semester Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider shrink-0">
            Term:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {semesters.map((sem) => {
              const isSelected = sem.id === selectedSemesterId
              return (
                <Button
                  key={sem.id}
                  size="sm"
                  variant={isSelected ? 'default' : 'outline'}
                  onClick={() => onSemesterChange(sem.id)}
                  className={`text-xs h-7 px-2.5 rounded-lg ${isSelected ? 'font-bold shadow-xs' : 'text-muted-foreground'}`}
                >
                  {sem.name}
                </Button>
              )
            })}
          </div>
        </div>

        {/* Preset Target SGPA Quick Chips */}
        <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider shrink-0">
            Target Presets:
          </span>
          <div className="flex items-center gap-1">
            {presetTargets.map((pt) => {
              const isSelected = Math.abs(targetSgpa - pt) < 0.05
              return (
                <Button
                  key={pt}
                  size="sm"
                  variant={isSelected ? 'default' : 'outline'}
                  onClick={() => setTargetSgpaStr(pt.toFixed(1))}
                  className={`text-xs h-7 px-2 rounded-md ${isSelected ? 'font-bold shadow-xs' : 'text-muted-foreground'}`}
                >
                  {pt.toFixed(1)}
                </Button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-xs">
          <CardHeader className="p-3.5 pb-1">
            <CardDescription className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Target Term SGPA
            </CardDescription>
            <div className="flex items-baseline gap-2 pt-0.5">
              <Input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={targetSgpaStr}
                onChange={(e) => setTargetSgpaStr(e.target.value)}
                className="h-8 w-24 text-xl font-black px-2 py-0 border-primary"
              />
              <span className="text-xs text-muted-foreground">/ 10.00</span>
            </div>
          </CardHeader>
          <CardContent className="p-3.5 pt-1 text-[11px] text-muted-foreground">
            Adjust target to recalculate subject requirements
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-xs">
          <CardHeader className="p-3.5 pb-1">
            <CardDescription className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Current Projected SGPA
            </CardDescription>
            <CardTitle className="text-2xl font-black text-violet-600 dark:text-violet-400">
              {(plan.projectedSgpa - plan.gap).toFixed(2)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 pt-1 text-[11px] text-muted-foreground">
            Based on logged assessment marks
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/20 shadow-xs">
          <CardHeader className="p-3.5 pb-1">
            <CardDescription className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Total Term Workload
            </CardDescription>
            <CardTitle className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {plan.totalCredits} Credits
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 pt-1 text-[11px] text-muted-foreground">
            Across {plan.subjectPlans.length} enrolled courses
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-xs">
          <CardHeader className="p-3.5 pb-1">
            <CardDescription className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Goal Status
            </CardDescription>
            <CardTitle className="text-lg font-bold pt-0.5">
              {plan.gap <= 0 ? (
                <Badge variant="outline" className="text-xs px-2 py-0.5 bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-bold">
                  ✓ Target Already Hit
                </Badge>
              ) : plan.feasible ? (
                <Badge variant="outline" className="text-xs px-2 py-0.5 bg-blue-500/10 text-blue-600 border-blue-500/30 font-bold">
                  +{plan.gap.toFixed(2)} pts needed
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs px-2 py-0.5 bg-destructive/10 text-destructive border-destructive/30 font-bold">
                  Exceeds 10.0 Max
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 pt-1 text-[11px] text-muted-foreground">
            {plan.feasible ? 'Mathematically reachable' : 'Target is mathematically impossible'}
          </CardContent>
        </Card>
      </div>

      {/* 3. Credit-Weighted Optimization Table */}
      <Card className="border shadow-sm overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Scale className="h-4 w-4 text-primary" />
                Credit-Weighted Grade Allocation Matrix
              </CardTitle>
              <CardDescription className="text-xs">
                The optimization engine boosts higher-credit courses first to minimize required study effort across your term.
              </CardDescription>
            </div>

            <Link href="/calculator">
              <Button size="sm" variant="outline" className="text-xs h-8">
                <Calculator className="h-3.5 w-3.5 mr-1.5" />
                Open in Calculator
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          <Table className="min-w-[650px]">
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead className="w-[200px] font-bold text-xs">Course</TableHead>
                <TableHead className="w-[90px] font-bold text-xs text-center">Credits</TableHead>
                <TableHead className="w-[120px] font-bold text-xs text-center">Credit Weight</TableHead>
                <TableHead className="w-[120px] font-bold text-xs text-center">Current Grade</TableHead>
                <TableHead className="w-[140px] font-bold text-xs text-center">Target Recommended</TableHead>
                <TableHead className="w-[110px] font-bold text-xs text-right pr-4">Grade Lift</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plan.subjectPlans.map((sub) => {
                const isLifted = sub.pointsDelta > 0

                return (
                  <TableRow
                    key={sub.id}
                    className={`transition-colors ${isLifted ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-muted/30'}`}
                  >
                    {/* Course Code & Name */}
                    <TableCell className="font-semibold text-xs py-3.5">
                      <div className="text-foreground">{sub.code}</div>
                      <div className="text-[11px] text-muted-foreground line-clamp-1 font-normal">{sub.name}</div>
                    </TableCell>

                    {/* Credits */}
                    <TableCell className="text-center text-xs font-semibold py-3.5">
                      <Badge variant="outline" className="text-[10px] px-2 py-0">
                        {sub.credits} cr
                      </Badge>
                    </TableCell>

                    {/* Weight fraction bar */}
                    <TableCell className="py-3.5 text-center">
                      <div className="w-20 mx-auto space-y-1">
                        <Progress value={sub.creditWeightFraction * 100} className="h-1.5 rounded-full" />
                        <span className="text-[10px] text-muted-foreground block font-medium">
                          {(sub.creditWeightFraction * 100).toFixed(0)}%
                        </span>
                      </div>
                    </TableCell>

                    {/* Current Grade */}
                    <TableCell className="text-center text-xs py-3.5">
                      <Badge variant="secondary" className="text-xs font-semibold px-2 py-0.5">
                        {sub.currentGrade} ({sub.currentGpa} pts)
                      </Badge>
                    </TableCell>

                    {/* Target Recommended Grade */}
                    <TableCell className="text-center text-xs py-3.5">
                      <Badge 
                        variant="outline" 
                        className={`text-xs font-bold px-2.5 py-1 ${
                          isLifted 
                            ? 'bg-primary/10 text-primary border-primary/30' 
                            : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                        }`}
                      >
                        Grade {sub.recommendedGrade} ({sub.recommendedGpa} pts)
                      </Badge>
                    </TableCell>

                    {/* Grade Lift */}
                    <TableCell className="text-right pr-4 text-xs font-bold py-3.5">
                      {isLifted ? (
                        <span className="text-emerald-500 font-bold flex items-center justify-end gap-0.5">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                          +{sub.pointsDelta} pt
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Maintain</span>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
