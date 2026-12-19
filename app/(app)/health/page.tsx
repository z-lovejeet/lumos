import { getAuthUser } from '@/lib/supabase/server'
import { getGradeScaleAndSettings, getSemestersFull } from '@/lib/data/academic'
import { redirect } from 'next/navigation'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { HealthClient } from './HealthClient'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { PageHeader } from '@/components/layout/PageHeader'
import { Heartbeat } from '@phosphor-icons/react/ssr'

export const metadata = {
  title: 'Semester Health Analysis - Lumos',
  description: 'Multi-pillar diagnostic and predictive health analysis of your academic semester',
}

export default async function HealthPage() {
  const user = await getAuthUser()

  if (!user) {
    redirect('/login')
  }

  const [allSemesters, { gradeScale, userSettings }] = await Promise.all([
    getSemestersFull(user.id),
    getGradeScaleAndSettings(user.id),
  ])

  const targetSgpa = Number(userSettings.targetSGPA || userSettings.targetCGPA || 8.0)

  if (allSemesters.length === 0) {
    return (
      <div className="flex-1 space-y-6">
        <PageHeader
          title="Semester Health Analysis"
          description="Real-time multi-pillar diagnostics evaluating academic trajectory, attendance buffers, and course risks."
        />
        <Card className="clay-surface">
          <CardHeader className="text-center py-14 space-y-3">
            <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
              <Heartbeat className="h-7 w-7" weight="duotone" />
            </div>
            <CardTitle className="text-xl">No Semesters Found</CardTitle>
            <CardDescription className="max-w-md mx-auto">
              Create a semester and add your subjects to unlock complete multi-pillar diagnostic health scores, attendance buffers, and actionable recommendations.
            </CardDescription>
            <div className="pt-2">
              <Link href="/semesters" className={buttonVariants({ size: 'default' })}>
                Go to Semesters
              </Link>
            </div>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6">
      <PageHeader
        title="Semester Health Analysis"
        description="Real-time multi-pillar diagnostics evaluating academic trajectory, attendance buffers, and course risks."
      />

      <HealthClient 
        semesters={allSemesters as any} 
        gradeScale={gradeScale} 
        initialTargetSgpa={targetSgpa} 
      />
    </div>
  )
}
