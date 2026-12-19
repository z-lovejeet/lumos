import { getAuthUser } from '@/lib/supabase/server'
import { getGradeScaleAndSettings, getSemestersFull } from '@/lib/data/academic'
import { redirect } from 'next/navigation'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
  const user = await getAuthUser()

  if (!user) {
    redirect('/login')
  }

  const [allSemesters, { gradeScale }] = await Promise.all([
    getSemestersFull(user.id),
    getGradeScaleAndSettings(user.id),
  ])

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
