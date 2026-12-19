import { redirect } from 'next/navigation';
import { getAuthUser } from '@/lib/supabase/server';
import { getGradeScaleAndSettings, getSemestersWithMarks } from '@/lib/data/academic';
import { CalculatorClient } from './CalculatorClient';
import { PageHeader } from '@/components/layout/PageHeader';

export const metadata = {
  title: 'SGPA / CGPA Calculator - Lumos',
  description: 'Interactive GPA / CGPA calculation engine with real-time grade curving and Supabase sync',
};

export default async function CalculatorPage() {
  const user = await getAuthUser();

  if (!user) {
    redirect('/login');
  }

  const [semesters, { rawGradeScale, baselineSettings }] = await Promise.all([
    getSemestersWithMarks(user.id),
    getGradeScaleAndSettings(user.id),
  ]);

  return (
    <div className="flex-1 space-y-6">
      <PageHeader
        title="GPA & CGPA Calculator Engine"
        description="Automated mark-based calculations, instant grading curve nudges, and multi-semester CGPA forecasting."
      />

      <CalculatorClient
        semesters={semesters}
        gradeScale={rawGradeScale as any}
        baselineSettings={baselineSettings}
      />
    </div>
  );
}
