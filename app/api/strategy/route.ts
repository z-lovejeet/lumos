import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getGradeScaleAndSettings, getSemestersFull } from '@/lib/data/academic';
import { generateStrategy, StrategyEngineData } from '@/lib/strategy/strategy-engine';
import { detectRisks, RiskDetectorData } from '@/lib/alerts/risk-detector';
import { calculateStudyPriorities, StudyPriorityData } from '@/lib/strategy/study-priority';
import { calculateAttendancePercent } from '@/lib/calculations/attendance';
import { parseMarkingComponents } from '@/lib/calculations/percentage';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [allSemesters, { gradeScale }] = await Promise.all([
      getSemestersFull(user.id),
      getGradeScaleAndSettings(user.id),
    ]);

    const activeSemester =
      allSemesters.find((s) => s.status === 'active') || allSemesters[allSemesters.length - 1];

    if (!activeSemester) {
      return NextResponse.json({
        recommendations: [],
        risks: [],
        priorities: [],
      });
    }

    const subjectsData = activeSemester.subjects.map((s) => {
      const components = s.markingScheme
        ? parseMarkingComponents(s.markingScheme.components)
        : [{ name: 'Final', maxMarks: 100, weight: 100, isOptional: false }];

      const totalClasses = s.attendance.length;
      const attendedClasses = s.attendance.filter((a) => a.attended).length;
      const attendancePercent = calculateAttendancePercent(attendedClasses, totalClasses);

      return {
        id: s.id,
        name: s.name,
        credits: s.credits,
        marks: s.marks,
        components,
        attendancePercent,
        upcomingExamsCount: 0,
      };
    });

    const strategyData: StrategyEngineData = { subjects: subjectsData, gradeScale };
    const recommendations = generateStrategy(strategyData);

    const prioritiesData: StudyPriorityData = { subjects: subjectsData, gradeScale };
    const priorities = calculateStudyPriorities(prioritiesData);

    const riskData: RiskDetectorData = {
      subjects: subjectsData,
      gradeScale,
      sgpaTrend: [],
    };
    const risks = detectRisks(riskData);

    return NextResponse.json({
      recommendations,
      priorities,
      risks,
    });
  } catch (error) {
    console.error('Error fetching strategy:', error);
    return NextResponse.json({ error: 'Failed to generate strategy' }, { status: 500 });
  }
}
