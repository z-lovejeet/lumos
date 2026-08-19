'use client'

import { useState, useMemo } from 'react'
import { BookOpen, Search, PenTool, CheckCircle2, Clock, Sparkles, Filter, Layers } from 'lucide-react'
import { MarksDialog } from './MarksDialog'
import { MarksHeroBarometer } from './MarksHeroBarometer'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
  gradeScale = [] 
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
    let totalSubjects = subjectsToDisplay.length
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
      <div className="space-y-3 p-3.5 rounded-xl border bg-card/60 shadow-xs">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          {/* Term Selector Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              size="sm"
              variant={selectedSemesterId === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedSemesterId('all')}
              className="text-xs h-7 px-2.5 rounded-md"
            >
              All Semesters
            </Button>
            {initialSemesters.map(sem => (
              <Button
                key={sem.id}
                size="sm"
                variant={selectedSemesterId === sem.id ? 'default' : 'outline'}
                onClick={() => setSelectedSemesterId(sem.id)}
                className="text-xs h-7 px-2.5 rounded-md"
              >
                {sem.name} {sem.status === 'active' ? '(Active)' : ''}
              </Button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-48">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-2 text-muted-foreground" />
            <Input
              placeholder="Search subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-7 text-xs pl-8"
            />
          </div>
        </div>
      </div>

      {/* 3. Subject Assessment Cards Grid */}
      {subjectsToDisplay.length === 0 ? (
        <Card className="border-dashed border-2 bg-muted/10 p-12 text-center space-y-3">
          <BookOpen className="h-10 w-10 text-muted-foreground mx-auto" />
          <CardTitle>No Subjects Available</CardTitle>
          <CardDescription>
            {initialSemesters.length === 0 
              ? "Create a semester first to enroll courses and enter marks." 
              : "No subjects found for the selected filter."}
          </CardDescription>
          <div className="pt-2">
            <Link href="/subjects">
              <Button size="sm" className="font-semibold shadow-xs">
                Manage Courses
              </Button>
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
                className="relative overflow-hidden border bg-card/80 hover:bg-card hover:border-primary/40 transition-all duration-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="h-1.5 w-full" style={{ backgroundColor: subject.colorCode || '#3b82f6' }} />
                  <CardHeader className="p-4 pb-2">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-extrabold text-base text-foreground tracking-tight">
                            {subject.code}
                          </span>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-bold">
                            {subject.credits} cr
                          </Badge>
                        </div>
                        <CardDescription className="text-xs line-clamp-1 mt-0.5" title={subject.name}>
                          {subject.name}
                        </CardDescription>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xl font-extrabold text-primary">
                          {progress.percentage.toFixed(1)}%
                        </div>
                        <span className="text-[9px] text-muted-foreground uppercase tracking-wider font-semibold">
                          Score
                        </span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-4 pt-1 space-y-3">
                    {/* Weight Evaluated Progress */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-muted-foreground">Assessed Weight</span>
                        <span className="font-bold text-foreground">{progress.enteredWeight}% of 100%</span>
                      </div>
                      <Progress value={progress.enteredWeight} className="h-1.5 rounded-full" />
                    </div>

                    {/* Components Grid */}
                    {!hasScheme ? (
                      <div className="text-xs text-destructive border border-destructive/20 bg-destructive/10 p-2.5 rounded-lg text-center font-medium">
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
                              className={`p-2 rounded-lg border text-xs flex flex-col justify-between ${
                                hasMark 
                                  ? 'bg-primary/5 border-primary/20' 
                                  : 'bg-muted/30 border-dashed border-border'
                              }`}
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-bold truncate text-[11px]">{comp.name}</span>
                                <span className="text-[10px] text-muted-foreground">{comp.weight}%</span>
                              </div>
                              <div className="mt-1 font-bold text-foreground">
                                {hasMark ? (
                                  <span className="text-primary font-extrabold">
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
                <CardFooter className="p-3 pt-0 border-t border-border/40 mt-auto">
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
