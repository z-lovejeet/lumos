import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { SubjectClient } from '@/components/subjects/SubjectClient'
import { GradeRange, getGradeFromPercentage } from '@/lib/calculations/sgpa'
import { calculateSubjectPercentage, CalculationComponent } from '@/lib/calculations/percentage'
import defaultGradeScale from '@/data/default-grade-scale.json'
import { BookOpen } from 'lucide-react'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: 'Curriculum Subjects - Lumos',
  description: 'Manage enrolled courses, continuous assessments, and faculty instructors',
}

export default async function SubjectsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  // Fetch subjects, semesters, marking schemes, and active grade scale
  const [subjects, semesters, markingSchemes, gradeScaleRecord] = await Promise.all([
    prisma.subject.findMany({
      where: { userId: user.id },
      include: {
        semester: {
          select: { name: true, number: true, status: true }
        },
        markingScheme: true,
        marks: true,
        attendance: true
      },
      orderBy: { code: 'asc' }
    }),
    prisma.semester.findMany({
      where: { userId: user.id },
      orderBy: { number: 'asc' }
    }),
    prisma.markingScheme.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.gradeScale.findFirst({
      where: { userId: user.id, isActive: true }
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

  // Enrich subjects with calculated metrics
  const enrichedSubjects = subjects.map(sub => {
    const comps = (sub.markingScheme?.components || []) as CalculationComponent[]
    const evaluatedPercentage = calculateSubjectPercentage(sub.marks || [], comps)
    const predictedGrade = getGradeFromPercentage(evaluatedPercentage, gradeScale)

    let conducted = sub.totalClassesConducted || 0
    let attended = sub.totalClassesAttended || 0
    if (sub.attendance && sub.attendance.length > 0) {
      conducted += sub.attendance.length
      attended += sub.attendance.filter((a: any) => a.attended).length
    }

    const attendancePercentage = conducted > 0 ? (attended / conducted) * 100 : 100

    return {
      ...sub,
      evaluatedPercentage,
      predictedGrade,
      attendancePercentage,
      classesAttended: attended,
      classesConducted: conducted
    }
  })

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <BookOpen className="h-7 w-7 text-primary" />
            Curriculum Courses & Subjects
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            View course progress, manage continuous assessment components, and track attendance compliance.
          </p>
        </div>
      </div>

      <SubjectClient 
        initialSubjects={enrichedSubjects} 
        initialSemesters={semesters}
        markingSchemes={markingSchemes}
      />
    </div>
  )
}
