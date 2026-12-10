'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { GradeRange } from '@/lib/calculations/sgpa'
import { analyzeSemesterHealth, HealthStatus } from '@/lib/analysis/semester-health'
import {
  Heartbeat,
  GraduationCap,
  CalendarBlank,
  ShieldWarning,
  CheckCircle,
  Warning,
  XCircle,
  Sparkle,
  BookOpen,
  Target,
} from '@phosphor-icons/react'

interface SubjectEntity {
  id: string
  name: string
  code: string
  credits: number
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

interface SemesterEntity {
  id: string
  number: number
  name: string
  status: string
  subjects: SubjectEntity[]
}

interface HealthClientProps {
  semesters: SemesterEntity[]
  gradeScale: GradeRange[]
  initialTargetSgpa?: number
}

export function HealthClient({ semesters, gradeScale, initialTargetSgpa = 8.0 }: HealthClientProps) {
  // Default to active semester or the latest one
  const defaultSemId = semesters.find(s => s.status === 'active')?.id || semesters[semesters.length - 1]?.id || ''
  const [selectedSemId, setSelectedSemId] = useState<string>(defaultSemId)
  const [targetSgpa, setTargetSgpa] = useState<number>(initialTargetSgpa)

  const selectedSemester = useMemo(() => {
    return semesters.find(s => s.id === selectedSemId) || semesters[0]
  }, [semesters, selectedSemId])

  // Format subjects for the analysis engine
  const healthAnalysis = useMemo(() => {
    if (!selectedSemester || !selectedSemester.subjects) {
      return analyzeSemesterHealth({ subjects: [], gradeScale, targetSgpa })
    }

    const subjectsData = selectedSemester.subjects.map(sub => {
      let conducted = sub.totalClassesConducted || 0
      let attended = sub.totalClassesAttended || 0
      if (sub.attendance && sub.attendance.length > 0) {
        conducted += sub.attendance.length
        attended += sub.attendance.filter(a => a.attended).length
      }

      return {
        id: sub.id,
        name: sub.name,
        code: sub.code,
        credits: sub.credits,
        savedGrade: sub.savedGrade,
        marks: (sub.marks || []).map(m => ({
          componentName: m.componentName,
          obtainedMarks: m.obtainedMarks,
          maxMarks: m.maxMarks
        })),
        components: (sub.markingScheme?.components || []) as any[],
        attendance: { attended, total: conducted }
      }
    })

    return analyzeSemesterHealth({
      subjects: subjectsData,
      gradeScale,
      targetSgpa
    })
  }, [selectedSemester, gradeScale, targetSgpa])

  const getStatusColor = (status: HealthStatus) => {
    switch (status) {
      case 'Excellent':
        return {
          badge: 'bg-primary text-primary-foreground',
          border: 'border-primary/30',
          text: 'text-primary',
          icon: CheckCircle
        }
      case 'Good':
        return {
          badge: 'bg-primary/15 text-primary border border-primary/25',
          border: 'border-primary/20',
          text: 'text-primary',
          icon: Heartbeat
        }
      case 'Warning':
        return {
          badge: 'bg-secondary-accent text-white',
          border: 'border-secondary-accent/35',
          text: 'text-secondary-accent',
          icon: Warning
        }
      case 'Critical':
        return {
          badge: 'bg-destructive text-white',
          border: 'border-destructive/30',
          text: 'text-destructive',
          icon: XCircle
        }
    }
  }

  const statusStyle = getStatusColor(healthAnalysis.status)

  return (
    <div className="space-y-6">
      {/* Top Controls: Semester & Target SGPA Selector */}
      <div className="clay-surface rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
            Audit Semester:
          </label>
          <Select value={selectedSemId} onValueChange={(val) => { if (val) setSelectedSemId(val) }}>
            <SelectTrigger className="w-full sm:w-[240px] h-9 font-medium">
              <SelectValue placeholder="Select Semester">
                {selectedSemester ? `${selectedSemester.name} (Term ${selectedSemester.number})` : null}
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

        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0">
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 text-primary" weight="duotone" />
            Target SGPA:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {[7.5, 8.0, 8.5, 9.0, 9.5].map((gpa) => (
              <Button
                key={gpa}
                variant={targetSgpa === gpa ? 'default' : 'outline'}
                size="sm"
                className="h-8 px-2.5 text-xs font-medium tabular-nums"
                onClick={() => setTargetSgpa(gpa)}
              >
                {gpa.toFixed(1)}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Health Banner & Score Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Overall Health Score Dial */}
        <Card className={`clay-surface lg:col-span-4 border ${statusStyle.border} flex flex-col justify-between`}>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Overall Health</span>
              <Badge className={statusStyle.badge}>{healthAnalysis.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className={`text-5xl font-bold tracking-tight ${statusStyle.text}`}>
                {healthAnalysis.score}
              </span>
              <span className="text-lg font-medium text-muted-foreground">/ 100</span>
            </div>

            <Progress value={healthAnalysis.score} className="h-2.5 rounded-full" />

            <div className="pt-3 border-t border-border/50 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between text-muted-foreground">
                <span>Predicted SGPA</span>
                <span className="font-semibold text-foreground">{healthAnalysis.predictedSgpa.toFixed(2)} (Target: {targetSgpa.toFixed(1)})</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Overall Attendance</span>
                <span className={`font-semibold ${healthAnalysis.overallAttendance < 75 ? 'text-destructive' : 'text-foreground'}`}>
                  {healthAnalysis.overallAttendance}%
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Courses in Danger</span>
                <span className={`font-semibold ${healthAnalysis.subjectsInDanger > 0 ? 'text-destructive' : 'text-primary'}`}>
                  {healthAnalysis.subjectsInDanger} of {healthAnalysis.totalSubjects}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3-Pillar Breakdown Gauges */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Pillar 1: Academic Standing */}
          <Card className="clay-surface flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
                <span>Academic (45%)</span>
                <span className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
                  <GraduationCap className="h-4 w-4" weight="duotone" />
                </span>
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums pt-1">
                {healthAnalysis.pillarScores.academicScore}
                <span className="text-xs font-normal text-muted-foreground">/100</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              <Progress value={healthAnalysis.pillarScores.academicScore} className="h-2 rounded-full" />
              <p className="text-xs text-muted-foreground leading-snug">
                SGPA standing & credit-weighted grade projections.
              </p>
            </CardContent>
          </Card>

          {/* Pillar 2: Attendance Safety */}
          <Card className="clay-surface flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
                <span>Attendance (35%)</span>
                <span className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
                  <CalendarBlank className="h-4 w-4" weight="duotone" />
                </span>
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums pt-1">
                {healthAnalysis.pillarScores.attendanceScore}
                <span className="text-xs font-normal text-muted-foreground">/100</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              <Progress value={healthAnalysis.pillarScores.attendanceScore} className="h-2 rounded-full" />
              <p className="text-xs text-muted-foreground leading-snug">
                {healthAnalysis.subjectsBelow75 > 0 ? (
                  <span className="text-destructive font-medium">{healthAnalysis.subjectsBelow75} subject(s) below 75%</span>
                ) : (
                  <span>All subjects above minimum 75% cutoff.</span>
                )}
              </p>
            </CardContent>
          </Card>

          {/* Pillar 3: Assessment Risk */}
          <Card className="clay-surface flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
                <span>Risk Cushion (20%)</span>
                <span className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-secondary-accent">
                  <ShieldWarning className="h-4 w-4" weight="duotone" />
                </span>
              </CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums pt-1">
                {healthAnalysis.pillarScores.assessmentRiskScore}
                <span className="text-xs font-normal text-muted-foreground">/100</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              <Progress value={healthAnalysis.pillarScores.assessmentRiskScore} className="h-2 rounded-full" />
              <p className="text-xs text-muted-foreground leading-snug">
                Feasibility & workload buffer across upcoming assessments.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Actionable Priority Recommendations */}
      {healthAnalysis.actionRecommendations.length > 0 && (
        <Card className="clay-surface">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Sparkle className="h-5 w-5 text-primary" weight="duotone" />
              Actionable Health Recommendations
            </CardTitle>
            <CardDescription>
              Prioritized steps to improve or maintain your semester standing.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {healthAnalysis.actionRecommendations.map((rec) => {
                const isHigh = rec.priority === 'high'
                const isMed = rec.priority === 'medium'
                return (
                  <div
                    key={rec.id}
                    className={`clay-well flex flex-col sm:flex-row justify-between items-start sm:items-center p-3.5 rounded-2xl border gap-2 text-xs sm:text-sm ${
                      isHigh
                        ? 'border-destructive/25'
                        : isMed
                        ? 'border-secondary-accent/25'
                        : 'border-border/50'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0 pr-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-foreground">{rec.title}</span>
                        {rec.subjectName && (
                          <Badge variant="outline" className="text-[10px] px-2 py-0">{rec.subjectName}</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{rec.description}</p>
                    </div>
                    <Badge
                      variant="secondary"
                      className={`shrink-0 text-[10px] uppercase font-bold tracking-wider ${
                        isHigh ? 'bg-destructive text-white' : isMed ? 'bg-secondary-accent text-white' : 'bg-muted text-foreground'
                      }`}
                    >
                      {rec.priority} Priority
                    </Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subject-by-Subject Diagnostic Health Matrix */}
      <Card className="clay-surface">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" weight="duotone" />
                Course Diagnostic Health Matrix
              </CardTitle>
              <CardDescription>
                Detailed breakdown of attendance buffers, evaluated marks, and predicted standing per course.
              </CardDescription>
            </div>
            {selectedSemester?.subjects?.length === 0 && (
              <Link href="/subjects/new" className={buttonVariants({ size: 'sm' })}>
                Add Subject
              </Link>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {healthAnalysis.subjectDetails.length === 0 ? (
            <div className="clay-well p-10 rounded-2xl text-center space-y-2.5">
              <BookOpen className="h-8 w-8 text-muted-foreground mx-auto" weight="duotone" />
              <p className="font-semibold text-sm">No subjects found in {selectedSemester?.name}</p>
              <p className="text-xs text-muted-foreground">Add your enrolled subjects to unlock in-depth health metrics.</p>
              <div className="pt-1">
                <Link href="/subjects/new" className={buttonVariants({ size: 'sm' })}>
                  Add Course
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {healthAnalysis.subjectDetails.map((sub) => {
                const subStyle = getStatusColor(sub.status)
                const isAttCritical = sub.attendancePercent < 75
                const isAttWarning = sub.attendancePercent >= 75 && sub.attendancePercent < 80

                return (
                  <div
                    key={sub.id}
                    className={`clay-well p-4 rounded-2xl border ${subStyle.border} space-y-3 flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <h4 className="font-mono font-bold text-sm truncate">{sub.code}</h4>
                          <p className="text-xs text-muted-foreground truncate">{sub.name}</p>
                        </div>
                        <Badge className={`${subStyle.badge} text-[10px] px-2 py-0 shrink-0`}>
                          {sub.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-border/50 text-xs tabular-nums">
                        {/* Attendance Diagnostic */}
                        <div className="space-y-1">
                          <span className="text-muted-foreground block text-[11px]">Attendance</span>
                          <span className={`font-bold ${isAttCritical ? 'text-destructive' : isAttWarning ? 'text-secondary-accent' : 'text-foreground'}`}>
                            {sub.attendancePercent.toFixed(1)}%
                          </span>
                          <span className="text-[11px] text-muted-foreground block">
                            {sub.attendanceBuffer.canMiss > 0 ? (
                              `Can miss ${sub.attendanceBuffer.canMiss} classes`
                            ) : sub.attendanceBuffer.needToAttend > 0 ? (
                              `Need ${sub.attendanceBuffer.needToAttend} classes to reach 75%`
                            ) : (
                              'Attended all sessions'
                            )}
                          </span>
                        </div>

                        {/* Grade Diagnostic */}
                        <div className="space-y-1">
                          <span className="text-muted-foreground block text-[11px]">Predicted Grade</span>
                          <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="font-bold text-xs px-2 py-0">
                              {sub.predictedGrade}
                            </Badge>
                            <span className="text-[11px] text-muted-foreground">({sub.predictedPercentage.toFixed(1)}%)</span>
                          </div>
                          <span className="text-[11px] text-muted-foreground block">
                            {sub.credits} Credits · {sub.evaluatedWeight}% Evaluated
                          </span>
                        </div>
                      </div>
                    </div>

                    {sub.risks.length > 0 && (
                      <div className="pt-2 border-t border-border/50 text-[11px] space-y-0.5 text-destructive font-medium">
                        {sub.risks.map((risk, idx) => (
                          <p key={idx} className="flex items-center gap-1.5">
                            <span>·</span> {risk}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
