import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { MarkingSchemeClient } from '@/components/marking-schemes/MarkingSchemeClient'
import { PageHeader } from '@/components/layout/PageHeader'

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
    <div className="flex-1 space-y-6">
      <PageHeader
        title="Grading & Marking Schemes"
        description="Configure how continuous assessment weights (quizzes, midterms, lab vivas, finals) contribute to course grades."
      />

      <MarkingSchemeClient initialSchemes={schemes} />
    </div>
  )
}
