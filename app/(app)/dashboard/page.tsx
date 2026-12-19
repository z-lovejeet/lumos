import { getAuthUser } from '@/lib/supabase/server'
import { getGradeScaleAndSettings, getSemestersFull } from '@/lib/data/academic'
import { redirect } from 'next/navigation'
import { CalendarBlank, SquaresFour } from '@phosphor-icons/react/ssr'
import { DashboardClient } from '@/components/dashboard/DashboardClient'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/shared/EmptyState'

export const metadata = {
  title: 'Academic Dashboard - Lumos',
  description: 'Your real-time academic command center and performance overview',
}

export default async function DashboardPage() {
  const user = await getAuthUser()

  if (!user) {
    redirect('/login')
  }

  const [allSemesters, { gradeScale, baselineSettings }] = await Promise.all([
    getSemestersFull(user.id),
    getGradeScaleAndSettings(user.id),
  ])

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
