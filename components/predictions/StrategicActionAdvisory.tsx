'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { StrategicRecommendation } from '@/lib/predictions/holistic-engine'
import {
  Sparkle,
  Warning,
  Lightning,
  ArrowUpRight,
  Target,
  CheckCircle,
  Info,
} from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface StrategicActionAdvisoryProps {
  recommendations: StrategicRecommendation[]
  activeSemesterName: string
}

export function StrategicActionAdvisory({
  recommendations,
  activeSemesterName
}: StrategicActionAdvisoryProps) {
  if (recommendations.length === 0) {
    return (
      <Card className="clay-surface p-10 text-center space-y-3">
        <div className="clay-well h-12 w-12 rounded-2xl mx-auto flex items-center justify-center text-primary">
          <CheckCircle className="h-6 w-6" weight="fill" />
        </div>
        <CardTitle className="text-base font-bold">All Academic Metrics On Track</CardTitle>
        <CardDescription className="text-xs max-w-md mx-auto">
          No urgent boundary risks or high-drag attendance penalties detected in {activeSemesterName}. Keep up the steady performance.
        </CardDescription>
      </Card>
    )
  }

  const opportunities = recommendations.filter(r => r.type === 'opportunity')
  const risks = recommendations.filter(r => r.type === 'risk' || r.type === 'attendance')

  return (
    <div className="space-y-6">
      {/* 1. High-Leverage Grade Upgrade Opportunities */}
      {opportunities.length > 0 && (
        <Card className="clay-surface">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Lightning className="h-4 w-4 text-primary" weight="fill" />
                  High-Leverage Grade Upgrade Opportunities
                </CardTitle>
                <CardDescription className="text-xs">
                  Courses within reach of the next higher letter grade. Small gains here produce the highest overall SGPA lift.
                </CardDescription>
              </div>

              <Link
                href="/target-grade"
                className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'text-xs gap-1.5 shrink-0')}
              >
                <Target className="h-3.5 w-3.5" />
                Optimize in Target Planner
              </Link>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {opportunities.map((opp, idx) => (
                <div
                  key={idx}
                  className="clay-well p-4 rounded-2xl border border-primary/20 space-y-2.5"
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-xs text-foreground flex items-center gap-1.5">
                      <Sparkle className="h-3.5 w-3.5 text-primary shrink-0" weight="fill" />
                      {opp.title}
                    </span>
                    <Badge variant="outline" className="text-[10px] px-2 py-0.5 font-semibold bg-primary/10 text-primary border-primary/25 shrink-0 tabular-nums">
                      {opp.metricBadge}
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {opp.description}
                  </p>

                  <div className="p-2.5 rounded-xl bg-card/70 border border-primary/15 text-[11px] text-foreground font-medium flex items-center gap-2">
                    <ArrowUpRight className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>{opp.actionableTip}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 2. Critical Boundary & Attendance Risk Watch */}
      {risks.length > 0 && (
        <Card className="clay-surface">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Warning className="h-4 w-4 text-secondary-accent" weight="fill" />
              Risk Watch & Boundary Protection
            </CardTitle>
            <CardDescription className="text-xs">
              Subjects close to dropping a grade cutoff or under attendance review.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3 pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {risks.map((risk, idx) => (
                <div
                  key={idx}
                  className="clay-well p-4 rounded-2xl border border-secondary-accent/25 space-y-2.5"
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-xs text-foreground flex items-center gap-1.5">
                      <Warning className="h-3.5 w-3.5 text-secondary-accent shrink-0" weight="fill" />
                      {risk.title}
                    </span>
                    <Badge variant="outline" className="text-[10px] px-2 py-0.5 font-semibold bg-secondary-accent/12 text-secondary-accent border-secondary-accent/25 shrink-0 tabular-nums">
                      {risk.metricBadge}
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {risk.description}
                  </p>

                  <div className="p-2.5 rounded-xl bg-card/70 border border-secondary-accent/15 text-[11px] text-foreground font-medium flex items-center gap-2">
                    <Info className="h-3.5 w-3.5 text-secondary-accent shrink-0" />
                    <span>{risk.actionableTip}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
