import { redirect } from 'next/navigation'
import { getAuthUser } from '@/lib/supabase/server'
import { getGradeScaleAndSettings, getSemestersWithMarks } from '@/lib/data/academic'
import { SemesterClient } from '@/components/semesters/SemesterClient'
import { calculateSGPA } from '@/lib/calculations/sgpa'
import { calculateCGPA, SemesterForCGPA } from '@/lib/calculations/cgpa'
import { calculateSubjectPercentage, parseMarkingComponents } from '@/lib/calculations/percentage'
import { Books } from '@phosphor-icons/react/ssr'
import { PageHeader } from '@/components/layout/PageHeader'

export const metadata = {
  title: 'Academic Semesters - Lumos',
  description: 'Manage curriculum semesters, enrolled credit loads, and term timelines',
}

export default async function SemestersPage() {
  const user = await getAuthUser()

  if (!user) {
    redirect('/login')
  }

  const [allSemesters, { gradeScale, baseline }] = await Promise.all([
    getSemestersWithMarks(user.id),
    getGradeScaleAndSettings(user.id),
  ])

  // Calculate SGPA for each semester
  const cgpaSemesters: SemesterForCGPA[] = []

  const enrichedSemesters = allSemesters.map(sem => {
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

    return {
      id: sem.id,
      number: sem.number,
      name: sem.name,
      status: sem.status,
      startDate: sem.startDate,
      endDate: sem.endDate,
      totalCredits: semCredits,
      subjects: sem.subjects,
      sgpa
    }
  })

  const totalDegreeCredits = enrichedSemesters.reduce((sum, sem) => sum + sem.totalCredits, 0)

  const cumulativeCgpa = calculateCGPA(cgpaSemesters, baseline)

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <span className="clay-well hidden sm:flex size-11 items-center justify-center rounded-2xl text-primary shrink-0 mt-0.5">
          <Books weight="duotone" className="size-6" />
        </span>
        <PageHeader
          title="Curriculum semesters"
          description="Manage your academic timeline, active term designation, and enrolled course workloads."
        />
      </div>

      <SemesterClient 
        initialSemesters={enrichedSemesters} 
        cumulativeCgpa={cumulativeCgpa}
        totalDegreeCredits={totalDegreeCredits}
      />
    </div>
  )
}
