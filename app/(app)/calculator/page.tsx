import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import prisma from '@/lib/prisma';
import defaultGradeScale from '@/data/default-grade-scale.json';
import { CalculatorClient } from './CalculatorClient';
import { Calculator } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'SGPA / CGPA Calculator - Lumos',
  description: 'Interactive GPA / CGPA calculation engine with real-time grade curving and Supabase sync',
};

export default async function CalculatorPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/login');
  }

  const [semesters, gradeScaleRecord, dbUser] = await Promise.all([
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
    }),
    prisma.user.findUnique({
      where: { id: user.id },
      select: { settings: true }
    })
  ]);

  const rawGradeScale = (gradeScaleRecord && gradeScaleRecord.grades) 
    ? (gradeScaleRecord.grades as any[]) 
    : defaultGradeScale;

  const userSettings = (dbUser?.settings as any) || {};
  const baselineSettings = {
    savedCGPA: userSettings.savedCGPA !== undefined && userSettings.savedCGPA !== null ? Number(userSettings.savedCGPA) : null,
    savedSGPA: userSettings.savedSGPA !== undefined && userSettings.savedSGPA !== null ? Number(userSettings.savedSGPA) : null,
    baselineCGPA: userSettings.baselineCGPA ? Number(userSettings.baselineCGPA) : null,
    baselineCredits: userSettings.baselineCredits ? Number(userSettings.baselineCredits) : null,
    targetSGPA: userSettings.targetSGPA ? Number(userSettings.targetSGPA) : 8.0,
    targetCGPA: userSettings.targetCGPA ? Number(userSettings.targetCGPA) : 8.5
  };

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Calculator className="h-7 w-7 text-primary" />
            GPA & CGPA Calculator Engine
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Automated mark-based calculations, instant grading curve nudges, and multi-semester CGPA forecasting.
          </p>
        </div>
      </div>

      <CalculatorClient 
        semesters={semesters} 
        gradeScale={rawGradeScale as any} 
        baselineSettings={baselineSettings}
      />
    </div>
  );
}
