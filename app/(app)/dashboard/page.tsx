import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { CalendarBlank, SquaresFour } from '@phosphor-icons/react/ssr'
import { DashboardClient } from '@/components/dashboard/DashboardClient'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/shared/EmptyState'
import defaultGradeScale from '@/data/default-grade-scale.json'
import { GradeRange } from '@/lib/calculations/sgpa'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: 'Academic Dashboard - Lumos',
  description: 'Your real-time academic command center and performance overview',
}

export default async function DashboardPage() {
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
  const baselineSettings = {
    savedCGPA: userSettings.savedCGPA !== undefined && userSettings.savedCGPA !== null ? Number(userSettings.savedCGPA) : null,
    savedSGPA: userSettings.savedSGPA !== undefined && userSettings.savedSGPA !== null ? Number(userSettings.savedSGPA) : null,
    baselineCGPA: userSettings.baselineCGPA ? Number(userSettings.baselineCGPA) : null,
    baselineCredits: userSettings.baselineCredits ? Number(userSettings.baselineCredits) : null,
    targetSGPA: userSettings.targetSGPA ? Number(userSettings.targetSGPA) : 8.0,
    targetCGPA: userSettings.targetCGPA ? Number(userSettings.targetCGPA) : 8.5
  }

  const activeSemester = allSemesters.find(s => s.status === 'active') || allSemesters[allSemesters.length - 1]

  if (!activeSemester || allSemesters.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Dashboard"
          description="Your academic command center for term performance, attendance, and strategy."
        />
        <EmptyState
          icon={CalendarBlank}
          title="Welcome to Lumos"
          description="Set up your first academic term and courses to unlock live CGPA tracking, attendance buffers, and grade forecasts."
          actionLabel="Set up first semester"
          actionHref="/semesters"
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <span className="clay-well hidden sm:flex size-11 items-center justify-center rounded-2xl text-primary shrink-0 mt-0.5">
          <SquaresFour weight="duotone" className="size-6" />
        </span>
        <PageHeader
          title="Academic command center"
          description="Real-time CGPA progression, active term grade tuning, and semester diagnostics."
        />
      </div>

      <DashboardClient
        allSemesters={allSemesters as any}
        activeSemester={activeSemester as any}
        gradeScale={gradeScale}
        baselineSettings={baselineSettings}
      />
    </div>
  )
}
