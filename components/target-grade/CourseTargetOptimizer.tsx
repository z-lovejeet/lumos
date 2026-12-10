'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GradeRange } from '@/lib/calculations/sgpa'
import { CalculationComponent } from '@/lib/calculations/percentage'
import { calculateCourseTargetLadder, TargetLadderStep } from '@/lib/predictions/target-planner'
import {
  Target,
  ArrowCounterClockwise,
  CloudArrowDown,
  Sliders,
  Sparkle,
  CheckCircle,
  XCircle,
  TrendUp,
  BookOpen,
  ArrowRight,
} from '@phosphor-icons/react'

export interface SubjectWithMarksAndScheme {
  id: string
  name: string
  code: string
  credits: number
  category?: string
  markingScheme: {
    name?: string
    components: CalculationComponent[]
  } | null
  marks: {
    componentName: string
    maxMarks: number
    obtainedMarks?: number | null
  }[]
}

interface CourseTargetOptimizerProps {
  semesters: any[]
  gradeScale: GradeRange[]
  selectedSemesterId: string
  onSemesterChange: (semId: string) => void
}

export function CourseTargetOptimizer({
  semesters,
  gradeScale,
  selectedSemesterId,
  onSemesterChange
}: CourseTargetOptimizerProps) {
  const currentSemester = useMemo(() => {
    return semesters.find(s => s.id === selectedSemesterId) || semesters[0]
  }, [semesters, selectedSemesterId])

  const eligibleSubjects = useMemo(() => {
    return (currentSemester?.subjects || []).filter((s: any) => s.markingScheme?.components?.length > 0)
  }, [currentSemester])

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => {
    return eligibleSubjects[0]?.id || ''
  })

  // Ensure valid subject is selected when semester changes
  const activeSubject: SubjectWithMarksAndScheme | null = useMemo(() => {
    const found = eligibleSubjects.find((s: any) => s.id === selectedSubjectId)
    if (found) return found
    return eligibleSubjects[0] || null
  }, [eligibleSubjects, selectedSubjectId])

  // Simulated marks state { componentName: number | null }
  const [simulatedMarks, setSimulatedMarks] = useState<Record<string, number | null>>({})

  // Target Grade selected for detailed breakdown
  const [selectedTargetGrade, setSelectedTargetGrade] = useState<string>(() => {
    return gradeScale[0]?.grade || 'A+'
  })

  const components = useMemo(
    () => activeSubject?.markingScheme?.components || [],
    [activeSubject?.markingScheme?.components]
  )
  const marks = useMemo(
    () => activeSubject?.marks || [],
    [activeSubject?.marks]
  )

  // Reset simulated marks
  const handleReset = () => {
    setSimulatedMarks({})
  }

  // Import actual logged marks
  const handleImport = () => {
    const initial: Record<string, number | null> = {}
    marks.forEach(m => {
      if (m.obtainedMarks !== null && m.obtainedMarks !== undefined) {
        initial[m.componentName] = m.obtainedMarks
      }
    })
    setSimulatedMarks(initial)
  }

  // Interactive slider or input change
  const handleMarkChange = (compName: string, val: string, maxMarks: number) => {
    if (val === '') {
      setSimulatedMarks(prev => ({ ...prev, [compName]: null }))
      return
    }
    const num = parseFloat(val)
    if (!isNaN(num)) {
      const clamped = Math.max(0, Math.min(num, maxMarks))
      setSimulatedMarks(prev => ({ ...prev, [compName]: clamped }))
    }
  }

  // Calculate comprehensive target ladder and weight breakdown
  const analysis = useMemo(() => {
    if (!activeSubject || components.length === 0) return null
    return calculateCourseTargetLadder(components, marks, simulatedMarks, gradeScale)
  }, [activeSubject, components, marks, simulatedMarks, gradeScale])

  const activeLadderStep: TargetLadderStep | null = useMemo(() => {
    if (!analysis) return null
    return analysis.ladder.find(l => l.grade === selectedTargetGrade) || analysis.ladder[0] || null
  }, [analysis, selectedTargetGrade])

  if (eligibleSubjects.length === 0) {
    return (
      <Card className="clay-surface p-12 text-center space-y-4">
        <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
          <BookOpen className="h-7 w-7" weight="duotone" />
        </div>
        <div className="space-y-1.5">
          <CardTitle className="text-base font-bold">No Courses with Marking Schemes Found</CardTitle>
          <CardDescription className="text-xs max-w-md mx-auto">
            Add marking schemes (e.g. Midterm 30%, Endterm 50%, Quizzes 20%) to the courses in this semester to enable the Target Grade Optimizer.
          </CardDescription>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* 1. Term & Course Selectors Header */}
      <div className="clay-surface flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 p-4 rounded-3xl">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Semester Selector */}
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
                    onClick={() => {
                      onSemesterChange(sem.id)
                      setSimulatedMarks({})
                    }}
                    className={`text-xs h-8 px-3 ${isSelected ? 'font-semibold' : 'text-muted-foreground'}`}
                  >
                    {sem.name}
                  </Button>
                )
              })}
            </div>
          </div>

          <div className="h-4 w-px bg-border hidden sm:block" />

          {/* Subject Dropdown */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider shrink-0">
              Course:
            </span>
            <div className="min-w-[220px]">
              <Select
                value={activeSubject?.id || ''}
                onValueChange={(id) => {
                  if (!id) return
                  setSelectedSubjectId(id)
                  setSimulatedMarks({})
                }}
              >
                <SelectTrigger className="h-9 text-xs font-semibold">
                  <SelectValue placeholder="Select Course">
                    {activeSubject ? `${activeSubject.code} - ${activeSubject.name}` : 'Select Course'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {eligibleSubjects.map((sub: any) => (
                    <SelectItem key={sub.id} value={sub.id} className="text-xs">
                      {sub.code} · {sub.name} ({sub.credits} cr)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-end lg:self-auto shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={handleReset}
            className="text-xs h-8 text-muted-foreground hover:text-foreground gap-1.5"
            title="Reset simulated inputs"
          >
            <ArrowCounterClockwise className="h-3.5 w-3.5" />
            Reset
          </Button>

          <Button
            size="sm"
            variant="secondary"
            onClick={handleImport}
            className="text-xs h-8 font-semibold gap-1.5"
            title="Import existing marks from database"
          >
            <CloudArrowDown className="h-3.5 w-3.5" />
            Import Logged Marks
          </Button>
        </div>
      </div>

      {/* 2. Top Summary Barometer Cards */}
      {analysis && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="clay-surface">
            <CardHeader className="p-4 pb-1">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Current Performance
              </CardDescription>
              <CardTitle className="text-3xl font-bold pt-1 tabular-nums">
                {analysis.currentPercentageOnEvaluated.toFixed(1)}%
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1 text-xs text-muted-foreground">
              On evaluated assessments
            </CardContent>
          </Card>

          <Card className="clay-surface">
            <CardHeader className="p-4 pb-1">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Secured Weight
              </CardDescription>
              <CardTitle className="text-3xl font-bold text-primary pt-1 tabular-nums">
                {analysis.achievedWeight.toFixed(1)}%
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1 text-xs text-muted-foreground tabular-nums">
              Out of {analysis.evaluatedWeight.toFixed(0)}% evaluated so far
            </CardContent>
          </Card>

          <Card className="clay-surface">
            <CardHeader className="p-4 pb-1">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Remaining Weight
              </CardDescription>
              <CardTitle className="text-3xl font-bold text-secondary-accent pt-1 tabular-nums">
                {analysis.remainingWeight.toFixed(1)}%
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1 text-xs text-muted-foreground">
              Available in upcoming exams
            </CardContent>
          </Card>

          <Card className="clay-surface">
            <CardHeader className="p-4 pb-1">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Highest Reachable
              </CardDescription>
              <CardTitle className="text-3xl font-bold text-primary flex items-center gap-2 pt-1">
                {analysis.ladder.find(l => l.status !== 'impossible')?.grade || 'N/A'}
                <Sparkle className="h-4 w-4 text-primary" weight="fill" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1 text-xs text-muted-foreground tabular-nums">
              Max potential: {(analysis.achievedWeight + analysis.remainingWeight).toFixed(1)}%
            </CardContent>
          </Card>
        </div>
      )}

      {/* 3. Interactive Split Workspace: Assessment Simulators vs Goal Strategy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Assessment Simulators (5 cols) */}
        <Card className="clay-surface lg:col-span-5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-primary" weight="duotone" />
                  Assessment Marks & Sliders
                </CardTitle>
                <CardDescription className="text-xs">
                  Drag sliders or enter marks. Blank tests will be solved automatically.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3.5 pt-1">
            {components.map((comp) => {
              const currentVal = simulatedMarks[comp.name]
              const hasVal = currentVal !== null && currentVal !== undefined
              const numericVal = hasVal ? Number(currentVal) : 0
              const percentage = hasVal ? (numericVal / comp.maxMarks) * 100 : 0

              return (
                <div key={comp.name} className="clay-well p-3.5 rounded-2xl space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="font-semibold text-xs text-foreground">{comp.name}</span>
                      <span className="text-[11px] text-muted-foreground block tabular-nums">
                        Weight: <strong className="text-foreground">{comp.weight}%</strong> · Max: <strong>{comp.maxMarks}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Input
                        type="number"
                        step="0.5"
                        min="0"
                        max={comp.maxMarks}
                        placeholder="Auto"
                        value={hasVal ? currentVal : ''}
                        onChange={(e) => handleMarkChange(comp.name, e.target.value, comp.maxMarks)}
                        className="h-8 w-20 text-xs font-bold text-center tabular-nums"
                      />
                      <span className="text-xs text-muted-foreground tabular-nums">/ {comp.maxMarks}</span>
                    </div>
                  </div>

                  {/* Interactive Slider */}
                  <div className="pt-1 flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max={comp.maxMarks}
                      step="0.5"
                      value={hasVal ? numericVal : 0}
                      onChange={(e) => handleMarkChange(comp.name, e.target.value, comp.maxMarks)}
                      className="w-full accent-primary h-1.5 bg-muted-foreground/20 rounded-lg cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold w-10 text-right text-muted-foreground tabular-nums">
                      {hasVal ? `${percentage.toFixed(0)}%` : 'Auto'}
                    </span>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Right Column: Dynamic Goal Roadmap & Strategy (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Target Grade Selector & Strategy Card */}
          <Card className="clay-surface">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <CardTitle className="text-base font-bold flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" weight="duotone" />
                    Target Grade Strategy: Grade {selectedTargetGrade}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Required exam marks and strategy for your chosen target grade.
                  </CardDescription>
                </div>

                {/* Grade Selector Pills */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {analysis?.ladder.map((step) => {
                    const isSelected = step.grade === selectedTargetGrade
                    return (
                      <Button
                        key={step.grade}
                        size="sm"
                        variant={isSelected ? 'default' : 'outline'}
                        onClick={() => setSelectedTargetGrade(step.grade)}
                        className={`text-xs h-8 px-2.5 ${isSelected ? 'font-semibold' : 'text-muted-foreground'}`}
                      >
                        {step.grade}
                      </Button>
                    )
                  })}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-1">
              {activeLadderStep && (
                <>
                  {/* Status Banner */}
                  {activeLadderStep.status === 'secured' && (
                    <div className="clay-well p-4 rounded-2xl border border-primary/25 text-primary flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 shrink-0" weight="fill" />
                      <div className="text-xs">
                        <p className="font-bold">Target Grade {activeLadderStep.grade} Secured</p>
                        <p className="text-muted-foreground text-[11px] mt-0.5 tabular-nums">
                          You have already accumulated {activeLadderStep.achievedWeight.toFixed(1)}% marks, surpassing the minimum threshold of {activeLadderStep.minPercentage}%.
                        </p>
                      </div>
                    </div>
                  )}

                  {activeLadderStep.status === 'impossible' && (
                    <div className="clay-well p-4 rounded-2xl border border-destructive/25 text-destructive flex items-center gap-3">
                      <XCircle className="h-5 w-5 shrink-0" weight="fill" />
                      <div className="text-xs">
                        <p className="font-bold">Grade {activeLadderStep.grade} is Mathematically Impossible</p>
                        <p className="opacity-90 text-[11px] mt-0.5 tabular-nums">
                          You need {activeLadderStep.neededWeight.toFixed(1)}% more weight, but only {activeLadderStep.remainingWeight.toFixed(1)}% remains in upcoming assessments.
                        </p>
                      </div>
                    </div>
                  )}

                  {(activeLadderStep.status === 'easy' || activeLadderStep.status === 'moderate' || activeLadderStep.status === 'challenging') && (
                    <div className="clay-well p-4 rounded-2xl border border-primary/20 space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">Effort Required:</span>
                          <Badge
                            variant="outline"
                            className={`text-[11px] px-2.5 py-0 font-semibold tabular-nums ${
                              activeLadderStep.status === 'easy'
                                ? 'bg-primary/10 text-primary border-primary/25'
                                : activeLadderStep.status === 'moderate'
                                ? 'bg-primary/10 text-primary border-primary/20'
                                : 'bg-secondary-accent/12 text-secondary-accent border-secondary-accent/25'
                            }`}
                          >
                            {activeLadderStep.status.toUpperCase()} ({activeLadderStep.requiredRemainingPercentage.toFixed(0)}% avg on remaining)
                          </Badge>
                        </div>
                        <span className="text-muted-foreground text-[11px] tabular-nums">
                          Need <strong className="text-foreground">{activeLadderStep.neededWeight.toFixed(1)}%</strong> more weight
                        </span>
                      </div>

                      <Progress value={activeLadderStep.requiredRemainingPercentage} className="h-2 rounded-full" />

                      {/* Required Mark Breakdown Per Assessment */}
                      <div className="space-y-2 pt-2 border-t border-border/50">
                        <span className="text-xs font-bold text-foreground block">
                          Recommended Scores in Remaining Exams:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {Object.entries(activeLadderStep.distribution).map(([compName, targetScore]) => {
                            const comp = components.find(c => c.name === compName)
                            if (!comp) return null
                            const pct = (targetScore / comp.maxMarks) * 100

                            return (
                              <div key={compName} className="p-3 rounded-2xl bg-card border border-border/70 flex justify-between items-center text-xs tabular-nums">
                                <div>
                                  <span className="font-semibold block text-foreground">{compName}</span>
                                  <span className="text-[11px] text-muted-foreground">{pct.toFixed(0)}% of max</span>
                                </div>
                                <div className="text-right font-bold text-sm text-primary">
                                  {targetScore.toFixed(1)} <span className="text-xs font-normal text-muted-foreground">/ {comp.maxMarks}</span>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Complete Grade Ladder Overview */}
          <Card className="clay-surface">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <TrendUp className="h-4 w-4 text-primary" weight="duotone" />
                All Grades Feasibility Ladder
              </CardTitle>
              <CardDescription className="text-xs">
                Quick comparison of what each letter grade requires.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {analysis?.ladder.map((step) => {
                  return (
                    <div
                      key={step.grade}
                      onClick={() => setSelectedTargetGrade(step.grade)}
                      className={`p-3.5 px-5 flex items-center justify-between hover:bg-muted/35 cursor-pointer transition-colors ${
                        step.grade === selectedTargetGrade ? 'bg-primary/5 font-semibold' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="clay-well h-8 w-8 rounded-xl flex items-center justify-center font-bold text-primary text-xs">
                          {step.grade}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-foreground tabular-nums">
                            Grade {step.grade} ({step.gpaValue} pts)
                          </span>
                          <span className="text-[11px] text-muted-foreground block tabular-nums">
                            Min threshold: {step.minPercentage}%
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 tabular-nums">
                        {step.status === 'secured' && (
                          <Badge variant="outline" className="text-[11px] bg-primary/10 text-primary border-primary/25">
                            Secured
                          </Badge>
                        )}
                        {step.status === 'easy' && (
                          <Badge variant="outline" className="text-[11px] bg-primary/10 text-primary border-primary/25">
                            Easy ({step.requiredRemainingPercentage.toFixed(0)}%)
                          </Badge>
                        )}
                        {step.status === 'moderate' && (
                          <Badge variant="outline" className="text-[11px] bg-primary/10 text-primary border-primary/20">
                            Moderate ({step.requiredRemainingPercentage.toFixed(0)}%)
                          </Badge>
                        )}
                        {step.status === 'challenging' && (
                          <Badge variant="outline" className="text-[11px] bg-secondary-accent/12 text-secondary-accent border-secondary-accent/25">
                            Challenging ({step.requiredRemainingPercentage.toFixed(0)}%)
                          </Badge>
                        )}
                        {step.status === 'impossible' && (
                          <Badge variant="outline" className="text-[11px] bg-destructive/10 text-destructive border-destructive/25">
                            Impossible
                          </Badge>
                        )}
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-50" />
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
