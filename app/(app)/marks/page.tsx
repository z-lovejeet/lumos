import { getAuthUser } from '@/lib/supabase/server'
import { getGradeScaleAndSettings, getSemestersWithMarks } from '@/lib/data/academic'
import { redirect } from 'next/navigation'
import { MarksClient } from '@/components/marks/MarksClient'
import { PageHeader } from '@/components/layout/PageHeader'

export const metadata = {
  title: 'Marks & Continuous Assessments - Lumos',
  description: 'Enter continuous assessment and examination marks across semesters',
}

export default async function MarksPage() {
  const user = await getAuthUser()

  if (!user) {
    redirect('/login')
  }

  const [semesters, { gradeScaleRecord }] = await Promise.all([
    getSemestersWithMarks(user.id),
    getGradeScaleAndSettings(user.id),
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
