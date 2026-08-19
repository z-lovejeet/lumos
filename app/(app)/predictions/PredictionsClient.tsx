'use client'

import { useState, useMemo } from 'react'
import { PredictionHeroBarometer } from '@/components/predictions/PredictionHeroBarometer'
import { SubjectPredictionCard } from '@/components/predictions/SubjectPredictionCard'
import { StrategicActionAdvisory } from '@/components/predictions/StrategicActionAdvisory'
import { SGPATrendChart } from '@/components/charts/SGPATrendChart'
import { CGPAProgressionChart } from '@/components/charts/CGPAProgressionChart'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { GradeRange, calculateSGPA, getGradeFromPercentage } from '@/lib/calculations/sgpa'
import { calculateCGPA, SemesterForCGPA, BaselineMetrics } from '@/lib/calculations/cgpa'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import { 
  analyzeSemesterHolisticPrediction, 
  SemesterHolisticAnalysis,
  SubjectInputForPrediction
} from '@/lib/predictions/holistic-engine'
import { 
  Sparkles, 
  Search, 
  SlidersHorizontal, 
  TrendingUp, 
  Zap, 
  Layers, 
  BookOpen,
  Compass
} from 'lucide-react'

interface PredictionsClientProps {
  allSemesters: any[]
  gradeScale: GradeRange[]
  currentCgpa: number
  baselineSettings?: {
    baselineCGPA?: number | null
    baselineCredits?: number | null
  }
}

export function PredictionsClient({
  allSemesters,
  gradeScale,
  currentCgpa,
  baselineSettings
}: PredictionsClientProps) {
  const activeSemester = allSemesters.find(s => s.status === 'active') || allSemesters[allSemesters.length - 1]
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>(activeSemester?.id || allSemesters[0]?.id || '')

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'opportunity' | 'risk' | 'high-confidence'>('all')

  const selectedSemester = useMemo(() => {
    return allSemesters.find(s => s.id === selectedSemesterId) || allSemesters[0]
  }, [allSemesters, selectedSemesterId])

  // Baseline
  const baseline: BaselineMetrics | null = (baselineSettings?.baselineCredits && baselineSettings?.baselineCGPA)
    ? { cgpa: baselineSettings.baselineCGPA, credits: baselineSettings.baselineCredits }
    : null

  // Run Holistic Prediction Analysis on Selected Semester
  const analysis: SemesterHolisticAnalysis = useMemo(() => {
    if (!selectedSemester) {
      return {
        semesterId: '',
        semesterName: '',
        totalCredits: 0,
        evaluatedCurriculumPercentage: 0,
        overallConfidence: 0,
        expectedSgpa: 0,
        bestPossibleSgpa: 0,
        worstPossibleSgpa: 0,
        realisticSgpaRange: { low: 0, high: 0 },
        gradeDistribution: [],
        subjectPredictions: [],
        recommendations: []
      }
    }

    const subjectsInput: SubjectInputForPrediction[] = (selectedSemester.subjects || []).map((sub: any) => {
      let conducted = sub.totalClassesConducted || 0
      let attended = sub.totalClassesAttended || 0
      if (sub.attendance && sub.attendance.length > 0) {
        conducted += sub.attendance.length
        attended += sub.attendance.filter((a: any) => a.attended).length
      }

      return {
        id: sub.id,
        name: sub.name,
        code: sub.code,
        credits: sub.credits,
        category: sub.category,
        difficulty: sub.difficulty || 'medium',
        savedGrade: sub.savedGrade,
        markingScheme: sub.markingScheme,
        marks: sub.marks || [],
        attendance: conducted > 0 ? { attended, total: conducted } : null
      }
    })

    return analyzeSemesterHolisticPrediction(
      selectedSemester.id,
      selectedSemester.name,
      subjectsInput,
      gradeScale
    )
  }, [selectedSemester, gradeScale])

  // Forecast post-term CGPA and Historical Trends
  const { forecastedCgpa, sgpaTrendData, cgpaProgressionData } = useMemo(() => {
    const sgpaTrend: { semester: string; sgpa: number }[] = []
    const cgpaProgression: { semester: string; cgpa: number }[] = []
    const cgpaSemesters: SemesterForCGPA[] = []

    allSemesters.forEach(sem => {
      let semSgpa = 0
      const semCredits = sem.subjects.reduce((sum: number, s: any) => sum + s.credits, 0)

      if (sem.id === selectedSemesterId) {
        semSgpa = analysis.expectedSgpa
      } else {
        const semSubs: any[] = []
        sem.subjects.forEach((sub: any) => {
          if (sub.savedGrade) {
            const scaleItem = gradeScale.find(g => g.grade === sub.savedGrade)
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

    const finalCgpa = calculateCGPA(cgpaSemesters, baseline)

    return {
      forecastedCgpa: finalCgpa,
      sgpaTrendData: sgpaTrend,
      cgpaProgressionData: cgpaProgression
    }
  }, [allSemesters, selectedSemesterId, analysis.expectedSgpa, gradeScale, baseline])

  // Filtered Subject List
  const filteredSubjects = useMemo(() => {
    return analysis.subjectPredictions.filter(sub => {
      const matchesSearch = 
        sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.code.toLowerCase().includes(searchQuery.toLowerCase())

      if (!matchesSearch) return false

      if (filterType === 'opportunity') {
        return sub.nextGradeOpportunity && sub.nextGradeOpportunity.isClose
      }
      if (filterType === 'risk') {
        return sub.lowerGradeRisk && sub.lowerGradeRisk.isAtRisk
      }
      if (filterType === 'high-confidence') {
        return sub.confidenceScore >= 70
      }

      return true
    })
  }, [analysis.subjectPredictions, searchQuery, filterType])

  if (allSemesters.length === 0) {
    return (
      <Card className="border-dashed border-2 bg-muted/10 p-12 text-center space-y-3">
        <BookOpen className="h-10 w-10 text-muted-foreground mx-auto" />
        <CardTitle>No Semesters Found</CardTitle>
        <CardDescription>Add academic terms and course assessments to activate the Prediction Engine.</CardDescription>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* 1. Hero Intelligence Barometer */}
      <PredictionHeroBarometer
        analysis={analysis}
        currentCgpa={currentCgpa}
        forecastedCgpa={forecastedCgpa}
        activeSemesterName={selectedSemester?.name || ''}
      />

      {/* 2. Term Switcher & Quick Navigation Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-3.5 rounded-xl border bg-card/60 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider shrink-0">
            Select Term:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {allSemesters.map((sem) => {
              const isSelected = sem.id === selectedSemesterId
              return (
                <Button
                  key={sem.id}
                  size="sm"
                  variant={isSelected ? 'default' : 'outline'}
                  onClick={() => setSelectedSemesterId(sem.id)}
                  className={`text-xs h-8 px-3 rounded-lg ${isSelected ? 'font-bold shadow-xs' : 'text-muted-foreground'}`}
                >
                  {sem.name}
                  {sem.status === 'active' && (
                    <span className="ml-1.5 text-[9px] px-1 py-0 rounded bg-primary-foreground/20 text-current">
                      Active
                    </span>
                  )}
                </Button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 3. Prediction Views Tabs */}
      <Tabs defaultValue="forecasts" className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <TabsList className="bg-muted/60 p-1 rounded-xl grid grid-cols-3 w-full sm:w-auto h-auto">
            <TabsTrigger value="forecasts" className="text-xs font-semibold py-1.5 px-3">
              <Layers className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
              Course Forecasts ({analysis.subjectPredictions.length})
            </TabsTrigger>
            <TabsTrigger value="strategy" className="text-xs font-semibold py-1.5 px-3">
              <Zap className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
              Strategic Advisory ({analysis.recommendations.length})
            </TabsTrigger>
            <TabsTrigger value="trends" className="text-xs font-semibold py-1.5 px-3">
              <TrendingUp className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
              Trajectory & CGPA
            </TabsTrigger>
          </TabsList>

          {/* Search & Filter Controls for Forecasts Tab */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-48">
              <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
              <Input
                placeholder="Search course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 text-xs pl-8"
              />
            </div>
          </div>
        </div>

        {/* Tab 1: Course Forecasts Grid */}
        <TabsContent value="forecasts" className="space-y-4 pt-1">
          {/* Quick Filter Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              size="sm"
              variant={filterType === 'all' ? 'default' : 'outline'}
              onClick={() => setFilterType('all')}
              className="text-xs h-7 px-2.5 rounded-md"
            >
              All Courses ({analysis.subjectPredictions.length})
            </Button>
            <Button
              size="sm"
              variant={filterType === 'opportunity' ? 'default' : 'outline'}
              onClick={() => setFilterType('opportunity')}
              className="text-xs h-7 px-2.5 rounded-md"
            >
              Upgrade Opportunities ({analysis.subjectPredictions.filter(p => p.nextGradeOpportunity?.isClose).length})
            </Button>
            <Button
              size="sm"
              variant={filterType === 'risk' ? 'default' : 'outline'}
              onClick={() => setFilterType('risk')}
              className="text-xs h-7 px-2.5 rounded-md"
            >
              At Risk Boundary ({analysis.subjectPredictions.filter(p => p.lowerGradeRisk?.isAtRisk).length})
            </Button>
            <Button
              size="sm"
              variant={filterType === 'high-confidence' ? 'default' : 'outline'}
              onClick={() => setFilterType('high-confidence')}
              className="text-xs h-7 px-2.5 rounded-md"
            >
              High Confidence (≥70%)
            </Button>
          </div>

          {filteredSubjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSubjects.map((pred) => (
                <SubjectPredictionCard key={pred.id} prediction={pred} />
              ))}
            </div>
          ) : (
            <Card className="border-dashed border-2 bg-muted/10 p-8 text-center space-y-2">
              <Search className="h-8 w-8 text-muted-foreground mx-auto" />
              <CardTitle className="text-sm">No Courses Matched Filter</CardTitle>
              <CardDescription className="text-xs">Try selecting 'All Courses' or clearing your search.</CardDescription>
            </Card>
          )}
        </TabsContent>

        {/* Tab 2: Strategic Advisory */}
        <TabsContent value="strategy" className="space-y-4 pt-1">
          <StrategicActionAdvisory
            recommendations={analysis.recommendations}
            activeSemesterName={selectedSemester?.name || ''}
          />
        </TabsContent>

        {/* Tab 3: Trajectory & CGPA Progression */}
        <TabsContent value="trends" className="space-y-4 pt-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SGPATrendChart data={sgpaTrendData} prediction={analysis.expectedSgpa} />
            <CGPAProgressionChart data={cgpaProgressionData} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
