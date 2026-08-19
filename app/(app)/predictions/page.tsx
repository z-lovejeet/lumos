import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import defaultGradeScale from '@/data/default-grade-scale.json'
import { PredictionsClient } from './PredictionsClient'
import { GradeRange, calculateSGPA } from '@/lib/calculations/sgpa'
import { calculateCGPA, SemesterForCGPA, BaselineMetrics } from '@/lib/calculations/cgpa'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import { Sparkles, CalendarDays } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: 'Holistic Grade Predictions & SGPA Analytics - Lumos',
  description: 'Multi-factor academic prediction engine analyzing assessment marks, attendance modifiers, and strategic grade opportunities',
}

export default async function PredictionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch all user semesters, active grade scale, and user baseline in parallel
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
          <Sparkles className="h-7 w-7 text-primary" />
          Grade Predictions & Strategic Analytics
        </h2>
        <Card className="border-dashed border-2 bg-muted/20 mt-4">
          <CardHeader className="text-center py-16 space-y-2">
            <CalendarDays className="h-12 w-12 text-primary mx-auto mb-2 opacity-80" />
            <CardTitle className="text-2xl font-bold">No Semesters Found</CardTitle>
            <CardDescription className="text-sm max-w-md mx-auto">
              Set up your academic semester and log your assessments to unlock multi-factor grade forecasting and confidence metrics.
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

  // Calculate current cumulative CGPA
  const cgpaSemesters: SemesterForCGPA[] = []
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
    cgpaSemesters.push({ sgpa, totalCredits: semCredits })
  })

  const currentCgpa = calculateCGPA(cgpaSemesters, baseline)

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Sparkles className="h-7 w-7 text-primary" />
            Holistic Grade Predictions
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Multi-factor predictive modeling analyzing assessment weights, attendance safety margins, and strategic grade opportunities.
          </p>
        </div>
      </div>

      <PredictionsClient 
        allSemesters={allSemesters as any} 
        gradeScale={gradeScale}
        currentCgpa={currentCgpa}
        baselineSettings={baselineSettings}
      />
    </div>
  )
}
