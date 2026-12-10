'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import { GradeRange, getGradeFromPercentage } from '@/lib/calculations/sgpa'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import { calculateSemesterSgpaTarget, SemesterSubjectForPlanner } from '@/lib/predictions/target-planner'
import {
  ArrowUpRight,
  Scales,
  Calculator,
} from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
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
      <div className="clay-surface flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 p-4 rounded-3xl">
        {/* Semester Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider shrink-0">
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
                  className={`text-xs h-8 px-3 ${isSelected ? 'font-semibold' : 'text-muted-foreground'}`}
                >
                  {sem.name}
                </Button>
              )
            })}
          </div>
        </div>

        {/* Preset Target SGPA Quick Chips */}
        <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider shrink-0">
            Target Presets:
          </span>
          <div className="flex items-center gap-1.5">
            {presetTargets.map((pt) => {
              const isSelected = Math.abs(targetSgpa - pt) < 0.05
              return (
                <Button
                  key={pt}
                  size="sm"
                  variant={isSelected ? 'default' : 'outline'}
                  onClick={() => setTargetSgpaStr(pt.toFixed(1))}
                  className={`text-xs h-8 px-2.5 tabular-nums ${isSelected ? 'font-semibold' : 'text-muted-foreground'}`}
                >
                  {pt.toFixed(1)}
                </Button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="clay-surface">
          <CardHeader className="p-4 pb-1">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Target Term SGPA
            </CardDescription>
            <div className="flex items-baseline gap-2 pt-1">
              <Input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={targetSgpaStr}
                onChange={(e) => setTargetSgpaStr(e.target.value)}
                className="h-9 w-24 text-lg font-bold px-2.5 border-primary/40 tabular-nums"
              />
              <span className="text-xs text-muted-foreground tabular-nums">/ 10.00</span>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-muted-foreground">
            Adjust target to recalculate subject requirements
          </CardContent>
        </Card>

        <Card className="clay-surface">
          <CardHeader className="p-4 pb-1">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Current Projected SGPA
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-primary pt-1 tabular-nums">
              {(plan.projectedSgpa - plan.gap).toFixed(2)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-muted-foreground">
            Based on logged assessment marks
          </CardContent>
        </Card>

        <Card className="clay-surface">
          <CardHeader className="p-4 pb-1">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Term Workload
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-foreground pt-1 tabular-nums">
              {plan.totalCredits} <span className="text-sm font-normal text-muted-foreground">Credits</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-muted-foreground tabular-nums">
            Across {plan.subjectPlans.length} enrolled courses
          </CardContent>
        </Card>

        <Card className="clay-surface">
          <CardHeader className="p-4 pb-1">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Goal Status
            </CardDescription>
            <CardTitle className="text-lg font-bold pt-1.5">
              {plan.gap <= 0 ? (
                <Badge variant="outline" className="text-xs px-2.5 py-0.5 bg-primary/10 text-primary border-primary/25 font-semibold">
                  Target Already Hit
                </Badge>
              ) : plan.feasible ? (
                <Badge variant="outline" className="text-xs px-2.5 py-0.5 bg-secondary-accent/12 text-secondary-accent border-secondary-accent/25 font-semibold tabular-nums">
                  +{plan.gap.toFixed(2)} pts needed
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs px-2.5 py-0.5 bg-destructive/10 text-destructive border-destructive/25 font-semibold">
                  Exceeds 10.0 Max
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-muted-foreground">
            {plan.feasible ? 'Mathematically reachable' : 'Target is mathematically impossible'}
          </CardContent>
        </Card>
      </div>

      {/* 3. Credit-Weighted Optimization Table */}
      <Card className="clay-surface overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Scales className="h-4 w-4 text-primary" weight="duotone" />
                Credit-Weighted Grade Allocation Matrix
              </CardTitle>
              <CardDescription className="text-xs">
                The optimization engine boosts higher-credit courses first to minimize required study effort across your term.
              </CardDescription>
            </div>

            <Link
              href="/calculator"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'text-xs gap-1.5 shrink-0')}
            >
              <Calculator className="h-3.5 w-3.5" />
              Open in Calculator
            </Link>
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          <Table className="min-w-[650px]">
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[200px] font-semibold text-xs">Course</TableHead>
                <TableHead className="w-[90px] font-semibold text-xs text-center">Credits</TableHead>
                <TableHead className="w-[120px] font-semibold text-xs text-center">Credit Weight</TableHead>
                <TableHead className="w-[120px] font-semibold text-xs text-center">Current Grade</TableHead>
                <TableHead className="w-[140px] font-semibold text-xs text-center">Target Recommended</TableHead>
                <TableHead className="w-[110px] font-semibold text-xs text-right pr-5">Grade Lift</TableHead>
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
                      <div className="font-mono text-foreground">{sub.code}</div>
                      <div className="text-[11px] text-muted-foreground line-clamp-1 font-normal">{sub.name}</div>
                    </TableCell>

                    {/* Credits */}
                    <TableCell className="text-center text-xs font-semibold py-3.5 tabular-nums">
                      <Badge variant="outline" className="text-[11px] px-2 py-0">
                        {sub.credits} cr
                      </Badge>
                    </TableCell>

                    {/* Weight fraction bar */}
                    <TableCell className="py-3.5 text-center tabular-nums">
                      <div className="w-20 mx-auto space-y-1">
                        <Progress value={sub.creditWeightFraction * 100} className="h-1.5 rounded-full" />
                        <span className="text-[10px] text-muted-foreground block font-medium">
                          {(sub.creditWeightFraction * 100).toFixed(0)}%
                        </span>
                      </div>
                    </TableCell>

                    {/* Current Grade */}
                    <TableCell className="text-center text-xs py-3.5 tabular-nums">
                      <Badge variant="secondary" className="text-xs font-semibold px-2.5 py-0.5">
                        {sub.currentGrade} ({sub.currentGpa} pts)
                      </Badge>
                    </TableCell>

                    {/* Target Recommended Grade */}
                    <TableCell className="text-center text-xs py-3.5 tabular-nums">
                      <Badge
                        variant="outline"
                        className="text-xs font-bold px-2.5 py-0.5 bg-primary/10 text-primary border-primary/25"
                      >
                        Grade {sub.recommendedGrade} ({sub.recommendedGpa} pts)
                      </Badge>
                    </TableCell>

                    {/* Grade Lift */}
                    <TableCell className="text-right pr-5 text-xs font-bold py-3.5 tabular-nums">
                      {isLifted ? (
                        <span className="text-primary font-bold inline-flex items-center justify-end gap-0.5">
                          <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
                          +{sub.pointsDelta} pt
                        </span>
                      ) : (
                        <span className="text-muted-foreground font-medium">Maintain</span>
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
