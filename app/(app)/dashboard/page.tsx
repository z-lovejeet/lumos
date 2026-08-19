import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { CalendarDays, LayoutDashboard } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DashboardClient } from '@/components/dashboard/DashboardClient'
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

  // Fetch all semesters, active grade scale, and user settings in parallel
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
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <LayoutDashboard className="h-8 w-8 text-primary" />
            Dashboard
          </h2>
        </div>
        <Card className="border-dashed border-2 bg-muted/20 mt-4">
          <CardHeader className="text-center py-16 space-y-2">
            <CalendarDays className="h-12 w-12 text-primary mx-auto mb-2 opacity-80" />
            <CardTitle className="text-2xl font-bold">Welcome to Lumos!</CardTitle>
            <CardDescription className="text-sm max-w-md mx-auto">
              Set up your first academic term and courses to unlock real-time CGPA progression, attendance safety buffers, and predictive grade analytics.
            </CardDescription>
            <div className="pt-4">
              <Link href="/semesters">
                <Button size="lg" className="font-semibold shadow-md">
                  <CalendarDays className="mr-2 h-4 w-4" />
                  Set Up First Semester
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
            <LayoutDashboard className="h-7 w-7 text-primary" />
            Academic Command Center
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Real-time CGPA tracking, active term grade tuning, and academic intelligence.
          </p>
        </div>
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
