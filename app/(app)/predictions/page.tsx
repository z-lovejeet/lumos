import { redirect } from 'next/navigation'
import { getAuthUser } from '@/lib/supabase/server'
import { getGradeScaleAndSettings, getSemestersFull } from '@/lib/data/academic'
import { PredictionsClient } from './PredictionsClient'
import { calculateSGPA } from '@/lib/calculations/sgpa'
import { calculateCGPA, SemesterForCGPA } from '@/lib/calculations/cgpa'
import { calculateSubjectPercentage, parseMarkingComponents } from '@/lib/calculations/percentage'
import { CalendarBlank } from '@phosphor-icons/react/ssr'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export const metadata = {
  title: 'Holistic Grade Predictions & SGPA Analytics - Lumos',
  description: 'Multi-factor academic prediction engine analyzing assessment marks, attendance modifiers, and strategic grade opportunities',
}

export default async function PredictionsPage() {
  const user = await getAuthUser()

  if (!user) {
    redirect('/login')
  }

  const [allSemesters, { gradeScale, baselineSettings, baseline }] = await Promise.all([
    getSemestersFull(user.id),
    getGradeScaleAndSettings(user.id),
  ])

  if (allSemesters.length === 0) {
    return (
      <div className="flex-1 space-y-6">
        <PageHeader
          title="Holistic Grade Predictions"
          description="Multi-factor predictive modeling analyzing assessment weights, attendance safety margins, and strategic grade opportunities."
        />
        <Card className="clay-surface">
          <CardHeader className="text-center py-14 space-y-3">
            <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-primary">
              <CalendarBlank className="h-7 w-7" weight="duotone" />
            </div>
            <CardTitle className="text-xl font-bold">No Semesters Found</CardTitle>
            <CardDescription className="text-sm max-w-md mx-auto">
              Set up your academic semester and log your assessments to unlock multi-factor grade forecasting and confidence metrics.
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
        const comps = parseMarkingComponents(sub.markingScheme?.components)
        const currentPct = calculateSubjectPercentage(sub.marks || [], comps)
        semSubs.push({ credits: sub.credits, percentage: currentPct })
      }
    })

    const sgpa = calculateSGPA(semSubs, gradeScale)
    cgpaSemesters.push({ sgpa, totalCredits: semCredits })
  })

  const currentCgpa = calculateCGPA(cgpaSemesters, baseline)

  return (
    <div className="flex-1 space-y-6">
      <PageHeader
        title="Holistic Grade Predictions"
        description="Multi-factor predictive modeling analyzing assessment weights, attendance safety margins, and strategic grade opportunities."
      />

      <PredictionsClient 
        allSemesters={allSemesters as any} 
        gradeScale={gradeScale}
        currentCgpa={currentCgpa}
        baselineSettings={baselineSettings}
      />
    </div>
  )
}
