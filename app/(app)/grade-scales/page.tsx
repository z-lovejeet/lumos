import { getGradeScales } from './actions'
import { GradeScaleClient } from '@/components/grade-scales/GradeScaleClient'
import { PageHeader } from '@/components/layout/PageHeader'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Grade Scales - Lumos',
  description: 'Manage your grade scales (e.g. 10-Point CGPA, 4.0 GPA)',
}

export default async function GradeScalesPage() {
  let scales: Awaited<ReturnType<typeof getGradeScales>>['scales']
  try {
    ({ scales } = await getGradeScales())
  } catch {
    redirect('/login')
  }

  return (
    <div className="flex-1 space-y-6">
      <PageHeader
        title="Grade Scales"
        description="Manage how percentage scores convert into letter grades and GPA points."
      />
      <GradeScaleClient initialScales={scales} />
    </div>
  )
}
