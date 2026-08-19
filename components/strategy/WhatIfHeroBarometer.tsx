'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { WhatIfScenarioResult } from '@/lib/strategy/what-if-engine'
import { Sparkles, TrendingUp, Award, Layers, ArrowUpRight, ArrowDownRight } from 'lucide-react'

interface WhatIfHeroBarometerProps {
  scenario: WhatIfScenarioResult
  currentCgpa: number
  activeSemesterName: string
}

export function WhatIfHeroBarometer({
  scenario,
  currentCgpa,
  activeSemesterName
}: WhatIfHeroBarometerProps) {
  const isPositiveSgpa = scenario.sgpaDelta >= 0
  const isPositiveCgpa = scenario.cgpaDelta >= 0

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Simulated Term SGPA */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Simulated Term SGPA
            </CardDescription>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-500/30 text-blue-600 dark:text-blue-400 font-semibold">
              {activeSemesterName}
            </Badge>
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight flex items-baseline gap-2">
            <span>{scenario.simulatedSgpa.toFixed(2)}</span>
            <Badge 
              variant="outline" 
              className={`text-xs px-2 py-0.5 font-bold ${
                isPositiveSgpa 
                  ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' 
                  : 'bg-destructive/10 text-destructive border-destructive/30'
              }`}
            >
              {isPositiveSgpa ? `+${scenario.sgpaDelta.toFixed(2)}` : `${scenario.sgpaDelta.toFixed(2)}`}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Baseline SGPA: <strong className="text-foreground">{scenario.baselineSgpa.toFixed(2)}</strong>
        </CardContent>
      </Card>

      {/* 2. Forecasted Degree CGPA */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Forecasted Degree CGPA
            </CardDescription>
            <Award className="h-4 w-4 text-violet-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight flex items-baseline gap-2">
            <span>{scenario.forecastedCgpa.toFixed(2)}</span>
            <Badge 
              variant="outline" 
              className={`text-xs px-2 py-0.5 font-bold ${
                isPositiveCgpa 
                  ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' 
                  : 'bg-destructive/10 text-destructive border-destructive/30'
              }`}
            >
              {isPositiveCgpa ? `+${scenario.cgpaDelta.toFixed(2)}` : `${scenario.cgpaDelta.toFixed(2)}`}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Current CGPA: <strong className="text-foreground">{currentCgpa.toFixed(2)}</strong>
        </CardContent>
      </Card>

      {/* 3. Term Workload */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Simulated Workload
            </CardDescription>
            <Layers className="h-4 w-4 text-emerald-500" />
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight pt-0.5 text-emerald-600 dark:text-emerald-400">
            {scenario.totalCredits} Credits
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Across {scenario.subjects.length} courses
        </CardContent>
      </Card>

      {/* 4. Scenario Shift Indicator */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Simulation Status
            </CardDescription>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>
          <CardTitle className="text-xl font-bold tracking-tight pt-1">
            {scenario.sgpaDelta > 0 ? (
              <span className="text-emerald-500 flex items-center gap-1">
                <ArrowUpRight className="h-5 w-5" />
                Performance Lift
              </span>
            ) : scenario.sgpaDelta < 0 ? (
              <span className="text-destructive flex items-center gap-1">
                <ArrowDownRight className="h-5 w-5" />
                Stress Margin
              </span>
            ) : (
              <span className="text-muted-foreground">Baseline Active</span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Adjust sliders to test custom curves
        </CardContent>
      </Card>
    </div>
  )
}
