'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Target, AlertCircle, BookOpen, ArrowUpRight, Sliders, Sparkles, Zap, ChevronRight } from 'lucide-react'
import { StrategyRecommendation } from '@/lib/strategy/strategy-engine'
import { StudyPriority } from '@/lib/strategy/study-priority'
import { RiskAlert } from '@/lib/alerts/risk-detector'
import Link from 'next/link'

export default function StrategyPage() {
  const [data, setData] = useState<{
    recommendations: StrategyRecommendation[]
    priorities: StudyPriority[]
    risks: RiskAlert[]
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStrategy() {
      try {
        const res = await fetch('/api/strategy')
        if (res.ok) {
          setData(await res.json())
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchStrategy()
  }, [])

  if (loading) {
    return (
      <div className="flex-1 p-8 text-center text-sm text-muted-foreground flex items-center justify-center min-h-[300px]">
        <Sparkles className="h-5 w-5 text-primary animate-pulse mr-2" />
        Analyzing academic workload and generating optimal study roadmap...
      </div>
    )
  }

  if (!data || data.priorities.length === 0) {
    return (
      <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Zap className="h-7 w-7 text-primary" />
            AI Academic Strategy
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            ROI-ranked study priorities and intervention alerts to maximize your term SGPA.
          </p>
        </div>

        <Card className="border-dashed border-2 bg-muted/20 mt-4 p-12 text-center space-y-3">
          <BookOpen className="h-10 w-10 text-muted-foreground mx-auto" />
          <CardTitle className="text-lg">No Academic Data Found</CardTitle>
          <CardDescription className="text-xs max-w-md mx-auto">
            Log your semester subjects and assessment marks to unlock AI-driven study ranking and intervention insights.
          </CardDescription>
          <div className="pt-2">
            <Link href="/marks">
              <Button size="sm">Log Marks</Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Zap className="h-7 w-7 text-primary" />
            AI Academic Strategy
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            ROI-ranked study priorities and boundary interventions to maximize your term SGPA.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/what-if">
            <Button size="sm" variant="outline" className="text-xs h-8 font-semibold shadow-xs">
              <Sliders className="h-3.5 w-3.5 mr-1.5 text-primary" />
              What-If Simulator
            </Button>
          </Link>
          <Link href="/target-grade">
            <Button size="sm" className="text-xs h-8 font-semibold shadow-xs">
              <Target className="h-3.5 w-3.5 mr-1.5" />
              Target Planner
            </Button>
          </Link>
        </div>
      </div>

      {/* Active Risks */}
      {data.risks.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold tracking-tight uppercase text-muted-foreground flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 text-destructive" /> 
            Active Risk Watch
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            {data.risks.map(risk => (
              <Card 
                key={risk.id} 
                className={`border shadow-xs ${
                  risk.severity === 'critical' ? 'border-destructive/30 bg-destructive/5' : 'border-amber-500/30 bg-amber-500/5'
                }`}
              >
                <CardHeader className="p-4 pb-1">
                  <CardTitle className="text-sm flex justify-between items-center">
                    <span className="font-bold">
                      {risk.type === 'attendance' ? 'Attendance Compliance Alert' : 'Academic Grade Risk'}
                    </span>
                    <Badge variant={risk.severity === 'critical' ? 'destructive' : 'outline'} className={`text-[10px] px-1.5 py-0 ${
                      risk.severity === 'warning' ? 'text-amber-600 border-amber-500/40 bg-amber-500/10' : ''
                    }`}>
                      {risk.severity}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1">
                  <p className="text-xs text-muted-foreground leading-relaxed">{risk.message}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {/* Top ROI Recommendations */}
        <Card className="md:col-span-2 border shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  Highest ROI Interventions
                </CardTitle>
                <CardDescription className="text-xs">
                  Targeted study effort in these subjects delivers the highest SGPA return.
                </CardDescription>
              </div>

              <Badge variant="outline" className="text-xs font-bold bg-primary/10 text-primary border-primary/30">
                {data.recommendations.length} Active
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 pt-0">
            {data.recommendations.map((rec, i) => (
              <div 
                key={i} 
                className="p-3.5 rounded-xl border bg-card/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 capitalize">
                      {rec.type}
                    </Badge>
                    <span className="font-bold text-sm text-foreground">{rec.subjectName}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{rec.message}</p>
                </div>

                <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-lg flex items-center gap-1.5 whitespace-nowrap text-xs font-bold shrink-0 border border-emerald-500/20">
                  <ArrowUpRight className="h-4 w-4" />
                  <span>+{rec.sgpaImpact.toFixed(2)} SGPA</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Study Priority Ranker */}
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-500" />
              Study Priority Ranker
            </CardTitle>
            <CardDescription className="text-xs">
              Personalized order of study based on credit weight and exam proximity.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-2.5 pt-0">
            {data.priorities.map(p => (
              <div key={p.subjectId} className="flex items-start gap-3 p-3 rounded-xl border bg-card/60 shadow-xs text-xs">
                <div className="bg-primary/10 text-primary w-7 h-7 rounded-lg flex items-center justify-center font-extrabold text-xs shrink-0 border border-primary/20">
                  #{p.rank}
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-foreground text-xs">{p.subjectName}</p>
                  <ul className="space-y-0.5">
                    {p.reasons.map((reason, i) => (
                      <li key={i} className="text-[11px] text-muted-foreground flex items-center gap-1 before:content-['•'] before:text-primary">
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
