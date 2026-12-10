import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { AttendanceClient } from './AttendanceClient'
import { CalendarBlank } from '@phosphor-icons/react/ssr'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: 'Attendance Tracker & Safe Bunk Simulator - Lumos',
  description: 'Smart attendance manager with live safe bunk calculators, recovery streaks, and multi-term tracking',
}

export default async function AttendancePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch all semesters and subjects
  const allSemesters = await prisma.semester.findMany({
    where: { userId: user.id },
    include: {
      subjects: {
        include: {
          attendance: true
        }
      }
    },
    orderBy: { number: 'asc' }
  })

  if (allSemesters.length === 0) {
    return (
      <div className="flex-1 space-y-6">
        <PageHeader
          title="Attendance Tracker"
          description="Track daily lecture attendance, compute safe bunk margins, and simulate recovery streaks."
        />
        <Card className="clay-surface">
          <CardHeader className="text-center py-14 space-y-3">
            <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-primary">
              <CalendarBlank className="h-7 w-7" weight="duotone" />
            </div>
            <CardTitle className="text-xl font-bold">No Semesters Found</CardTitle>
            <CardDescription className="text-sm max-w-md mx-auto">
              Set up your academic semester to start tracking attendance and calculating safe bunk margins.
            </CardDescription>
            <div className="pt-2">
              <Link href="/semesters" className={buttonVariants({ size: 'default' })}>
                Set Up Semester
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
        title="Smart Attendance Manager"
        description="Track daily lecture attendance, compute safe bunk margins, and simulate recovery streaks."
      />

      <AttendanceClient allSemesters={allSemesters} />
    </div>
  )
}
