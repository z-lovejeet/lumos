'use client'

import { useState, useMemo } from 'react'
import { WhatIfHeroBarometer } from '@/components/strategy/WhatIfHeroBarometer'
import { WhatIfSimulatorWorkspace } from '@/components/strategy/WhatIfSimulatorWorkspace'
import { CGPAProgressionChart } from '@/components/charts/CGPAProgressionChart'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { GradeRange, calculateSGPA } from '@/lib/calculations/sgpa'
import { calculateCGPA, SemesterForCGPA, BaselineMetrics } from '@/lib/calculations/cgpa'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import { 
  simulateSemesterWhatIf, 
  STANDARD_SCENARIOS, 
  WhatIfScenarioResult 
} from '@/lib/strategy/what-if-engine'
import { 
  Sliders, 
  TrendingUp, 
  Zap, 
  Layers, 
  Calculator, 
  ArrowUpRight, 
  BookOpen 
} from 'lucide-react'
import Link from 'next/link'

interface SimulatorClientProps {
  allSemesters: any[]
  gradeScale: GradeRange[]
  currentCgpa: number
  baselineSettings?: {
    baselineCGPA?: number | null
    baselineCredits?: number | null
  }
}

export function SimulatorClient({
  allSemesters,
  gradeScale,
  currentCgpa,
  baselineSettings
}: SimulatorClientProps) {
  const activeSemester = allSemesters.find(s => s.status === 'active') || allSemesters[allSemesters.length - 1]
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>(activeSemester?.id || allSemesters[0]?.id || '')

  const selectedSemester = useMemo(() => {
    return allSemesters.find(s => s.id === selectedSemesterId) || allSemesters[0]
  }, [allSemesters, selectedSemesterId])

  // Baseline metric
  const baseline: BaselineMetrics | null = (baselineSettings?.baselineCredits && baselineSettings?.baselineCGPA)
    ? { cgpa: baselineSettings.baselineCGPA, credits: baselineSettings.baselineCredits }
    : null

  // Compute baseline percentage per subject in the selected semester
  const baselineSubjects = useMemo(() => {
    if (!selectedSemester) return []
    return (selectedSemester.subjects || []).map((sub: any) => {
      const comps = (sub.markingScheme?.components || []) as CalculationComponent[]
      const currentPct = calculateSubjectPercentage(sub.marks || [], comps)
      return {
        id: sub.id,
        name: sub.name,
        code: sub.code,
        credits: sub.credits,
        category: sub.category,
        baselinePercentage: currentPct
      }
    })
  }, [selectedSemester])

  // Custom simulated percentage overrides
  const [simulatedPercentages, setSimulatedPercentages] = useState<Record<string, number>>({})

  // Other semesters for CGPA computation
  const otherSemesters: SemesterForCGPA[] = useMemo(() => {
    return allSemesters
      .filter(s => s.id !== selectedSemesterId)
      .map(s => {
        const semCredits = s.subjects.reduce((sum: number, sub: any) => sum + sub.credits, 0)
        const semSubs = s.subjects.map((sub: any) => {
          if (sub.savedGrade) {
            const scaleItem = gradeScale.find(g => g.grade === sub.savedGrade)
            return { credits: sub.credits, gpaValue: scaleItem ? scaleItem.gpaValue : 0 }
          }
          const comps = (sub.markingScheme?.components || []) as CalculationComponent[]
          const pct = calculateSubjectPercentage(sub.marks || [], comps)
          return { credits: sub.credits, percentage: pct }
        })
        const sgpa = calculateSGPA(semSubs, gradeScale)
        return { sgpa, totalCredits: semCredits }
      })
  }, [allSemesters, selectedSemesterId, gradeScale])

  // Run simulation
  const scenario: WhatIfScenarioResult = useMemo(() => {
    return simulateSemesterWhatIf(
      baselineSubjects,
      simulatedPercentages,
      gradeScale,
      otherSemesters,
      baseline
    )
  }, [baselineSubjects, simulatedPercentages, gradeScale, otherSemesters, baseline])

  // Handlers
  const handlePercentageChange = (subjectId: string, value: number) => {
    setSimulatedPercentages(prev => ({
      ...prev,
      [subjectId]: value
    }))
  }

  const handleApplyPreset = (presetId: string) => {
    const preset = STANDARD_SCENARIOS.find(s => s.id === presetId)
    if (preset) {
      const generated = preset.generatePercentages(baselineSubjects)
      setSimulatedPercentages(generated)
    }
  }

  const handleReset = () => {
    setSimulatedPercentages({})
  }

  if (allSemesters.length === 0) {
    return (
      <Card className="border-dashed border-2 bg-muted/10 p-12 text-center space-y-3">
        <BookOpen className="h-10 w-10 text-muted-foreground mx-auto" />
        <CardTitle>No Semesters Found</CardTitle>
        <CardDescription>Add academic terms and course assessments to activate the What-If Simulator.</CardDescription>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* 1. Hero Simulation Barometer */}
      <WhatIfHeroBarometer
        scenario={scenario}
        currentCgpa={currentCgpa}
        activeSemesterName={selectedSemester?.name || ''}
      />

      {/* 2. Term Switcher */}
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
                  onClick={() => {
                    setSelectedSemesterId(sem.id)
                    setSimulatedPercentages({})
                  }}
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

        <Link href="/calculator">
          <Button size="sm" variant="outline" className="text-xs h-8 font-semibold shadow-xs">
            <Calculator className="h-3.5 w-3.5 mr-1.5 text-primary" />
            Open in GPA Calculator
          </Button>
        </Link>
      </div>

      {/* 3. Simulator Workspace Tabs */}
      <Tabs defaultValue="sliders" className="space-y-4">
        <TabsList className="bg-muted/60 p-1 rounded-xl grid grid-cols-2 w-full sm:w-auto h-auto">
          <TabsTrigger value="sliders" className="text-xs font-semibold py-1.5 px-3">
            <Sliders className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
            Interactive Sliders ({scenario.subjects.length})
          </TabsTrigger>
          <TabsTrigger value="roi" className="text-xs font-semibold py-1.5 px-3">
            <Zap className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
            Credit ROI Matrix
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Interactive Sliders Workspace */}
        <TabsContent value="sliders" className="space-y-4 pt-1">
          <WhatIfSimulatorWorkspace
            subjects={scenario.subjects}
            simulatedPercentages={simulatedPercentages}
            onPercentageChange={handlePercentageChange}
            onApplyPreset={handleApplyPreset}
            onReset={handleReset}
          />
        </TabsContent>

        {/* Tab 2: Credit ROI Sensitivity Matrix */}
        <TabsContent value="roi" className="space-y-4 pt-1">
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Course Sensitivity & ROI Matrix
              </CardTitle>
              <CardDescription className="text-xs">
                Shows the comparative SGPA impact of improving marks across different courses based on their credit weights.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="divide-y divide-border/60">
                {scenario.subjects.map((sub) => {
                  const sgpaLiftPerPoint = Number(((1 * sub.credits) / scenario.totalCredits).toFixed(2))
                  return (
                    <div key={sub.id} className="py-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-foreground">{sub.code}</span>
                          <span className="text-muted-foreground">{sub.name}</span>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">{sub.credits} cr</Badge>
                        </div>
                        <span className="text-[11px] text-muted-foreground block mt-0.5">
                          Current: {sub.baselinePercentage.toFixed(1)}% (Grade {sub.baselineGrade}) ➔ Simulated: {sub.simulatedPercentage.toFixed(1)}% (Grade {sub.simulatedGrade})
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="secondary" className="text-xs font-bold text-primary bg-primary/10">
                          +{sgpaLiftPerPoint} SGPA per Grade Jump
                        </Badge>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
