import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { TargetGradeClient } from '@/components/target-grade/TargetGradeClient'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import defaultGradeScale from '@/data/default-grade-scale.json'
import { GradeRange, calculateSGPA } from '@/lib/calculations/sgpa'
import { calculateCGPA, SemesterForCGPA, BaselineMetrics } from '@/lib/calculations/cgpa'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import { Target, CalendarDays } from 'lucide-react'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: 'Target Grade Calculator & SGPA Planner - Lumos',
  description: 'Simulate required assessment marks, optimize semester SGPA, and forecast degree CGPA run-rates',
}

export default async function TargetGradePage() {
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
            markingScheme: true,
            attendance: true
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

  if (allSemesters.length === 0) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Target className="h-7 w-7 text-primary" />
          Target Grade Calculator & Strategy Planner
        </h2>
        <Card className="border-dashed border-2 bg-muted/20 mt-4">
          <CardHeader className="text-center py-16 space-y-2">
            <CalendarDays className="h-12 w-12 text-primary mx-auto mb-2 opacity-80" />
            <CardTitle className="text-2xl font-bold">No Semesters Found</CardTitle>
            <CardDescription className="text-sm max-w-md mx-auto">
              Set up your academic semester and courses to unlock real-time assessment goal simulation and degree forecasting.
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

  // Parse and normalize grade scale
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
    targetSGPA: userSettings.targetSGPA ? Number(userSettings.targetSGPA) : 8.5,
    targetCGPA: userSettings.targetCGPA ? Number(userSettings.targetCGPA) : 8.5
  }

  const baseline: BaselineMetrics | null = (baselineSettings.baselineCredits && baselineSettings.baselineCGPA)
    ? { cgpa: baselineSettings.baselineCGPA, credits: baselineSettings.baselineCredits }
    : null

  // Calculate degree CGPA and total credits
  const cgpaSemesters: SemesterForCGPA[] = []
  let totalCreditsAccumulated = baseline?.credits || 0

  allSemesters.forEach(sem => {
    let semCredits = 0
    const semSubs: any[] = []

    sem.subjects.forEach(sub => {
      semCredits += sub.credits
      if (sub.savedGrade) {
        const scaleItem = gradeScale.find(g => g.grade === sub.savedGrade)
        if (scaleItem) {
          semSubs.push({ credits: sub.credits, gpaValue: scaleItem.gpaValue })
        } else {
          semSubs.push({ credits: sub.credits, percentage: 0 })
        }
      } else {
        const comps = (sub.markingScheme?.components || []) as CalculationComponent[]
        const currentPct = calculateSubjectPercentage(sub.marks || [], comps)
        semSubs.push({ credits: sub.credits, percentage: currentPct })
      }
    })

    const sgpa = calculateSGPA(semSubs, gradeScale)
    totalCreditsAccumulated += semCredits
    cgpaSemesters.push({ sgpa, totalCredits: semCredits })
  })

  const currentCgpa = calculateCGPA(cgpaSemesters, baseline)

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Target className="h-7 w-7 text-primary" />
            Target Grade Calculator & Strategy Planner
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Simulate exam scores, optimize course-by-course effort allocation, and chart your degree graduation roadmap.
          </p>
        </div>
      </div>

      <TargetGradeClient
        semesters={allSemesters as any}
        gradeScale={gradeScale}
        currentCgpa={currentCgpa}
        totalCreditsCompleted={totalCreditsAccumulated}
        baselineSettings={baselineSettings}
      />
    </div>
  )
}
