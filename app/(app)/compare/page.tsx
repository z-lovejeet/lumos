import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import defaultGradeScale from '@/data/default-grade-scale.json'
import { GradeRange } from '@/lib/calculations/sgpa'
import { CompareClient } from './CompareClient'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Scale } from 'lucide-react'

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
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Scale className="h-8 w-8 text-primary" />
            Semester Comparison
          </h2>
        </div>
        <Card className="border-dashed border-2 bg-muted/20 mt-4">
          <CardHeader className="text-center py-12">
            <Scale className="h-12 w-12 text-muted-foreground mx-auto mb-2 opacity-60" />
            <CardTitle className="text-xl">At least 2 semesters required</CardTitle>
            <CardDescription className="max-w-md mx-auto mt-2">
              You need at least two semesters in Lumos to generate a side-by-side comparative analysis of your SGPA, workload, and course performance.
            </CardDescription>
            <div className="pt-4">
              <Link href="/semesters">
                <Button>Go to Semesters</Button>
              </Link>
            </div>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Scale className="h-8 w-8 text-primary" />
            Semester Comparison
          </h2>
          <p className="text-muted-foreground mt-1">
            Compare your academic performance, SGPA progress, and credit workload across semesters.
          </p>
        </div>
      </div>

      <CompareClient semesters={allSemesters as any} gradeScale={gradeScale} />
    </div>
  )
}
