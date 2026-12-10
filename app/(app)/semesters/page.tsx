import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { SemesterClient } from '@/components/semesters/SemesterClient'
import { GradeRange, calculateSGPA } from '@/lib/calculations/sgpa'
import { calculateCGPA, SemesterForCGPA, BaselineMetrics } from '@/lib/calculations/cgpa'
import { calculateSubjectPercentage, parseMarkingComponents } from '@/lib/calculations/percentage'
import defaultGradeScale from '@/data/default-grade-scale.json'
import { Books } from '@phosphor-icons/react/ssr'
import { PageHeader } from '@/components/layout/PageHeader'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: 'Academic Semesters - Lumos',
  description: 'Manage curriculum semesters, enrolled credit loads, and term timelines',
}

export default async function SemestersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  // Fetch semesters with subjects and marks
  const [allSemesters, gradeScaleRecord, dbUser] = await Promise.all([
    prisma.semester.findMany({
      where: { userId: user.id },
      include: {
        subjects: {
          include: {
            marks: true,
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

  // Parse grade scale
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
  const baseline: BaselineMetrics | null = (userSettings?.baselineCredits && userSettings?.baselineCGPA)
    ? { cgpa: Number(userSettings.baselineCGPA), credits: Number(userSettings.baselineCredits) }
    : null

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
