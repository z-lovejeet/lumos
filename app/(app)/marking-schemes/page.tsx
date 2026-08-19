import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { MarkingSchemeClient } from '@/components/marking-schemes/MarkingSchemeClient'
import { ListChecks } from 'lucide-react'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: 'Marking Schemes - Lumos',
  description: 'Manage continuous assessment weightings and examination grading structures',
}

export default async function MarkingSchemesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  // Fetch schemes with connected subjects count
  const schemes = await prisma.markingScheme.findMany({
    where: { userId: user.id },
    include: {
      _count: {
        select: { subjects: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <ListChecks className="h-7 w-7 text-primary" />
            Grading & Marking Schemes
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Configure how continuous assessment weights (quizzes, midterms, lab vivas, finals) contribute to course grades.
          </p>
        </div>
      </div>

      <MarkingSchemeClient initialSchemes={schemes} />
    </div>
  )
}
