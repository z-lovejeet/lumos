import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import defaultGradeScale from '@/data/default-grade-scale.json'
import { GradeRange } from '@/lib/calculations/sgpa'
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
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const [allSemesters, gradeScaleRecord, dbUser] = await Promise.all([
    prisma.semester.findMany({
      where: { userId: user.id },
      include: {
        subjects: {
          include: {
            marks: true,
            attendance: true,
            markingScheme: true
          }
        }
      },
      orderBy: { number: 'asc' }
    }),
    prisma.gradeScale.findFirst({
      where: { userId: user.id, isActive: true }
    }),
    prisma.user.findUnique({
      where: { id: user.id },
      select: { settings: true }
    })
  ])

  const rawGradeScale = (gradeScaleRecord && gradeScaleRecord.grades) 
    ? (gradeScaleRecord.grades as any[]) 
    : defaultGradeScale

  const gradeScale: GradeRange[] = rawGradeScale.map((g) => ({
    grade: g.grade,
    minPercentage: g.minPercent,
    maxPercentage: 100,
    gpaValue: g.point
  }))
  gradeScale.sort((a, b) => b.minPercentage - a.minPercentage)
  for (let i = 1; i < gradeScale.length; i++) {
    gradeScale[i].maxPercentage = gradeScale[i - 1].minPercentage - 0.01
  }
  if (gradeScale.length > 0) {
    gradeScale[0].maxPercentage = 100
  }

  const userSettings = (dbUser?.settings as any) || {}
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
