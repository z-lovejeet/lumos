'use client'

import { useState, useMemo } from 'react'
import { BookOpen, MagnifyingGlass } from '@phosphor-icons/react'
import { MarksDialog } from './MarksDialog'
import { MarksHeroBarometer } from './MarksHeroBarometer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

interface MarksClientProps {
  initialSemesters: any[]
  activeSemesterId?: string
  gradeScale?: any[]
}

export function MarksClient({ 
  initialSemesters, 
  activeSemesterId,
}: MarksClientProps) {
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>(activeSemesterId || initialSemesters[0]?.id || 'all')
  const [searchQuery, setSearchQuery] = useState('')

  // Selected semester's subjects
  const currentSemester = useMemo(() => {
    if (selectedSemesterId === 'all') return null
    return initialSemesters.find(s => s.id === selectedSemesterId) || initialSemesters[0]
  }, [selectedSemesterId, initialSemesters])

  const subjectsToDisplay = useMemo(() => {
    let list: any[] = []
    if (selectedSemesterId === 'all') {
      initialSemesters.forEach(sem => {
        if (sem.subjects) list.push(...sem.subjects)
      })
    } else if (currentSemester?.subjects) {
      list = currentSemester.subjects
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(sub => 
        sub.code?.toLowerCase().includes(q) || 
        sub.name?.toLowerCase().includes(q)
      )
    }

    return list
  }, [selectedSemesterId, currentSemester, initialSemesters, searchQuery])

  // Calculate Progress and Score for each subject
  const calculateSubjectProgress = (subject: any) => {
    if (!subject.markingScheme?.components) return { percentage: 0, enteredWeight: 0, earnedWeighted: 0, pendingCount: 0 }
    
    let earnedWeighted = 0
    let enteredWeight = 0
    let pendingCount = 0

    subject.markingScheme.components.forEach((comp: any) => {
      const mark = subject.marks?.find((m: any) => m.componentName === comp.name)
      if (mark && mark.obtainedMarks !== null && !isNaN(mark.obtainedMarks)) {
        const ratio = mark.obtainedMarks / (comp.maxMarks || 100)
        earnedWeighted += ratio * comp.weight
        enteredWeight += comp.weight
      } else {
        pendingCount++
      }
    })

    const percentage = enteredWeight > 0 ? (earnedWeighted / enteredWeight) * 100 : 0

    return {
      percentage,
      enteredWeight,
      earnedWeighted,
      pendingCount
    }
  }

  // Summary Metrics
  const summaryMetrics = useMemo(() => {
    const totalSubjects = subjectsToDisplay.length
    let totalWeightSum = 0
    let totalPendingTests = 0
    let distinctionCount = 0
    let creditWeightedPoints = 0
    let totalCredits = 0

    subjectsToDisplay.forEach(sub => {
      const prog = calculateSubjectProgress(sub)
      totalWeightSum += prog.enteredWeight
      totalPendingTests += prog.pendingCount
      if (prog.percentage >= 80) distinctionCount++

      if (sub.credits) {
        totalCredits += sub.credits
        creditWeightedPoints += (prog.percentage / 10) * sub.credits
      }
    })

    const overallAssessedWeight = totalSubjects > 0 ? totalWeightSum / totalSubjects : 0
    const runningSgpa = totalCredits > 0 ? creditWeightedPoints / totalCredits : 0

    return {
      totalSubjects,
      overallAssessedWeight,
      runningSgpa,
      pendingTestsCount: totalPendingTests,
      distinctionCount,
      activeSemesterName: currentSemester ? currentSemester.name : 'All Terms'
    }
  }, [subjectsToDisplay, currentSemester])

  return (
    <div className="space-y-6">
      {/* 1. Hero Marks Barometer */}
      <MarksHeroBarometer
        totalSubjects={summaryMetrics.totalSubjects}
        overallAssessedWeight={summaryMetrics.overallAssessedWeight}
        runningSgpa={summaryMetrics.runningSgpa}
        pendingTestsCount={summaryMetrics.pendingTestsCount}
        distinctionCount={summaryMetrics.distinctionCount}
        activeSemesterName={summaryMetrics.activeSemesterName}
      />

      {/* 2. Toolbar with Term Switcher and Search */}
      <div className="clay-surface rounded-3xl p-4">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          {/* Term Selector Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              size="sm"
              variant={selectedSemesterId === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedSemesterId('all')}
              className="text-xs h-8 px-3"
            >
              All Semesters
            </Button>
            {initialSemesters.map(sem => (
              <Button
                key={sem.id}
                size="sm"
                variant={selectedSemesterId === sem.id ? 'default' : 'outline'}
                onClick={() => setSelectedSemesterId(sem.id)}
                className="text-xs h-8 px-3"
              >
                {sem.name} {sem.status === 'active' ? '(Active)' : ''}
              </Button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-52">
            <MagnifyingGlass className="h-4 w-4 absolute left-3 top-2.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 text-xs pl-9"
            />
          </div>
        </div>
      </div>

      {/* 3. Subject Assessment Cards Grid */}
      {subjectsToDisplay.length === 0 ? (
        <Card className="clay-surface p-12 text-center space-y-4">
          <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
            <BookOpen className="h-7 w-7" weight="duotone" />
          </div>
          <div className="space-y-1.5">
            <CardTitle className="text-xl">No Subjects Available</CardTitle>
            <CardDescription className="max-w-md mx-auto">
              {initialSemesters.length === 0
                ? 'Create a semester first to enroll courses and enter marks.'
                : 'No subjects found for the selected filter.'}
            </CardDescription>
          </div>
          <div className="pt-1">
            <Link href="/subjects" className={buttonVariants({ size: 'sm' })}>
              Manage Courses
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {subjectsToDisplay.map((subject) => {
            const progress = calculateSubjectProgress(subject)
            const hasScheme = !!subject.markingScheme

            return (
              <Card
                key={subject.id}
                className="clay-surface-interactive overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="h-1.5 w-full" style={{ backgroundColor: subject.colorCode || '#3F6E5D' }} />
                  <CardHeader className="p-5 pb-3">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-bold text-sm text-foreground tracking-tight">
                            {subject.code}
                          </span>
                          <Badge variant="outline" className="text-[11px] font-semibold tabular-nums">
                            {subject.credits} cr
                          </Badge>
                        </div>
                        <CardDescription className="text-sm line-clamp-1 mt-1 text-foreground/90 font-medium" title={subject.name}>
                          {subject.name}
                        </CardDescription>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xl font-bold tabular-nums text-primary">
                          {progress.percentage.toFixed(1)}%
                        </div>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                          Score
                        </span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="px-5 pb-4 pt-1 space-y-3.5">
                    {/* Weight Evaluated Progress */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Assessed Weight</span>
                        <span className="font-semibold tabular-nums text-foreground">{progress.enteredWeight}% of 100%</span>
                      </div>
                      <Progress value={progress.enteredWeight} className="h-2 rounded-full" />
                    </div>

                    {/* Components Grid */}
                    {!hasScheme ? (
                      <div className="text-xs text-destructive border border-destructive/25 bg-destructive/10 p-3 rounded-2xl text-center font-medium">
                        No Marking Scheme Attached
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {subject.markingScheme.components.map((comp: any) => {
                          const mark = subject.marks?.find((m: any) => m.componentName === comp.name)
                          const hasMark = mark && mark.obtainedMarks !== null && !isNaN(mark.obtainedMarks)

                          return (
                            <div
                              key={comp.name}
                              className={`clay-well p-2.5 rounded-2xl text-xs flex flex-col justify-between ${
                                hasMark
                                  ? 'border border-primary/20'
                                  : 'border border-dashed border-border/70'
                              }`}
                            >
                              <div className="flex justify-between items-center gap-1">
                                <span className="font-semibold truncate text-[11px]">{comp.name}</span>
                                <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">{comp.weight}%</span>
                              </div>
                              <div className="mt-1 font-bold text-foreground tabular-nums">
                                {hasMark ? (
                                  <span className="text-primary font-bold">
                                    {mark.obtainedMarks} <span className="text-[10px] text-muted-foreground font-normal">/ {comp.maxMarks || 100}</span>
                                  </span>
                                ) : (
                                  <span className="text-muted-foreground italic font-normal text-[11px]">Pending</span>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </CardContent>
                </div>

                {/* Footer Action */}
                <CardFooter className="px-5 py-3.5 pt-2 mt-auto">
                  <MarksDialog
                    subject={subject}
                    onSuccess={() => window.location.reload()}
                  />
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
