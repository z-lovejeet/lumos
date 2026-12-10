'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { calculateSGPA, getGradeFromPercentage, SubjectForSGPA, GradeRange } from '@/lib/calculations/sgpa'
import { predictGrade } from '@/lib/predictions/grade-predictor'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import {
  TrendUp,
  TrendDown,
  Minus,
  Medal,
  BookOpen,
  CalendarBlank,
  WarningCircle,
} from '@phosphor-icons/react'

interface SubjectData {
  id: string
  name: string
  code: string
  credits: number
  category?: string
  savedGrade?: string | null
  totalClassesConducted?: number
  totalClassesAttended?: number
  markingScheme?: {
    components: any[]
  } | null
  marks?: {
    componentName: string
    obtainedMarks: number | null
    maxMarks: number
  }[]
  attendance?: {
    attended: boolean
  }[]
}

interface SemesterData {
  id: string
  number: number
  name: string
  status: string
  subjects: SubjectData[]
}

interface CompareClientProps {
  semesters: SemesterData[]
  gradeScale: GradeRange[]
}

export function CompareClient({ semesters, gradeScale }: CompareClientProps) {
  // Default to the last two semesters (or the first two if only 2)
  const defaultSem1 = semesters.length >= 2 ? semesters[semesters.length - 1].id : semesters[0]?.id || ''
  const defaultSem2 = semesters.length >= 2 ? semesters[semesters.length - 2].id : semesters[1]?.id || ''

  const [sem1Id, setSem1Id] = useState<string>(defaultSem1)
  const [sem2Id, setSem2Id] = useState<string>(defaultSem2)

  const sem1 = useMemo(() => semesters.find(s => s.id === sem1Id) || semesters[0], [semesters, sem1Id])
  const sem2 = useMemo(() => semesters.find(s => s.id === sem2Id) || semesters[1] || semesters[0], [semesters, sem2Id])

  // Calculate comprehensive metrics for a semester
  const calculateMetrics = (sem: SemesterData | undefined) => {
    if (!sem || !sem.subjects || sem.subjects.length === 0) {
      return {
        sgpa: 0,
        credits: 0,
        subjectCount: 0,
        attendancePercentage: 0,
        hasAttendance: false,
        topSubject: null as { name: string; code: string; grade: string; score: number } | null,
        weakestSubject: null as { name: string; code: string; grade: string; score: number } | null,
        subjectDetails: [] as {
          id: string
          name: string
          code: string
          credits: number
          grade: string
          score: number
          attendancePct: number
        }[]
      }
    }

    const semSgpaSubs: SubjectForSGPA[] = []
    let topSubject: { name: string; code: string; grade: string; score: number } | null = null
    let weakestSubject: { name: string; code: string; grade: string; score: number } | null = null
    let totalCredits = 0
    let totalAttended = 0
    let totalConducted = 0

    const subjectDetails = sem.subjects.map((sub) => {
      totalCredits += sub.credits

      // Attendance
      let conducted = sub.totalClassesConducted || 0
      let attended = sub.totalClassesAttended || 0
      if (sub.attendance && sub.attendance.length > 0) {
        conducted += sub.attendance.length
        attended += sub.attendance.filter(a => a.attended).length
      }
      totalConducted += conducted
      totalAttended += attended
      const attendancePct = conducted > 0 ? Math.round((attended / conducted) * 100) : 100

      let finalScore = 0
      let finalGrade = 'N/A'

      if (sub.savedGrade) {
        finalGrade = sub.savedGrade
        const scaleItem = gradeScale.find(g => g.grade === sub.savedGrade)
        if (scaleItem) {
          finalScore = scaleItem.minPercentage
          semSgpaSubs.push({ credits: sub.credits, gpaValue: scaleItem.gpaValue })
        } else {
          semSgpaSubs.push({ credits: sub.credits, percentage: 0 })
        }
      } else {
        const components = (sub.markingScheme?.components || []) as CalculationComponent[]
        const marks = sub.marks || []
        const hasAnyMarks = marks.some(m => m.obtainedMarks !== null && m.obtainedMarks !== undefined)

        const prediction = predictGrade(
          marks.map(m => ({ componentName: m.componentName, obtainedMarks: m.obtainedMarks, maxMarks: m.maxMarks })),
          components,
          gradeScale
        )
        const currentPct = calculateSubjectPercentage(marks, components)
        const scoreToUse = hasAnyMarks ? prediction.predictedPercentage : currentPct

        finalScore = scoreToUse
        finalGrade = sub.savedGrade || prediction.predictedGrade || getGradeFromPercentage(scoreToUse, gradeScale)
        semSgpaSubs.push({ credits: sub.credits, percentage: scoreToUse })
      }

      const item = {
        name: sub.name,
        code: sub.code,
        grade: finalGrade,
        score: finalScore
      }

      if (!topSubject || finalScore > topSubject.score) {
        topSubject = item
      }
      if (!weakestSubject || finalScore < weakestSubject.score) {
        weakestSubject = item
      }

      return {
        id: sub.id,
        name: sub.name,
        code: sub.code,
        credits: sub.credits,
        grade: finalGrade,
        score: finalScore,
        attendancePct
      }
    })

    const sgpa = calculateSGPA(semSgpaSubs, gradeScale)
    const overallAttendance = totalConducted > 0 ? Math.round((totalAttended / totalConducted) * 100) : 100

    return {
      sgpa,
      credits: totalCredits,
      subjectCount: sem.subjects.length,
      attendancePercentage: overallAttendance,
      hasAttendance: totalConducted > 0,
      topSubject,
      weakestSubject,
      subjectDetails
    }
  }

  const metrics1 = calculateMetrics(sem1)
  const metrics2 = calculateMetrics(sem2)

  const diffSgpa = metrics1.sgpa - metrics2.sgpa
  const diffCredits = metrics1.credits - metrics2.credits
  const diffAttendance = metrics1.attendancePercentage - metrics2.attendancePercentage

  function renderSemesterColumn(
    sem: SemesterData | undefined,
    metrics: ReturnType<typeof calculateMetrics>,
    isPrimary: boolean
  ) {
    return (
      <Card className={`clay-surface overflow-hidden ${isPrimary ? 'border-primary/35' : ''}`}>
        <div className={`h-1.5 w-full ${isPrimary ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
        <CardHeader>
          <div className="flex justify-between items-start gap-2">
            <div>
              <CardTitle className="text-2xl font-bold">{sem?.name}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <span>Term {sem?.number}</span>
                {sem?.status === 'active' && (
                  <Badge variant="default" className="text-[10px] px-2 py-0">Active Semester</Badge>
                )}
              </CardDescription>
            </div>
            <div className="text-right tabular-nums">
              <div className={`text-3xl font-bold ${isPrimary ? 'text-primary' : 'text-muted-foreground'}`}>
                {metrics.sgpa.toFixed(2)}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">SGPA</div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {metrics.subjectCount === 0 ? (
            <div className="clay-well rounded-2xl p-6 text-center space-y-2.5">
              <WarningCircle className="h-8 w-8 text-muted-foreground mx-auto" weight="duotone" />
              <p className="font-semibold text-sm">No subjects added in {sem?.name} yet</p>
              <p className="text-xs text-muted-foreground">Add subjects to calculate SGPA and compare metrics.</p>
              <div className="pt-1">
                <Link href="/subjects/new" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                  Add Subject
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 tabular-nums">
                <div className="clay-well p-3.5 rounded-2xl space-y-1">
                  <p className="text-xs text-muted-foreground">Total Credits</p>
                  <p className="text-lg font-bold">{metrics.credits}</p>
                </div>
                <div className="clay-well p-3.5 rounded-2xl space-y-1">
                  <p className="text-xs text-muted-foreground">Subjects Enrolled</p>
                  <p className="text-lg font-bold">{metrics.subjectCount}</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="clay-well p-3.5 rounded-2xl border border-primary/20">
                  <p className="text-[10px] uppercase font-bold text-primary tracking-wider">
                    Strongest Subject
                  </p>
                  <p className="font-semibold text-sm mt-0.5 truncate">{metrics.topSubject?.name || 'N/A'}</p>
                  {metrics.topSubject && (
                    <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                      Grade {metrics.topSubject.grade} · {metrics.topSubject.score.toFixed(1)}%
                    </p>
                  )}
                </div>

                {metrics.weakestSubject && metrics.weakestSubject.name !== metrics.topSubject?.name && (
                  <div className="clay-well p-3.5 rounded-2xl border border-secondary-accent/25">
                    <p className="text-[10px] uppercase font-bold text-secondary-accent tracking-wider">
                      Needs Attention
                    </p>
                    <p className="font-semibold text-sm mt-0.5 truncate">{metrics.weakestSubject.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                      Grade {metrics.weakestSubject.grade} · {metrics.weakestSubject.score.toFixed(1)}%
                    </p>
                  </div>
                )}
              </div>

              {/* Subject List */}
              <div className="space-y-2 pt-3 border-t border-border/50">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Subject Breakdown</p>
                <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                  {metrics.subjectDetails.map((sub) => (
                    <div key={sub.id} className="clay-well flex justify-between items-center px-3 py-2 rounded-xl text-xs">
                      <div className="min-w-0 pr-2">
                        <p className="font-mono font-semibold truncate">{sub.code}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{sub.name}</p>
                      </div>
                      <div className="text-right shrink-0 flex items-center gap-2 tabular-nums">
                        <Badge variant="outline" className="font-bold">{sub.grade}</Badge>
                        <span className="text-muted-foreground">{sub.credits} cr</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Semester Selection Bar */}
      <Card className="clay-surface">
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-center">
            <div className="lg:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Primary Semester (Current / Target)
              </label>
              <Select value={sem1Id} onValueChange={(val) => { if (val) setSem1Id(val) }}>
                <SelectTrigger className="w-full h-10">
                  <SelectValue placeholder="Select Semester 1">
                    {sem1 ? `${sem1.name} (Term ${sem1.number})` : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {semesters.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} (Term {s.number}) {s.status === 'active' ? '· Active' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-center items-center py-1">
              <div className="clay-well h-10 w-10 rounded-full flex items-center justify-center text-primary font-bold text-xs">
                VS
              </div>
            </div>

            <div className="lg:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Comparison Semester (Previous / Baseline)
              </label>
              <Select value={sem2Id} onValueChange={(val) => { if (val) setSem2Id(val) }}>
                <SelectTrigger className="w-full h-10">
                  <SelectValue placeholder="Select Semester 2">
                    {sem2 ? `${sem2.name} (Term ${sem2.number})` : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {semesters.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} (Term {s.number}) {s.status === 'active' ? '· Active' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comparison Delta Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* SGPA Delta */}
        <Card className={`clay-surface ${diffSgpa > 0 ? 'border-primary/25' : diffSgpa < 0 ? 'border-destructive/25' : ''}`}>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
              <span>SGPA Difference</span>
              {diffSgpa > 0 ? (
                <TrendUp className="h-4 w-4 text-primary" weight="bold" />
              ) : diffSgpa < 0 ? (
                <TrendDown className="h-4 w-4 text-destructive" weight="bold" />
              ) : (
                <Minus className="h-4 w-4 text-muted-foreground" />
              )}
            </CardDescription>
            <CardTitle className="text-3xl font-bold flex items-baseline gap-2 tabular-nums pt-1">
              <span className={diffSgpa > 0 ? 'text-primary' : diffSgpa < 0 ? 'text-destructive' : 'text-foreground'}>
                {diffSgpa > 0 ? `+${diffSgpa.toFixed(2)}` : diffSgpa.toFixed(2)}
              </span>
              <span className="text-xs font-normal text-muted-foreground">points</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {diffSgpa > 0 ? (
              <span className="text-primary font-medium">
                {sem1?.name} is outperforming {sem2?.name}
              </span>
            ) : diffSgpa < 0 ? (
              <span className="text-destructive font-medium">
                {sem1?.name} is lower than {sem2?.name}
              </span>
            ) : (
              <span>SGPA is identical between both terms</span>
            )}
          </CardContent>
        </Card>

        {/* Credits Delta */}
        <Card className="clay-surface">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
              <span>Credit Workload</span>
              <BookOpen className="h-4 w-4 text-primary" weight="duotone" />
            </CardDescription>
            <CardTitle className="text-3xl font-bold flex items-baseline gap-2 tabular-nums pt-1">
              <span>{diffCredits > 0 ? `+${diffCredits}` : diffCredits}</span>
              <span className="text-xs font-normal text-muted-foreground">credits</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground tabular-nums">
            {sem1?.name} has {metrics1.credits} cr vs {sem2?.name} ({metrics2.credits} cr)
          </CardContent>
        </Card>

        {/* Attendance Delta */}
        <Card className="clay-surface">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
              <span>Attendance Rate</span>
              <CalendarBlank className="h-4 w-4 text-primary" weight="duotone" />
            </CardDescription>
            <CardTitle className="text-3xl font-bold flex items-baseline gap-2 tabular-nums pt-1">
              <span>{metrics1.attendancePercentage}%</span>
              <span className="text-xs font-normal text-muted-foreground">vs {metrics2.attendancePercentage}%</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground tabular-nums">
            {diffAttendance > 0 ? (
              <span className="text-primary font-medium">+{diffAttendance}% improvement</span>
            ) : diffAttendance < 0 ? (
              <span className="text-secondary-accent font-medium">{diffAttendance}% change</span>
            ) : (
              <span>Consistent attendance</span>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Side-by-Side Semester Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {renderSemesterColumn(sem1, metrics1, true)}
        {renderSemesterColumn(sem2, metrics2, false)}
      </div>

      {/* Comparison Insight Card */}
      <Card className="clay-surface">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Medal className="h-5 w-5 text-primary" weight="duotone" />
            Performance Insight
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm leading-relaxed">
          <p className="tabular-nums">
            Your SGPA has {diffSgpa > 0 ? (
              <span className="text-primary font-bold">increased by {Math.abs(diffSgpa).toFixed(2)} points</span>
            ) : diffSgpa < 0 ? (
              <span className="text-destructive font-bold">decreased by {Math.abs(diffSgpa).toFixed(2)} points</span>
            ) : (
              <span className="font-semibold text-muted-foreground">remained unchanged</span>
            )} from <strong>{sem2?.name}</strong> ({metrics2.sgpa.toFixed(2)}) to <strong>{sem1?.name}</strong> ({metrics1.sgpa.toFixed(2)}).
          </p>

          {metrics1.credits > 0 && metrics2.credits > 0 && (
            <p className="text-muted-foreground text-xs">
              {diffCredits > 0 ? (
                <>You took on <strong>{diffCredits} additional credits</strong> this semester, reflecting a heavier course load.</>
              ) : diffCredits < 0 ? (
                <>You had <strong>{Math.abs(diffCredits)} fewer credits</strong> compared to last semester.</>
              ) : (
                <>Your credit workload remained steady at <strong>{metrics1.credits} credits</strong> across both terms.</>
              )}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
