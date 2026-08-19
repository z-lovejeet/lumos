import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { AttendanceClient } from './AttendanceClient'
import { CalendarCheck, CalendarDays } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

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
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <CalendarCheck className="h-7 w-7 text-primary" />
          Attendance Tracker
        </h2>
        <Card className="border-dashed border-2 bg-muted/20 mt-4">
          <CardHeader className="text-center py-16 space-y-2">
            <CalendarDays className="h-12 w-12 text-primary mx-auto mb-2 opacity-80" />
            <CardTitle className="text-2xl font-bold">No Semesters Found</CardTitle>
            <CardDescription className="text-sm max-w-md mx-auto">
              Set up your academic semester to start tracking attendance and calculating safe bunk margins.
            </CardDescription>
            <div className="pt-4">
              <Link href="/semesters">
                <Button size="lg" className="font-semibold shadow-md">
                  Set Up Semester
                </Button>
              </Link>
            </div>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <CalendarCheck className="h-7 w-7 text-primary" />
            Smart Attendance Manager
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Track daily lecture attendance, compute safe bunk margins, and simulate recovery streaks.
          </p>
        </div>
      </div>

      <AttendanceClient allSemesters={allSemesters as any} />
    </div>
  )
}
