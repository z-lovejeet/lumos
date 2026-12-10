import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { MarksClient } from '@/components/marks/MarksClient'
import { PageHeader } from '@/components/layout/PageHeader'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: 'Marks & Continuous Assessments - Lumos',
  description: 'Enter continuous assessment and examination marks across semesters',
}

export default async function MarksPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch all semesters with subjects, marks, and marking schemes
  const [semesters, gradeScaleRecord] = await Promise.all([
    prisma.semester.findMany({
      where: { userId: user.id },
      include: {
        subjects: {
          include: {
            markingScheme: true,
            marks: true
          },
          orderBy: { code: 'asc' }
        }
      },
      orderBy: { number: 'asc' }
    }),
    prisma.gradeScale.findFirst({
      where: { userId: user.id, isActive: true }
    })
  ])

  const activeSemester = semesters.find(s => s.status === 'active') || semesters[0]

  return (
    <div className="flex-1 space-y-6">
      <PageHeader
        title="Continuous Assessments & Marks"
        description="Log midterms, assignments, lab vivas, and final exam scores to monitor your term GPA live."
      />

      <MarksClient
        initialSemesters={semesters}
        activeSemesterId={activeSemester?.id}
        gradeScale={gradeScaleRecord ? (gradeScaleRecord.grades as any[]) : []}
      />
    </div>
  )
}
