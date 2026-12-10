import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { SubjectCard } from '@/components/subjects/SubjectCard'
import { buttonVariants } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/EmptyState'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Plus } from '@phosphor-icons/react/ssr'

export default async function SemesterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const semester = await prisma.semester.findUnique({
    where: { id, userId: user.id },
    include: {
      subjects: true,
    }
  })

  if (!semester) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <EmptyState
          icon={BookOpen}
          title="Semester not found"
          description="This semester may have been removed or belongs to another account."
          actionLabel="Back to semesters"
          actionHref="/semesters"
        />
      </div>
    )
  }

  const activeCredits = semester.subjects.reduce((acc, sub) => acc + sub.credits, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link
            href="/semesters"
            className={buttonVariants({ variant: 'outline', size: 'icon', className: 'shrink-0 mt-0.5' })}
            aria-label="Back to semesters"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{semester.name}</h1>
            <p className="text-sm text-muted-foreground mt-0.5 font-mono tabular-nums">
              {activeCredits} credits · <span className="capitalize font-sans">{semester.status}</span>
            </p>
          </div>
        </div>
        <Link href="/subjects/new" className={buttonVariants()}>
          <Plus className="size-4" />
          Add subject
        </Link>
      </div>

      {semester.subjects.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {semester.subjects.map(subject => (
            <SubjectCard key={subject.id} subject={subject} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="No courses in this semester"
          description="Add your enrolled courses to start logging attendance, marks, and grade targets."
          actionLabel="Add first subject"
          actionHref="/subjects/new"
        />
      )}
    </div>
  )
}
