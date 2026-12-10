'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { WhatIfScenarioResult } from '@/lib/strategy/what-if-engine'
import { Sparkle, Medal, Stack, ArrowUpRight, ArrowDownRight } from '@phosphor-icons/react'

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
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start gap-2">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Simulated Term SGPA
            </CardDescription>
            <Badge variant="secondary" className="text-[11px] font-medium">
              {activeSemesterName}
            </Badge>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight flex items-baseline gap-2 pt-1 tabular-nums">
            <span>{scenario.simulatedSgpa.toFixed(2)}</span>
            <Badge
              variant="outline"
              className={`text-xs px-2 py-0.5 font-semibold tabular-nums ${
                isPositiveSgpa
                  ? 'bg-primary/10 text-primary border-primary/25'
                  : 'bg-destructive/10 text-destructive border-destructive/25'
              }`}
            >
              {isPositiveSgpa ? `+${scenario.sgpaDelta.toFixed(2)}` : `${scenario.sgpaDelta.toFixed(2)}`}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0 tabular-nums">
          Baseline SGPA: <strong className="text-foreground">{scenario.baselineSgpa.toFixed(2)}</strong>
        </CardContent>
      </Card>

      {/* 2. Forecasted Degree CGPA */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Forecasted Degree CGPA
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <Medal className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight flex items-baseline gap-2 pt-1 tabular-nums">
            <span>{scenario.forecastedCgpa.toFixed(2)}</span>
            <Badge
              variant="outline"
              className={`text-xs px-2 py-0.5 font-semibold tabular-nums ${
                isPositiveCgpa
                  ? 'bg-primary/10 text-primary border-primary/25'
                  : 'bg-destructive/10 text-destructive border-destructive/25'
              }`}
            >
              {isPositiveCgpa ? `+${scenario.cgpaDelta.toFixed(2)}` : `${scenario.cgpaDelta.toFixed(2)}`}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0 tabular-nums">
          Current CGPA: <strong className="text-foreground">{currentCgpa.toFixed(2)}</strong>
        </CardContent>
      </Card>

      {/* 3. Term Workload */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Simulated Workload
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <Stack className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight pt-1 text-primary tabular-nums">
            {scenario.totalCredits} <span className="text-sm font-normal text-muted-foreground">Credits</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0 tabular-nums">
          Across {scenario.subjects.length} courses
        </CardContent>
      </Card>

      {/* 4. Scenario Shift Indicator */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Simulation Status
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-secondary-accent">
              <Sparkle className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-xl font-bold tracking-tight pt-1.5">
            {scenario.sgpaDelta > 0 ? (
              <span className="text-primary flex items-center gap-1.5">
                <ArrowUpRight className="h-5 w-5" weight="bold" />
                Performance Lift
              </span>
            ) : scenario.sgpaDelta < 0 ? (
              <span className="text-destructive flex items-center gap-1.5">
                <ArrowDownRight className="h-5 w-5" weight="bold" />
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
