'use client'

import { useState } from 'react'
import { CourseTargetOptimizer } from './CourseTargetOptimizer'
import { SemesterTargetPlanner } from './SemesterTargetPlanner'
import { DegreeTargetForecaster } from './DegreeTargetForecaster'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { GradeRange } from '@/lib/calculations/sgpa'
import { Target, Scales, GraduationCap } from '@phosphor-icons/react'

interface TargetGradeClientProps {
  semesters: any[]
  gradeScale: GradeRange[]
  currentCgpa: number
  totalCreditsCompleted: number
  baselineSettings?: {
    baselineCGPA?: number | null
    baselineCredits?: number | null
    targetSGPA?: number | null
    targetCGPA?: number | null
  }
}

export function TargetGradeClient({
  semesters,
  gradeScale,
  currentCgpa,
  totalCreditsCompleted,
  baselineSettings
}: TargetGradeClientProps) {
  const activeSemester = semesters.find(s => s.status === 'active') || semesters[semesters.length - 1]
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>(activeSemester?.id || semesters[0]?.id || '')

  return (
    <div className="space-y-6">
      {/* 3-Tier Target Tabs */}
      <Tabs defaultValue="course" className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <TabsList className="clay-well p-1.5 rounded-2xl grid grid-cols-3 w-full sm:w-auto h-auto gap-1">
            <TabsTrigger value="course" className="text-xs font-semibold py-1.5 px-3 gap-1.5 rounded-xl">
              <Target className="h-3.5 w-3.5 hidden sm:inline" />
              Course Optimizer
            </TabsTrigger>
            <TabsTrigger value="semester" className="text-xs font-semibold py-1.5 px-3 gap-1.5 rounded-xl">
              <Scales className="h-3.5 w-3.5 hidden sm:inline" />
              Semester Planner
            </TabsTrigger>
            <TabsTrigger value="degree" className="text-xs font-semibold py-1.5 px-3 gap-1.5 rounded-xl">
              <GraduationCap className="h-3.5 w-3.5 hidden sm:inline" />
              Degree Forecaster
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Course-Level Target Optimizer */}
        <TabsContent value="course" className="pt-1">
          <CourseTargetOptimizer
            semesters={semesters}
            gradeScale={gradeScale}
            selectedSemesterId={selectedSemesterId}
            onSemesterChange={setSelectedSemesterId}
          />
        </TabsContent>

        {/* Tab 2: Semester SGPA Planner */}
        <TabsContent value="semester" className="pt-1">
          <SemesterTargetPlanner
            semesters={semesters}
            gradeScale={gradeScale}
            selectedSemesterId={selectedSemesterId}
            onSemesterChange={setSelectedSemesterId}
            initialTargetSgpa={baselineSettings?.targetSGPA || 8.5}
          />
        </TabsContent>

        {/* Tab 3: Degree CGPA Forecaster */}
        <TabsContent value="degree" className="pt-1">
          <DegreeTargetForecaster
            currentCgpa={currentCgpa}
            completedCredits={totalCreditsCompleted}
            baselineCredits={baselineSettings?.baselineCredits}
            initialTargetCgpa={baselineSettings?.targetCGPA || 8.5}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
