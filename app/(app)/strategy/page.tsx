import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  Target,
  WarningCircle,
  BookOpen,
  ArrowUpRight,
  Sliders,
  Lightning,
} from '@phosphor-icons/react/ssr'
import { getAuthUser } from '@/lib/supabase/server'
import { getGradeScaleAndSettings, getSemestersFull } from '@/lib/data/academic'
import { generateStrategy } from '@/lib/strategy/strategy-engine'
import { detectRisks } from '@/lib/alerts/risk-detector'
import { calculateStudyPriorities } from '@/lib/strategy/study-priority'
import { calculateAttendancePercent } from '@/lib/calculations/attendance'
import { parseMarkingComponents } from '@/lib/calculations/percentage'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { PageHeader } from '@/components/layout/PageHeader'
import { cn } from '@/lib/utils'

export const metadata = {
  title: 'AI Academic Strategy - Lumos',
  description: 'ROI-ranked study priorities and boundary interventions to maximize your term SGPA',
}

export default async function StrategyPage() {
  const user = await getAuthUser()
  if (!user) {
    redirect('/login')
  }

  const [allSemesters, { gradeScale }] = await Promise.all([
    getSemestersFull(user.id),
    getGradeScaleAndSettings(user.id),
  ])

  const activeSemester =
    allSemesters.find((s) => s.status === 'active') || allSemesters[allSemesters.length - 1]

  const subjectsData = activeSemester
    ? activeSemester.subjects.map((s) => {
        const components = s.markingScheme
          ? parseMarkingComponents(s.markingScheme.components)
          : [{ name: 'Final', maxMarks: 100, weight: 100, isOptional: false }]
        const totalClasses = s.attendance.length
        const attendedClasses = s.attendance.filter((a) => a.attended).length
        const attendancePercent = calculateAttendancePercent(attendedClasses, totalClasses)
        return {
          id: s.id,
          name: s.name,
          credits: s.credits,
          marks: s.marks,
          components,
          attendancePercent,
          upcomingExamsCount: 0,
        }
      })
    : []

  const recommendations =
    subjectsData.length > 0 ? generateStrategy({ subjects: subjectsData, gradeScale }) : []
  const priorities =
    subjectsData.length > 0 ? calculateStudyPriorities({ subjects: subjectsData, gradeScale }) : []
  const risks =
    subjectsData.length > 0
      ? detectRisks({ subjects: subjectsData, gradeScale, sgpaTrend: [] })
      : []

  const data = { recommendations, priorities, risks }

  if (!activeSemester || data.priorities.length === 0) {
    return (
      <div className="flex-1 space-y-6">
        <PageHeader
          title="AI Academic Strategy"
          description="ROI-ranked study priorities and intervention alerts to maximize your term SGPA."
        />

        <Card className="clay-surface p-12 text-center space-y-4">
          <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
            <BookOpen className="h-7 w-7" weight="duotone" />
          </div>
          <div className="space-y-1.5">
            <CardTitle className="text-lg">No Academic Data Found</CardTitle>
            <CardDescription className="text-xs max-w-md mx-auto">
              Log your semester subjects and assessment marks to unlock AI-driven study ranking and intervention insights.
            </CardDescription>
          </div>
          <div>
            <Link href="/marks" className={buttonVariants({ size: 'sm' })}>
              Log Marks
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6">
      <PageHeader
        title="AI Academic Strategy"
        description="ROI-ranked study priorities and boundary interventions to maximize your term SGPA."
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/what-if"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'text-xs gap-1.5')}
            >
              <Sliders className="h-3.5 w-3.5 text-primary" />
              What-If Simulator
            </Link>
            <Link
              href="/target-grade"
              className={cn(buttonVariants({ size: 'sm' }), 'text-xs gap-1.5')}
            >
              <Target className="h-3.5 w-3.5" />
              Target Planner
            </Link>
          </div>
        }
      />

      {/* Active Risks */}
      {data.risks.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold tracking-wider uppercase text-muted-foreground flex items-center gap-1.5">
            <WarningCircle className="h-4 w-4 text-destructive" weight="fill" />
            Active Risk Watch
          </h3>
          <div className="grid gap-3.5 md:grid-cols-2">
            {data.risks.map(risk => (
              <Card
                key={risk.id}
                className={`clay-surface ${
                  risk.severity === 'critical' ? 'border-destructive/30' : 'border-secondary-accent/30'
                }`}
              >
                <CardHeader className="p-4 pb-1">
                  <CardTitle className="text-sm flex justify-between items-center gap-2">
                    <span className="font-bold">
                      {risk.type === 'attendance' ? 'Attendance Compliance Alert' : 'Academic Grade Risk'}
                    </span>
                    <Badge
                      variant={risk.severity === 'critical' ? 'destructive' : 'outline'}
                      className={`text-[10px] px-2 py-0 ${
                        risk.severity === 'warning' ? 'text-secondary-accent border-secondary-accent/30 bg-secondary-accent/10' : ''
                      }`}
                    >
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
        <Card className="clay-surface md:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-center gap-2">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Lightning className="h-4 w-4 text-primary" weight="fill" />
                  Highest ROI Interventions
                </CardTitle>
                <CardDescription className="text-xs">
                  Targeted study effort in these subjects delivers the highest SGPA return.
                </CardDescription>
              </div>

              <Badge variant="outline" className="text-xs font-semibold bg-primary/10 text-primary border-primary/25 shrink-0 tabular-nums">
                {data.recommendations.length} Active
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 pt-0">
            {data.recommendations.map((rec, i) => (
              <div
                key={i}
                className="clay-well p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] px-2 py-0 capitalize">
                      {rec.type}
                    </Badge>
                    <span className="font-bold text-sm text-foreground">{rec.subjectName}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{rec.message}</p>
                </div>

                <div className="bg-primary/10 text-primary px-3 py-1.5 rounded-full flex items-center gap-1.5 whitespace-nowrap text-xs font-bold shrink-0 border border-primary/20 tabular-nums">
                  <ArrowUpRight className="h-3.5 w-3.5" weight="bold" />
                  <span>+{rec.sgpaImpact.toFixed(2)} SGPA</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Study Priority Ranker */}
        <Card className="clay-surface">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" weight="duotone" />
              Study Priority Ranker
            </CardTitle>
            <CardDescription className="text-xs">
              Personalized order of study based on credit weight and exam proximity.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-2.5 pt-0">
            {data.priorities.map(p => (
              <div key={p.subjectId} className="clay-well flex items-start gap-3 p-3 rounded-2xl text-xs">
                <div className="bg-primary/10 text-primary w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 border border-primary/20 tabular-nums">
                  #{p.rank}
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-foreground text-xs">{p.subjectName}</p>
                  <ul className="space-y-0.5">
                    {p.reasons.map((reason, i) => (
                      <li key={i} className="text-[11px] text-muted-foreground flex items-center gap-1.5 before:content-['·'] before:text-primary">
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
