'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { HeroMetricsBarometer } from './HeroMetricsBarometer'
import { QuickGradeTuner, TunableSubject } from './QuickGradeTuner'
import { DashboardActionHub } from './DashboardActionHub'
import { Skeleton } from '@/components/ui/skeleton'

const ChartFallback = () => <Skeleton className="h-[260px] w-full rounded-xl" />

const SGPATrendChart = dynamic(
  () => import('@/components/charts/SGPATrendChart').then((m) => m.SGPATrendChart),
  { ssr: false, loading: ChartFallback }
)
const CGPAProgressionChart = dynamic(
  () => import('@/components/charts/CGPAProgressionChart').then((m) => m.CGPAProgressionChart),
  { ssr: false, loading: ChartFallback }
)
const SubjectAttendanceChart = dynamic(
  () => import('@/components/charts/SubjectAttendanceChart').then((m) => m.SubjectAttendanceChart),
  { ssr: false, loading: ChartFallback }
)
const SubjectComparisonChart = dynamic(
  () => import('@/components/charts/SubjectComparisonChart').then((m) => m.SubjectComparisonChart),
  { ssr: false, loading: ChartFallback }
)
const GradeDistributionPie = dynamic(
  () => import('@/components/charts/GradeDistributionPie').then((m) => m.GradeDistributionPie),
  { ssr: false, loading: ChartFallback }
)
const CreditWeightedChart = dynamic(
  () => import('@/components/charts/CreditWeightedChart').then((m) => m.CreditWeightedChart),
  { ssr: false, loading: ChartFallback }
)
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { calculateSGPA, getGradeFromPercentage, GradeRange, SubjectForSGPA } from '@/lib/calculations/sgpa'
import { calculateCGPA, SemesterForCGPA, BaselineMetrics } from '@/lib/calculations/cgpa'
import { predictGrade } from '@/lib/predictions/grade-predictor'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import { analyzeSemesterHealth } from '@/lib/analysis/semester-health'
import { CalendarCheck, ChartPieSlice, TrendUp } from '@phosphor-icons/react'

export interface InitialSemester {
  id: string
  number: number
  name: string
  status: string
  subjects: any[]
}

interface DashboardClientProps {
  allSemesters: InitialSemester[]
  activeSemester: InitialSemester
  gradeScale: GradeRange[]
  baselineSettings?: {
    savedCGPA?: number | null
    savedSGPA?: number | null
    baselineCGPA?: number | null
    baselineCredits?: number | null
    targetSGPA?: number | null
    targetCGPA?: number | null
  }
}

export function DashboardClient({
  allSemesters,
  activeSemester,
  gradeScale,
  baselineSettings
}: DashboardClientProps) {
  const router = useRouter()
  const targetSgpa = baselineSettings?.targetSGPA || 8.0
  const baseline: BaselineMetrics | null = useMemo(
    () =>
      baselineSettings?.baselineCredits && baselineSettings?.baselineCGPA
        ? { cgpa: baselineSettings.baselineCGPA, credits: baselineSettings.baselineCredits }
        : null,
    [baselineSettings]
  )

  // Local state for subject grade overrides to allow real-time optimistic updates
  const [subjectOverrides, setSubjectOverrides] = useState<Record<string, string | null>>(() => {
    const initial: Record<string, string | null> = {}
    allSemesters.forEach(sem => {
      sem.subjects?.forEach((s: any) => {
        if (s.savedGrade) initial[s.id] = s.savedGrade
      })
    })
    return initial
  })

  const handleGradeChange = (subjectId: string, newGrade: string | null) => {
    setSubjectOverrides(prev => ({
      ...prev,
      [subjectId]: newGrade
    }))
    router.refresh()
  }

  // Calculate active semester metrics and tunable subjects in real-time
  const activeMetrics = useMemo(() => {
    const currentSgpaSubs: SubjectForSGPA[] = []
    const predictedSgpaSubs: SubjectForSGPA[] = []
    let attendanceTotal = 0
    let attendanceAttended = 0

    const tunableSubjects: TunableSubject[] = []
    const subjectComparisonData: any[] = []
    const creditWeightedData: any[] = []
    const gradeDistMap: Record<string, number> = {}
    const subjectAttendanceData: any[] = []

    activeSemester.subjects.forEach(sub => {
      const savedGrade = subjectOverrides[sub.id] !== undefined ? subjectOverrides[sub.id] : (sub.savedGrade || null)
      const components = (sub.markingScheme?.components || []) as CalculationComponent[]
      const marks = sub.marks || []
      const hasAnyMarks = marks.some((m: any) => m.obtainedMarks !== null && m.obtainedMarks !== undefined)

      const currentPct = calculateSubjectPercentage(marks, components)
      const prediction = predictGrade(
        marks.map((m: any) => ({ componentName: m.componentName, obtainedMarks: m.obtainedMarks, maxMarks: m.maxMarks })),
        components,
        gradeScale
      )
      const autoGrade = prediction.predictedGrade || getGradeFromPercentage(currentPct, gradeScale)
      const evaluatedWeight = components
        .filter(c => marks.some((m: any) => m.componentName === c.name && m.obtainedMarks !== null && m.obtainedMarks !== undefined))
        .reduce((sum, c) => sum + c.weight, 0)

      // Attendance
      let conducted = sub.totalClassesConducted || 0
      let attended = sub.totalClassesAttended || 0
      if (sub.attendance && sub.attendance.length > 0) {
        conducted += sub.attendance.length
        attended += sub.attendance.filter((a: any) => a.attended).length
      }
      attendanceTotal += conducted
      attendanceAttended += attended
      const subAttPct = conducted > 0 ? Math.round((attended / conducted) * 100) : 100

      subjectAttendanceData.push({
        subject: sub.code || sub.name,
        percentage: subAttPct,
        attended,
        conducted
      })

      tunableSubjects.push({
        id: sub.id,
        name: sub.name,
        code: sub.code,
        credits: sub.credits,
        category: sub.category,
        currentPercentage: currentPct,
        autoGrade,
        savedGrade,
        attendancePercentage: subAttPct,
        evaluatedWeight
      })

      // SGPA and score integration
      let effectiveScore = currentPct
      if (savedGrade) {
        const scaleItem = gradeScale.find(g => g.grade === savedGrade)
        if (scaleItem) {
          currentSgpaSubs.push({ credits: sub.credits, gpaValue: scaleItem.gpaValue })
          predictedSgpaSubs.push({ credits: sub.credits, gpaValue: scaleItem.gpaValue })
          gradeDistMap[savedGrade] = (gradeDistMap[savedGrade] || 0) + 1
          effectiveScore = scaleItem.minPercentage
        } else {
          currentSgpaSubs.push({ credits: sub.credits, percentage: 0 })
          predictedSgpaSubs.push({ credits: sub.credits, percentage: 0 })
        }
      } else {
        const scoreToUse = hasAnyMarks ? prediction.predictedPercentage : currentPct
        currentSgpaSubs.push({ credits: sub.credits, percentage: scoreToUse })
        predictedSgpaSubs.push({ credits: sub.credits, percentage: scoreToUse })
        gradeDistMap[autoGrade] = (gradeDistMap[autoGrade] || 0) + 1
        effectiveScore = scoreToUse
      }

      subjectComparisonData.push({
        subject: sub.code || sub.name,
        percentage: Math.round(effectiveScore)
      })

      creditWeightedData.push({
        subject: sub.code || sub.name,
        credits: sub.credits,
        percentage: Math.round(effectiveScore)
      })
    })

    const calculatedCurrentSgpa = calculateSGPA(currentSgpaSubs, gradeScale)
    const calculatedPredictedSgpa = calculateSGPA(predictedSgpaSubs, gradeScale)
    const creditsCompleted = activeSemester.subjects.reduce((sum, s) => sum + s.credits, 0)
    const overallAttendance = attendanceTotal > 0 ? Math.round((attendanceAttended / attendanceTotal) * 100) : 100
    const gradeDistData = Object.keys(gradeDistMap).map(k => ({ grade: k, count: gradeDistMap[k] }))

    // Health Analysis
    const healthAnalysis = analyzeSemesterHealth({
      subjects: tunableSubjects.map(s => {
        const originalSub = activeSemester.subjects.find(os => os.id === s.id)
        return {
          id: s.id,
          name: s.name,
          code: s.code,
          credits: s.credits,
          savedGrade: s.savedGrade,
          marks: originalSub?.marks || [],
          components: originalSub?.markingScheme?.components || [],
          attendance: { attended: originalSub?.totalClassesAttended || 0, total: originalSub?.totalClassesConducted || 0 }
        }
      }),
      gradeScale,
      targetSgpa
    })

    return {
      currentSgpa: calculatedCurrentSgpa,
      predictedSgpa: calculatedPredictedSgpa,
      creditsCompleted,
      attendancePercentage: overallAttendance,
      tunableSubjects,
      subjectComparisonData,
      creditWeightedData,
      gradeDistData,
      subjectAttendanceData,
      healthScore: healthAnalysis.score,
      healthStatus: healthAnalysis.status,
      healthAnalysis
    }
  }, [activeSemester, subjectOverrides, gradeScale, targetSgpa])

  // Real-time CGPA and Semester Trends calculation across ALL semesters
  const { currentCgpa, totalDegreeCredits, sgpaTrendData, cgpaProgressionData } = useMemo(() => {
    const sgpaTrend: { semester: string; sgpa: number }[] = []
    const cgpaProgression: { semester: string; cgpa: number }[] = []
    const cgpaSemesters: SemesterForCGPA[] = []
    let totalCreditsAccumulated = baseline?.credits || 0

    allSemesters.forEach(sem => {
      const isCurrentActive = sem.id === activeSemester.id
      let semSgpa = 0
      const semCredits = sem.subjects.reduce((sum: number, s: any) => sum + s.credits, 0)
      totalCreditsAccumulated += semCredits

      if (isCurrentActive) {
        semSgpa = activeMetrics.currentSgpa
      } else {
        const semSubs: SubjectForSGPA[] = []
        sem.subjects.forEach((sub: any) => {
          const override = subjectOverrides[sub.id] !== undefined ? subjectOverrides[sub.id] : (sub.savedGrade || null)
          if (override) {
            const scaleItem = gradeScale.find(g => g.grade === override)
            if (scaleItem) {
              semSubs.push({ credits: sub.credits, gpaValue: scaleItem.gpaValue })
            }
          } else {
            const comps = (sub.markingScheme?.components || []) as CalculationComponent[]
            const currentPct = calculateSubjectPercentage(sub.marks || [], comps)
            semSubs.push({ credits: sub.credits, percentage: currentPct })
          }
        })
        semSgpa = calculateSGPA(semSubs, gradeScale)
      }

      sgpaTrend.push({ semester: sem.name, sgpa: semSgpa })
      cgpaSemesters.push({ sgpa: semSgpa, totalCredits: semCredits })
      cgpaProgression.push({ semester: sem.name, cgpa: calculateCGPA(cgpaSemesters, baseline) })
    })

    const calculatedDegreeCgpa = calculateCGPA(cgpaSemesters, baseline)

    return {
      currentCgpa: calculatedDegreeCgpa,
      totalDegreeCredits: totalCreditsAccumulated,
      sgpaTrendData: sgpaTrend,
      cgpaProgressionData: cgpaProgression
    }
  }, [allSemesters, activeSemester, activeMetrics.currentSgpa, subjectOverrides, gradeScale, baseline])

  return (
    <div className="space-y-6">
      {/* 1. Hero Metrics Barometer */}
      <HeroMetricsBarometer
        currentSgpa={activeMetrics.currentSgpa}
        predictedSgpa={activeMetrics.predictedSgpa}
        targetSgpa={targetSgpa}
        cgpa={currentCgpa}
        totalCreditsCompleted={totalDegreeCredits}
        attendancePercentage={activeMetrics.attendancePercentage}
        healthScore={activeMetrics.healthScore}
        healthStatus={activeMetrics.healthStatus}
        activeSemesterName={activeSemester.name}
      />

      {/* 2. Interactive Quick Grade & Curve Tuner */}
      <QuickGradeTuner
        subjects={activeMetrics.tunableSubjects}
        gradeScale={gradeScale}
        onGradeChange={handleGradeChange}
      />

      {/* 3. Analytics Command Center */}
      <Tabs defaultValue="trends" className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <TabsList className="grid grid-cols-3 w-full sm:w-auto h-auto">
            <TabsTrigger value="trends" className="py-1.5 px-3.5">
              <TrendUp className="size-3.5 hidden sm:inline" />
              Trends & CGPA
            </TabsTrigger>
            <TabsTrigger value="performance" className="py-1.5 px-3.5">
              <ChartPieSlice className="size-3.5 hidden sm:inline" />
              Distribution
            </TabsTrigger>
            <TabsTrigger value="attendance" className="py-1.5 px-3.5">
              <CalendarCheck className="size-3.5 hidden sm:inline" />
              Attendance
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Trends & CGPA */}
        <TabsContent value="trends" className="space-y-4 pt-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SGPATrendChart data={sgpaTrendData} prediction={activeMetrics.predictedSgpa} />
            <CGPAProgressionChart data={cgpaProgressionData} />
          </div>
        </TabsContent>

        {/* Tab 2: Performance Distribution */}
        <TabsContent value="performance" className="space-y-4 pt-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SubjectComparisonChart data={activeMetrics.subjectComparisonData} />
            <GradeDistributionPie data={activeMetrics.gradeDistData} />
          </div>
          <div className="grid grid-cols-1">
            <CreditWeightedChart data={activeMetrics.creditWeightedData} />
          </div>
        </TabsContent>

        {/* Tab 3: Attendance Analytics */}
        <TabsContent value="attendance" className="space-y-4 pt-1">
          <SubjectAttendanceChart data={activeMetrics.subjectAttendanceData} />
        </TabsContent>
      </Tabs>

      {/* 4. Action Hub (Full Width) */}
      <div className="w-full">
        <DashboardActionHub />
      </div>
    </div>
  )
}
