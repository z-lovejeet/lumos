import { redirect } from 'next/navigation'
import { getAuthUser } from '@/lib/supabase/server'
import { getGradeScaleAndSettings } from '@/lib/data/academic'
import prisma from '@/lib/prisma'
import { SubjectClient } from '@/components/subjects/SubjectClient'
import { getGradeFromPercentage } from '@/lib/calculations/sgpa'
import { calculateSubjectPercentage, parseMarkingComponents } from '@/lib/calculations/percentage'
import { PageHeader } from '@/components/layout/PageHeader'

export const metadata = {
  title: 'Curriculum Subjects - Lumos',
  description: 'Manage enrolled courses, continuous assessments, and faculty instructors',
}

export default async function SubjectsPage() {
  const user = await getAuthUser()
  
  if (!user) {
    redirect('/login')
  }

  const [subjects, semesters, markingSchemes, { gradeScale }] = await Promise.all([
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
    getGradeScaleAndSettings(user.id),
  ])

  // Enrich subjects with calculated metrics
  const enrichedSubjects = subjects.map(sub => {
    const comps = parseMarkingComponents(sub.markingScheme?.components)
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
    <div className="flex-1 space-y-6">
      <PageHeader
        title="Curriculum Courses & Subjects"
        description="View course progress, manage continuous assessment components, and track attendance compliance."
      />

      <SubjectClient 
        initialSubjects={enrichedSubjects} 
        initialSemesters={semesters}
        markingSchemes={markingSchemes}
      />
    </div>
  )
}
