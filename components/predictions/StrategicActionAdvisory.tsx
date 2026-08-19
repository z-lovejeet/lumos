'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { StrategicRecommendation } from '@/lib/predictions/holistic-engine'
import { 
  Sparkles, 
  AlertTriangle, 
  Zap, 
  ArrowUpRight, 
  CalendarDays, 
  Target, 
  CheckCircle2,
  TrendingUp
} from 'lucide-react'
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
      <Card className="border-dashed border-2 bg-muted/10 p-8 text-center space-y-2">
        <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
        <CardTitle className="text-base font-bold">All Academic Metrics On Track</CardTitle>
        <CardDescription className="text-xs max-w-md mx-auto">
          No urgent boundary risks or high-drag attendance penalties detected in {activeSemesterName}. Keep up the steady performance!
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
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Zap className="h-4 w-4 text-emerald-500" />
                  High-Leverage Grade Upgrade Opportunities
                </CardTitle>
                <CardDescription className="text-xs">
                  Courses within reach of the next higher letter grade. Small gains here produce the highest overall SGPA lift.
                </CardDescription>
              </div>

              <Link href="/target-grade">
                <Button size="sm" variant="outline" className="text-xs h-8">
                  <Target className="h-3.5 w-3.5 mr-1.5" />
                  Optimize in Target Planner
                </Button>
              </Link>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {opportunities.map((opp, idx) => (
                <div 
                  key={idx} 
                  className="p-3.5 rounded-xl border bg-gradient-to-br from-emerald-500/5 via-card to-background border-emerald-500/20 space-y-2.5"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs text-foreground flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                      {opp.title}
                    </span>
                    <Badge variant="outline" className="text-[10px] px-2 py-0.5 font-bold bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                      {opp.metricBadge}
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {opp.description}
                  </p>

                  <div className="p-2 rounded-md bg-background/80 border border-emerald-500/15 text-[11px] text-foreground font-medium flex items-center gap-2">
                    <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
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
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Risk Watch & Boundary Protection
            </CardTitle>
            <CardDescription className="text-xs">
              Subjects close to dropping a grade cutoff or under attendance review.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3 pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {risks.map((risk, idx) => (
                <div 
                  key={idx} 
                  className="p-3.5 rounded-xl border bg-gradient-to-br from-amber-500/5 via-card to-background border-amber-500/20 space-y-2.5"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs text-foreground flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                      {risk.title}
                    </span>
                    <Badge variant="outline" className="text-[10px] px-2 py-0.5 font-bold bg-amber-500/10 text-amber-600 border-amber-500/30">
                      {risk.metricBadge}
                    </Badge>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {risk.description}
                  </p>

                  <div className="p-2 rounded-md bg-background/80 border border-amber-500/15 text-[11px] text-foreground font-medium flex items-center gap-2">
                    <span>💡 {risk.actionableTip}</span>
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
