import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { MarksClient } from '@/components/marks/MarksClient'
import { PenTool } from 'lucide-react'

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
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <PenTool className="h-7 w-7 text-primary" />
            Continuous Assessments & Marks
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Log midterms, assignments, lab vivas, and final exam scores to monitor your term GPA live.
          </p>
        </div>
      </div>
      
      <MarksClient 
        initialSemesters={semesters}
        activeSemesterId={activeSemester?.id}
        gradeScale={gradeScaleRecord ? (gradeScaleRecord.grades as any[]) : []}
      />
    </div>
  )
}
