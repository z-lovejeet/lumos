import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { SubjectForm } from '@/components/subjects/SubjectForm'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { ArrowLeft, CalendarBlank } from '@phosphor-icons/react/ssr'

export default async function NewSubjectPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [semesters, markingSchemes] = await Promise.all([
    prisma.semester.findMany({
      where: { userId: user.id },
      orderBy: { number: 'desc' }
    }),
    prisma.markingScheme.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    })
  ])

  if (semesters.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <Card className="clay-surface p-10 text-center space-y-4">
          <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-primary">
            <CalendarBlank className="h-7 w-7" weight="duotone" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-foreground">No Semesters Found</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              You need to create a semester before you can add a subject.
            </p>
          </div>
          <div>
            <Link href="/semesters" className={buttonVariants({ size: 'default' })}>
              Go to Semesters
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <Link
          href="/subjects"
          className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'gap-2 -ml-2 text-muted-foreground')}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Subjects
        </Link>
      </div>

      <Card className="clay-surface">
        <CardHeader>
          <CardTitle className="text-xl">Add New Subject</CardTitle>
          <CardDescription>
            Create a new subject and assign it to a semester.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SubjectForm semesters={semesters} markingSchemes={markingSchemes} />
        </CardContent>
      </Card>
    </div>
  )
}
