import { getAuthUser } from '@/lib/supabase/server'
import { getGradeScaleAndSettings, getSemestersWithMarks } from '@/lib/data/academic'
import { redirect } from 'next/navigation'
import { TargetGradeClient } from '@/components/target-grade/TargetGradeClient'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { calculateSGPA } from '@/lib/calculations/sgpa'
import { calculateCGPA, SemesterForCGPA } from '@/lib/calculations/cgpa'
import { calculateSubjectPercentage, parseMarkingComponents } from '@/lib/calculations/percentage'
import { CalendarBlank } from '@phosphor-icons/react/ssr'

export const metadata = {
  title: 'Target Grade Calculator & SGPA Planner - Lumos',
  description: 'Simulate required assessment marks, optimize semester SGPA, and forecast degree CGPA run-rates',
}

export default async function TargetGradePage() {
  const user = await getAuthUser()

  if (!user) {
    redirect('/login')
  }

  const [allSemesters, { gradeScale, baselineSettings, baseline }] = await Promise.all([
    getSemestersWithMarks(user.id),
    getGradeScaleAndSettings(user.id),
  ])

  if (allSemesters.length === 0) {
    return (
      <div className="flex-1 space-y-6">
        <PageHeader
          title="Target Grade Calculator & Strategy Planner"
          description="Simulate exam scores, optimize course-by-course effort allocation, and chart your degree graduation roadmap."
        />
        <Card className="clay-surface">
          <CardHeader className="text-center py-14 space-y-3">
            <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-primary">
              <CalendarBlank className="h-7 w-7" weight="duotone" />
            </div>
            <CardTitle className="text-xl font-bold">No Semesters Found</CardTitle>
            <CardDescription className="text-sm max-w-md mx-auto">
              Set up your academic semester and courses to unlock real-time assessment goal simulation and degree forecasting.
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
        const comps = parseMarkingComponents(sub.markingScheme?.components)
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
    <div className="flex-1 space-y-6">
      <PageHeader
        title="Target Grade Calculator & Strategy Planner"
        description="Simulate exam scores, optimize course-by-course effort allocation, and chart your degree graduation roadmap."
      />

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
