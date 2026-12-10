'use client'

import { useState, useMemo, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { GradeRange, calculateSGPA, getGradeFromPercentage, SubjectForSGPA } from '@/lib/calculations/sgpa'
import { calculateCGPA, SemesterForCGPA, BaselineMetrics } from '@/lib/calculations/cgpa'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Medal,
  FloppyDisk,
  ArrowCounterClockwise,
  ArrowUp,
  ArrowDown,
  SlidersHorizontal,
  CircleNotch,
  Sparkle,
  BookOpen,
  GearSix,
} from '@phosphor-icons/react'
import { updateSubjectSavedGrade, batchUpdateSubjectGrades, updateAcademicBaseline, saveCGPA, saveSGPA } from '../profile/actions'
import { toast } from 'sonner'
import Link from 'next/link'

interface CalculatorClientProps {
  semesters: any[]
  gradeScale: any[]
  baselineSettings?: {
    savedCGPA?: number | null
    savedSGPA?: number | null
    baselineCGPA?: number | null
    baselineCredits?: number | null
    targetSGPA?: number | null
    targetCGPA?: number | null
  }
}

export function CalculatorClient({ semesters, gradeScale: rawGradeScale, baselineSettings }: CalculatorClientProps) {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [isSavingBaseline, setIsSavingBaseline] = useState(false)
  const [showBaselineSettings, setShowBaselineSettings] = useState(false)

  // Baseline credentials state
  const [baselineCGPA, setBaselineCGPA] = useState<string>(baselineSettings?.baselineCGPA ? String(baselineSettings.baselineCGPA) : '')
  const [baselineCredits, setBaselineCredits] = useState<string>(baselineSettings?.baselineCredits ? String(baselineSettings.baselineCredits) : '')
  const [targetSGPA, setTargetSGPA] = useState<string>(baselineSettings?.targetSGPA ? String(baselineSettings.targetSGPA) : '8.0')

  // Normalized Grade Scale
  const scaleRanges: GradeRange[] = useMemo(() => {
    const sorted = rawGradeScale.map((g: any) => ({
      grade: g.grade,
      minPercentage: g.minPercent,
      maxPercentage: 100,
      gpaValue: g.point
    })).sort((a: any, b: any) => b.minPercentage - a.minPercentage)

    for (let i = 1; i < sorted.length; i++) {
      sorted[i].maxPercentage = sorted[i - 1].minPercentage - 0.01
    }
    if (sorted.length > 0) sorted[0].maxPercentage = 100
    return sorted
  }, [rawGradeScale])

  // Selected Semester ID (defaults to active term or latest)
  const defaultSemId = useMemo(() => {
    const active = semesters.find(s => s.status === 'active')
    return active ? active.id : (semesters[semesters.length - 1]?.id || '')
  }, [semesters])

  const [selectedSemesterId, setSelectedSemesterId] = useState<string>(defaultSemId)

  // Global manual grade overrides map { subjectId: gradeString | null }
  const [subjectOverrides, setSubjectOverrides] = useState<Record<string, string | null>>(() => {
    const initial: Record<string, string | null> = {}
    semesters.forEach(sem => {
      if (sem.subjects) {
        sem.subjects.forEach((sub: any) => {
          if (sub.savedGrade) initial[sub.id] = sub.savedGrade
        })
      }
    })
    return initial
  })

  // Selected Semester object
  const selectedSemester = useMemo(() => {
    return semesters.find(s => s.id === selectedSemesterId) || semesters[0]
  }, [semesters, selectedSemesterId])

  // Active Baseline Metrics
  const activeBaseline: BaselineMetrics | null = useMemo(() => {
    const c = parseFloat(baselineCredits)
    const g = parseFloat(baselineCGPA)
    if (!isNaN(c) && !isNaN(g) && c > 0 && g > 0) {
      return { cgpa: g, credits: c }
    }
    return null
  }, [baselineCredits, baselineCGPA])

  // Real-time calculation of ALL semesters & CGPA
  const { semesterCalculations, cumulativeCGPA, totalCreditsAccumulated } = useMemo(() => {
    const semCalcs: Record<string, { sgpa: number; totalCredits: number; subjects: any[] }> = {}
    const cgpaSemesters: SemesterForCGPA[] = []
    let totalCreds = activeBaseline?.credits || 0

    semesters.forEach(sem => {
      let semCredits = 0
      const subjectsForSgpa: SubjectForSGPA[] = []
      const detailedSubjects: any[] = []

      sem.subjects.forEach((sub: any) => {
        semCredits += sub.credits
        const savedGrade = subjectOverrides[sub.id] !== undefined ? subjectOverrides[sub.id] : (sub.savedGrade || null)
        const components = (sub.markingScheme?.components || []) as CalculationComponent[]
        const marks = sub.marks || []
        const currentPct = calculateSubjectPercentage(marks, components)
        const autoGrade = getGradeFromPercentage(currentPct, scaleRanges)

        detailedSubjects.push({
          ...sub,
          currentPercentage: currentPct,
          autoGrade,
          effectiveGrade: savedGrade || autoGrade,
          isOverridden: savedGrade !== null
        })

        if (savedGrade) {
          const scaleItem = scaleRanges.find(g => g.grade === savedGrade)
          if (scaleItem) {
            subjectsForSgpa.push({ credits: sub.credits, gpaValue: scaleItem.gpaValue })
          } else {
            subjectsForSgpa.push({ credits: sub.credits, percentage: 0 })
          }
        } else {
          subjectsForSgpa.push({ credits: sub.credits, percentage: currentPct })
        }
      })

      const sgpa = calculateSGPA(subjectsForSgpa, scaleRanges)
      semCalcs[sem.id] = { sgpa, totalCredits: semCredits, subjects: detailedSubjects }
      totalCreds += semCredits
      cgpaSemesters.push({ sgpa, totalCredits: semCredits })
    })

    const cgpa = calculateCGPA(cgpaSemesters, activeBaseline)

    return {
      semesterCalculations: semCalcs,
      cumulativeCGPA: cgpa,
      totalCreditsAccumulated: totalCreds
    }
  }, [semesters, subjectOverrides, scaleRanges, activeBaseline])

  // Current selected semester's live calculated metrics
  const currentSemCalc = semesterCalculations[selectedSemesterId] || { sgpa: 0, totalCredits: 0, subjects: [] }

  // Handlers for grade changes
  const handleGradeChange = (subjectId: string, grade: string | null) => {
    setSubjectOverrides(prev => ({
      ...prev,
      [subjectId]: grade === 'auto' || !grade ? null : grade
    }))
  }

  const handleNudge = (subjectId: string, currentGrade: string, direction: 'up' | 'down') => {
    const sortedGrades = scaleRanges.map(g => g.grade)
    const currentIndex = sortedGrades.indexOf(currentGrade)
    if (currentIndex === -1) return

    let targetIndex = currentIndex
    if (direction === 'up' && currentIndex > 0) {
      targetIndex = currentIndex - 1
    } else if (direction === 'down' && currentIndex < sortedGrades.length - 1) {
      targetIndex = currentIndex + 1
    }

    if (targetIndex !== currentIndex) {
      handleGradeChange(subjectId, sortedGrades[targetIndex])
    }
  }

  // Save changes to Supabase Database
  const handleSaveToDatabase = async () => {
    setIsSaving(true)
    try {
      // Build overrides payload across ALL semesters
      const overrides: Record<string, string | null> = {}
      semesters.forEach(sem => {
        sem.subjects?.forEach((sub: any) => {
          if (subjectOverrides[sub.id] !== undefined) {
            overrides[sub.id] = subjectOverrides[sub.id]
          }
        })
      })

      const [res, cgpaRes, sgpaRes] = await Promise.all([
        batchUpdateSubjectGrades(overrides),
        saveCGPA(cumulativeCGPA),
        saveSGPA(currentSemCalc.sgpa)
      ])

      const err = res?.error || cgpaRes?.error || sgpaRes?.error
      if (err) {
        toast.error(err)
      } else {
        toast.success(`Saved! CGPA (${cumulativeCGPA.toFixed(2)}) & Term SGPA (${currentSemCalc.sgpa.toFixed(2)}) saved successfully!`)
        router.refresh()
      }
    } catch (e: any) {
      toast.error(e?.message || 'Failed to sync grades to database.')
    } finally {
      setIsSaving(false)
    }
  }

  // Reset selected semester to auto-calculated marks
  const handleResetToAuto = async () => {
    const overrides: Record<string, string | null> = {}
    currentSemCalc.subjects.forEach(sub => {
      overrides[sub.id] = null
      handleGradeChange(sub.id, null)
    })

    try {
      await batchUpdateSubjectGrades(overrides)
      toast.success('Reset all subjects in this semester to auto-calculated marks.')
      router.refresh()
    } catch {
      toast.error('Failed to reset grades.')
    }
  }

  // Save Baseline Settings
  const handleSaveBaseline = async () => {
    setIsSavingBaseline(true)
    try {
      const parsedCGPA = baselineCGPA ? parseFloat(baselineCGPA) : null
      const parsedCredits = baselineCredits ? parseFloat(baselineCredits) : null
      const parsedTarget = targetSGPA ? parseFloat(targetSGPA) : null

      const res = await updateAcademicBaseline({
        baselineCGPA: parsedCGPA,
        baselineCredits: parsedCredits,
        targetSGPA: parsedTarget
      })

      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success('Academic baseline and target settings saved successfully!')
        setShowBaselineSettings(false)
        router.refresh()
      }
    } catch {
      toast.error('Failed to save settings.')
    } finally {
      setIsSavingBaseline(false)
    }
  }

  if (semesters.length === 0) {
    return (
      <Card className="clay-surface p-12 text-center space-y-4">
        <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
          <BookOpen className="h-7 w-7" weight="duotone" />
        </div>
        <div className="space-y-1.5">
          <CardTitle className="text-xl">No Semesters Found</CardTitle>
          <CardDescription>Add a semester and courses to start using the GPA Calculator engine.</CardDescription>
        </div>
        <div>
          <Link href="/semesters" className={buttonVariants({ size: 'default' })}>
            Set Up First Semester
          </Link>
        </div>
      </Card>
    )
  }

  // Academic Standing Tier
  const getStandingBadge = (gpa: number) => {
    if (gpa >= 9.0) return { label: 'Outstanding (Honors)', color: 'bg-primary/10 text-primary border-primary/25' }
    if (gpa >= 8.0) return { label: 'First Class with Distinction', color: 'bg-primary/10 text-primary border-primary/20' }
    if (gpa >= 6.5) return { label: 'First Class', color: 'bg-secondary-accent/12 text-secondary-accent border-secondary-accent/25' }
    if (gpa >= 5.0) return { label: 'Second Class', color: 'bg-warning/12 text-warning-foreground border-warning/30' }
    return { label: 'Academic Alert', color: 'bg-destructive/10 text-destructive border-destructive/25' }
  }

  const standing = getStandingBadge(cumulativeCGPA)

  return (
    <div className="space-y-6">
      {/* 1. Hero Stat Barometer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Selected Semester SGPA */}
        <Card className="clay-surface">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start gap-2">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Term SGPA
              </CardDescription>
              <Badge variant="secondary" className="text-[11px] font-medium">
                {selectedSemester?.name}
              </Badge>
            </div>
            <CardTitle className="text-4xl font-bold tracking-tight flex items-baseline gap-2 pt-1 tabular-nums">
              <span>{currentSemCalc.sgpa.toFixed(2)}</span>
              <span className="text-xs font-normal text-muted-foreground">/ 10.00</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-1 pt-0">
            <div className="flex justify-between items-center tabular-nums">
              <span>Semester Workload</span>
              <span className="font-semibold text-foreground">{currentSemCalc.totalCredits} Credits</span>
            </div>
          </CardContent>
        </Card>

        {/* Degree Cumulative CGPA */}
        <Card className="clay-surface">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Cumulative CGPA
              </CardDescription>
              <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
                <Medal className="h-4 w-4" weight="duotone" />
              </div>
            </div>
            <CardTitle className="text-4xl font-bold tracking-tight flex items-baseline gap-2 pt-1 tabular-nums">
              <span className="text-primary">{cumulativeCGPA.toFixed(2)}</span>
              <span className="text-xs font-normal text-muted-foreground">/ 10.00</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-1 pt-0">
            <div className="flex justify-between items-center tabular-nums">
              <span>Total Degree Credits</span>
              <span className="font-semibold text-foreground">{totalCreditsAccumulated} Credits</span>
            </div>
          </CardContent>
        </Card>

        {/* Academic Standing & Target */}
        <Card className="clay-surface sm:col-span-2 lg:col-span-1">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Degree Standing
              </CardDescription>
              <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-secondary-accent">
                <Sparkle className="h-4 w-4" weight="duotone" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold tracking-tight pt-1">
              <Badge variant="outline" className={`text-xs px-3 py-1 font-semibold ${standing.color}`}>
                {standing.label}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-1 pt-2">
            <div className="flex justify-between items-center tabular-nums">
              <span>Target SGPA: {parseFloat(targetSGPA || '8.0').toFixed(1)}</span>
              <span className={currentSemCalc.sgpa >= parseFloat(targetSGPA || '8.0') ? 'text-primary font-semibold' : 'text-secondary-accent font-semibold'}>
                {currentSemCalc.sgpa >= parseFloat(targetSGPA || '8.0') ? 'Target Achieved' : `${(parseFloat(targetSGPA || '8.0') - currentSemCalc.sgpa).toFixed(2)} pts needed`}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 2. Interactive Semester Switcher & Database Sync Bar */}
      <div className="clay-surface rounded-3xl p-4 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider shrink-0">
            Select Term:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {semesters.map((sem) => {
              const isSelected = sem.id === selectedSemesterId
              return (
                <Button
                  key={sem.id}
                  size="sm"
                  variant={isSelected ? 'default' : 'outline'}
                  onClick={() => setSelectedSemesterId(sem.id)}
                  className={`text-xs h-8 px-3 ${isSelected ? 'font-semibold' : 'text-muted-foreground'}`}
                >
                  {sem.name}
                  {sem.status === 'active' && (
                    <span className="ml-1.5 text-[10px] px-1.5 py-0 rounded-full bg-primary-foreground/20 text-current">
                      Active
                    </span>
                  )}
                </Button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowBaselineSettings(!showBaselineSettings)}
            className="text-xs h-9 gap-1.5"
          >
            <GearSix className="h-3.5 w-3.5 text-muted-foreground" />
            Transfer & Target Credits
          </Button>

          <Button
            size="sm"
            onClick={handleSaveToDatabase}
            disabled={isSaving}
            className="text-xs h-9 font-semibold gap-1.5"
          >
            {isSaving ? (
              <CircleNotch className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FloppyDisk className="h-3.5 w-3.5" />
            )}
            Save & Calculate CGPA
          </Button>
        </div>
      </div>

      {/* Baseline & Target Credits Settings Drawer */}
      {showBaselineSettings && (
        <Card className="clay-surface border-primary/25 p-5">
          <div className="space-y-4">
            <div>
              <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                <GearSix className="h-4 w-4 text-primary" weight="duotone" />
                Transfer Credits & Prior Baseline Configuration
              </h4>
              <p className="text-xs text-muted-foreground mt-1">
                If you joined university with transfer credits or started using Lumos mid-degree, enter your prior cumulative CGPA and credits below to automatically blend them into all degree calculations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              <div>
                <Label className="text-xs font-semibold">Prior Baseline CGPA</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="e.g. 8.45"
                  value={baselineCGPA}
                  onChange={(e) => setBaselineCGPA(e.target.value)}
                  className="h-9 text-xs mt-1.5 tabular-nums"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Prior Baseline Credits</Label>
                <Input
                  type="number"
                  step="1"
                  min="0"
                  placeholder="e.g. 40"
                  value={baselineCredits}
                  onChange={(e) => setBaselineCredits(e.target.value)}
                  className="h-9 text-xs mt-1.5 tabular-nums"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Target Term SGPA</Label>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  placeholder="e.g. 8.5"
                  value={targetSGPA}
                  onChange={(e) => setTargetSGPA(e.target.value)}
                  className="h-9 text-xs mt-1.5 tabular-nums"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowBaselineSettings(false)}
                className="text-xs h-8"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveBaseline}
                disabled={isSavingBaseline}
                className="text-xs h-8 font-semibold gap-1.5"
              >
                {isSavingBaseline ? <CircleNotch className="h-3.5 w-3.5 animate-spin" /> : null}
                Save Baseline Settings
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* 3. Course Breakdown Table with Live Curve Manager */}
      <Card className="clay-surface overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-primary" weight="duotone" />
                {selectedSemester?.name} Course Performance & Curve Tuner
              </CardTitle>
              <CardDescription className="text-xs">
                Auto-calculated from logged marks. Use nudge buttons or grade dropdowns to test grading curves with live SGPA and CGPA recalculation.
              </CardDescription>
            </div>

            <Button
              size="sm"
              variant="ghost"
              onClick={handleResetToAuto}
              className="text-xs h-8 text-muted-foreground hover:text-foreground shrink-0 gap-1.5"
            >
              <ArrowCounterClockwise className="h-3.5 w-3.5" />
              Reset Term to Auto Marks
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          <Table className="min-w-[650px]">
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[180px] font-semibold text-xs">Course</TableHead>
                <TableHead className="w-[80px] font-semibold text-xs text-center">Credits</TableHead>
                <TableHead className="w-[120px] font-semibold text-xs text-center">Logged Marks</TableHead>
                <TableHead className="w-[120px] font-semibold text-xs text-center">Auto Grade</TableHead>
                <TableHead className="w-[170px] font-semibold text-xs text-center">Curve & Override</TableHead>
                <TableHead className="w-[100px] font-semibold text-xs text-right pr-5">Effective GPA</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentSemCalc.subjects.map((sub) => {
                const isOverridden = sub.isOverridden
                const effectiveGpa = scaleRanges.find(g => g.grade === sub.effectiveGrade)?.gpaValue || 0

                return (
                  <TableRow
                    key={sub.id}
                    className={`transition-colors ${isOverridden ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-muted/30'}`}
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

                    {/* Logged Marks */}
                    <TableCell className="text-center text-xs py-3.5 tabular-nums">
                      <span className="font-bold text-foreground">{sub.currentPercentage.toFixed(1)}%</span>
                    </TableCell>

                    {/* Auto Grade */}
                    <TableCell className="text-center text-xs py-3.5">
                      <Badge variant="secondary" className="text-xs font-semibold px-2.5 py-0.5">
                        Grade {sub.autoGrade}
                      </Badge>
                    </TableCell>

                    {/* Curve & Override Controls */}
                    <TableCell className="py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 rounded-full"
                          title="Curve Up (+1 Grade)"
                          onClick={() => handleNudge(sub.id, sub.effectiveGrade, 'up')}
                        >
                          <ArrowUp className="h-3.5 w-3.5 text-primary" weight="bold" />
                        </Button>
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 rounded-full"
                          title="Curve Down (-1 Grade)"
                          onClick={() => handleNudge(sub.id, sub.effectiveGrade, 'down')}
                        >
                          <ArrowDown className="h-3.5 w-3.5 text-destructive" weight="bold" />
                        </Button>

                        <div className="w-[110px]">
                          <Select
                            value={sub.isOverridden ? (subjectOverrides[sub.id] || 'auto') : 'auto'}
                            onValueChange={(val) => handleGradeChange(sub.id, val)}
                          >
                            <SelectTrigger className="h-8 text-xs font-semibold px-2.5">
                              <SelectValue placeholder="Auto">
                                {sub.isOverridden ? `${sub.effectiveGrade} (Manual)` : 'Auto'}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="auto">Auto ({sub.autoGrade})</SelectItem>
                              {scaleRanges.map((g) => (
                                <SelectItem key={g.grade} value={g.grade}>
                                  {g.grade} ({g.gpaValue} pts)
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </TableCell>

                    {/* Effective GPA Points */}
                    <TableCell className="text-right pr-5 text-xs font-bold py-3.5 tabular-nums">
                      <span className={isOverridden ? 'text-primary' : 'text-foreground'}>
                        {effectiveGpa.toFixed(1)} pts
                      </span>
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
