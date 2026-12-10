import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import defaultGradeScale from '@/data/default-grade-scale.json'
import { GradeRange } from '@/lib/calculations/sgpa'
import { CompareClient } from './CompareClient'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { PageHeader } from '@/components/layout/PageHeader'
import { Scales } from '@phosphor-icons/react/ssr'

export const metadata = {
  title: 'Compare Semesters - Lumos',
  description: 'Side-by-side semester comparison and performance analysis',
}

export default async function ComparePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const [allSemesters, gradeScaleRecord] = await Promise.all([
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
    })
  ])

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

  if (allSemesters.length < 2) {
    return (
      <div className="flex-1 space-y-6">
        <PageHeader
          title="Semester Comparison"
          description="Compare your academic performance, SGPA progress, and credit workload across semesters."
        />
        <Card className="clay-surface">
          <CardHeader className="text-center py-14 space-y-3">
            <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
              <Scales className="h-7 w-7" weight="duotone" />
            </div>
            <CardTitle className="text-xl">At least 2 semesters required</CardTitle>
            <CardDescription className="max-w-md mx-auto">
              You need at least two semesters in Lumos to generate a side-by-side comparative analysis of your SGPA, workload, and course performance.
            </CardDescription>
            <div className="pt-2">
              <Link href="/semesters" className={buttonVariants({ size: 'default' })}>
                Go to Semesters
              </Link>
            </div>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6">
      <PageHeader
        title="Semester Comparison"
        description="Compare your academic performance, SGPA progress, and credit workload across semesters."
      />

      <CompareClient semesters={allSemesters as any} gradeScale={gradeScale} />
    </div>
  )
}
