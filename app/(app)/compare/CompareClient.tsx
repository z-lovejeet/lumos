'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { calculateSGPA, getGradeFromPercentage, SubjectForSGPA, GradeRange } from '@/lib/calculations/sgpa'
import { predictGrade } from '@/lib/predictions/grade-predictor'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Scale, 
  Award, 
  BookOpen, 
  GraduationCap, 
  CalendarDays, 
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react'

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

  return (
    <div className="space-y-6">
      {/* Semester Selection Bar */}
      <Card className="bg-card/95 border border-border/60 shadow-sm">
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
                      {s.name} (Term {s.number}) {s.status === 'active' ? '• Active' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-center items-center py-1">
              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs border border-primary/20">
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
                      {s.name} (Term {s.number}) {s.status === 'active' ? '• Active' : ''}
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
        <Card className={`border ${diffSgpa > 0 ? 'bg-emerald-500/5 border-emerald-500/20' : diffSgpa < 0 ? 'bg-destructive/5 border-destructive/20' : 'bg-muted/10 border-border/50'}`}>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
              <span>SGPA Difference</span>
              {diffSgpa > 0 ? (
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              ) : diffSgpa < 0 ? (
                <TrendingDown className="h-4 w-4 text-destructive" />
              ) : (
                <Minus className="h-4 w-4 text-muted-foreground" />
              )}
            </CardDescription>
            <CardTitle className="text-2xl font-bold flex items-baseline gap-2">
              <span className={diffSgpa > 0 ? 'text-emerald-500' : diffSgpa < 0 ? 'text-destructive' : 'text-foreground'}>
                {diffSgpa > 0 ? `+${diffSgpa.toFixed(2)}` : diffSgpa.toFixed(2)}
              </span>
              <span className="text-xs font-normal text-muted-foreground">points</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {diffSgpa > 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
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
        <Card className="bg-muted/10 border-border/50">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
              <span>Credit Workload</span>
              <BookOpen className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold flex items-baseline gap-2">
              <span>{diffCredits > 0 ? `+${diffCredits}` : diffCredits}</span>
              <span className="text-xs font-normal text-muted-foreground">credits</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {sem1?.name} has {metrics1.credits} cr vs {sem2?.name} ({metrics2.credits} cr)
          </CardContent>
        </Card>

        {/* Attendance Delta */}
        <Card className="bg-muted/10 border-border/50">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
              <span>Attendance Rate</span>
              <CalendarDays className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl font-bold flex items-baseline gap-2">
              <span>{metrics1.attendancePercentage}%</span>
              <span className="text-xs font-normal text-muted-foreground">vs {metrics2.attendancePercentage}%</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {diffAttendance > 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">+{diffAttendance}% improvement</span>
            ) : diffAttendance < 0 ? (
              <span className="text-amber-500 font-medium">{diffAttendance}% change</span>
            ) : (
              <span>Consistent attendance</span>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Side-by-Side Semester Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Semester 1 Card */}
        <Card className="border-2 border-primary/40 overflow-hidden shadow-md">
          <div className="h-2 w-full bg-primary" />
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl font-bold">{sem1?.name}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <span>Term {sem1?.number}</span>
                  {sem1?.status === 'active' && (
                    <Badge variant="default" className="text-[10px] px-1.5 py-0">Active Semester</Badge>
                  )}
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="text-3xl font-extrabold text-primary">{metrics1.sgpa.toFixed(2)}</div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">SGPA</div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {metrics1.subjectCount === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center space-y-2 bg-muted/20">
                <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto" />
                <p className="font-semibold text-sm">No subjects added in {sem1?.name} yet</p>
                <p className="text-xs text-muted-foreground">Add subjects to calculate SGPA and compare metrics.</p>
                <Link href="/subjects/new" className="inline-block mt-2">
                  <Button size="sm" variant="outline" className="text-xs">
                    Add Subject
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-muted/40 border space-y-1">
                    <p className="text-xs text-muted-foreground">Total Credits</p>
                    <p className="text-lg font-bold">{metrics1.credits}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/40 border space-y-1">
                    <p className="text-xs text-muted-foreground">Subjects Enrolled</p>
                    <p className="text-lg font-bold">{metrics1.subjectCount}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <p className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">
                      Strongest Subject
                    </p>
                    <p className="font-semibold text-sm mt-0.5 truncate">{metrics1.topSubject?.name || 'N/A'}</p>
                    {metrics1.topSubject && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Grade {metrics1.topSubject.grade} • {metrics1.topSubject.score.toFixed(1)}%
                      </p>
                    )}
                  </div>

                  {metrics1.weakestSubject && metrics1.weakestSubject.name !== metrics1.topSubject?.name && (
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <p className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 tracking-wider">
                        Needs Attention
                      </p>
                      <p className="font-semibold text-sm mt-0.5 truncate">{metrics1.weakestSubject.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Grade {metrics1.weakestSubject.grade} • {metrics1.weakestSubject.score.toFixed(1)}%
                      </p>
                    </div>
                  )}
                </div>

                {/* Subject List */}
                <div className="space-y-2 pt-2 border-t">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Subject Breakdown</p>
                  <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                    {metrics1.subjectDetails.map((sub) => (
                      <div key={sub.id} className="flex justify-between items-center p-2 rounded-md bg-muted/30 border text-xs">
                        <div className="min-w-0 pr-2">
                          <p className="font-medium truncate">{sub.code}</p>
                          <p className="text-[11px] text-muted-foreground truncate">{sub.name}</p>
                        </div>
                        <div className="text-right shrink-0 flex items-center gap-2">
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

        {/* Semester 2 Card */}
        <Card className="border border-border/80 overflow-hidden shadow-sm">
          <div className="h-2 w-full bg-muted-foreground/30" />
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl font-bold">{sem2?.name}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <span>Term {sem2?.number}</span>
                  {sem2?.status === 'active' && (
                    <Badge variant="default" className="text-[10px] px-1.5 py-0">Active Semester</Badge>
                  )}
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="text-3xl font-extrabold text-muted-foreground">{metrics2.sgpa.toFixed(2)}</div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">SGPA</div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {metrics2.subjectCount === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center space-y-2 bg-muted/20">
                <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto" />
                <p className="font-semibold text-sm">No subjects added in {sem2?.name} yet</p>
                <p className="text-xs text-muted-foreground">Add subjects to calculate SGPA and compare metrics.</p>
                <Link href="/subjects/new" className="inline-block mt-2">
                  <Button size="sm" variant="outline" className="text-xs">
                    Add Subject
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-muted/40 border space-y-1">
                    <p className="text-xs text-muted-foreground">Total Credits</p>
                    <p className="text-lg font-bold">{metrics2.credits}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/40 border space-y-1">
                    <p className="text-xs text-muted-foreground">Subjects Enrolled</p>
                    <p className="text-lg font-bold">{metrics2.subjectCount}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <p className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">
                      Strongest Subject
                    </p>
                    <p className="font-semibold text-sm mt-0.5 truncate">{metrics2.topSubject?.name || 'N/A'}</p>
                    {metrics2.topSubject && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Grade {metrics2.topSubject.grade} • {metrics2.topSubject.score.toFixed(1)}%
                      </p>
                    )}
                  </div>

                  {metrics2.weakestSubject && metrics2.weakestSubject.name !== metrics2.topSubject?.name && (
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <p className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 tracking-wider">
                        Needs Attention
                      </p>
                      <p className="font-semibold text-sm mt-0.5 truncate">{metrics2.weakestSubject.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Grade {metrics2.weakestSubject.grade} • {metrics2.weakestSubject.score.toFixed(1)}%
                      </p>
                    </div>
                  )}
                </div>

                {/* Subject List */}
                <div className="space-y-2 pt-2 border-t">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Subject Breakdown</p>
                  <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                    {metrics2.subjectDetails.map((sub) => (
                      <div key={sub.id} className="flex justify-between items-center p-2 rounded-md bg-muted/30 border text-xs">
                        <div className="min-w-0 pr-2">
                          <p className="font-medium truncate">{sub.code}</p>
                          <p className="text-[11px] text-muted-foreground truncate">{sub.name}</p>
                        </div>
                        <div className="text-right shrink-0 flex items-center gap-2">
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
      </div>

      {/* Comparison Insight Card */}
      <Card className="bg-gradient-to-br from-primary/5 via-background to-muted/20 border">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            Performance Insight
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm leading-relaxed">
          <p>
            Your SGPA has {diffSgpa > 0 ? (
              <span className="text-emerald-500 font-bold">increased by {Math.abs(diffSgpa).toFixed(2)} points</span>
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
