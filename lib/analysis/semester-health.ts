import { SubjectForSGPA, calculateSGPA, GradeRange, getGradeFromPercentage } from '../calculations/sgpa';
import { CalculationComponent, CalculationMark, calculateSubjectPercentage } from '../calculations/percentage';
import { predictGrade } from '../predictions/grade-predictor';
import { predictAttendanceBuffer } from '../calculations/attendance';

export type HealthStatus = 'Excellent' | 'Good' | 'Warning' | 'Critical';

export interface SubjectHealthDetail {
  id: string;
  name: string;
  code: string;
  credits: number;
  status: HealthStatus;
  currentPercentage: number;
  predictedPercentage: number;
  predictedGrade: string;
  savedGrade?: string | null;
  evaluatedWeight: number;
  totalWeight: number;
  attendancePercent: number;
  attended: number;
  conducted: number;
  attendanceBuffer: {
    canMiss: number;
    needToAttend: number;
    status: 'safe' | 'danger' | 'critical';
  };
  risks: string[];
}

export interface PillarScores {
  academicScore: number;     // 0 - 100 (45% weight)
  attendanceScore: number;   // 0 - 100 (35% weight)
  assessmentRiskScore: number; // 0 - 100 (20% weight)
}

export interface ActionRecommendation {
  id: string;
  priority: 'high' | 'medium' | 'low';
  category: 'attendance' | 'academic' | 'strategy';
  title: string;
  description: string;
  subjectName?: string;
}

export interface HealthAnalysis {
  status: HealthStatus;
  score: number; // 0 to 100 overall health score
  pillarScores: PillarScores;
  predictedSgpa: number;
  targetSgpa: number;
  overallAttendance: number;
  totalCredits: number;
  totalSubjects: number;
  subjectsInDanger: number;
  subjectsBelow75: number;
  insights: string[];
  recommendations: string[];
  actionRecommendations: ActionRecommendation[];
  riskFactors: string[];
  subjectDetails: SubjectHealthDetail[];
}

export interface SubjectInputData {
  id: string;
  name: string;
  code?: string;
  credits: number;
  savedGrade?: string | null;
  marks: CalculationMark[];
  components: CalculationComponent[];
  attendance: { attended: number; total: number };
}

export interface SemesterData {
  subjects: SubjectInputData[];
  gradeScale: GradeRange[];
  targetSgpa?: number;
}

export function analyzeSemesterHealth(data: SemesterData): HealthAnalysis {
  const targetSgpa = data.targetSgpa || 8.0;
  const gradeScale = data.gradeScale || [];

  if (!data.subjects || data.subjects.length === 0) {
    return {
      status: 'Excellent',
      score: 100,
      pillarScores: { academicScore: 100, attendanceScore: 100, assessmentRiskScore: 100 },
      predictedSgpa: 0,
      targetSgpa,
      overallAttendance: 100,
      totalCredits: 0,
      totalSubjects: 0,
      subjectsInDanger: 0,
      subjectsBelow75: 0,
      insights: ['No active subjects to analyze in this semester.'],
      recommendations: ['Add subjects to generate a real-time health analysis.'],
      actionRecommendations: [],
      riskFactors: [],
      subjectDetails: []
    };
  }

  const insights: string[] = [];
  const riskFactors: string[] = [];
  const actionRecommendations: ActionRecommendation[] = [];

  let totalCredits = 0;
  let totalAttended = 0;
  let totalClasses = 0;
  let subjectsBelow75 = 0;
  let subjectsBetween75And80 = 0;
  let failingSubjects = 0;
  let highRiskSubjects = 0;

  const semSgpaSubs: SubjectForSGPA[] = [];
  const subjectDetails: SubjectHealthDetail[] = [];

  data.subjects.forEach((sub, index) => {
    totalCredits += sub.credits;
    const subCode = sub.code || sub.name;

    // 1. Attendance processing
    const attended = sub.attendance?.attended || 0;
    const conducted = sub.attendance?.total || 0;
    totalAttended += attended;
    totalClasses += conducted;

    const subAttendancePct = conducted > 0 ? (attended / conducted) * 100 : 100;
    const buffer = predictAttendanceBuffer(attended, conducted, Math.max(conducted, 40), 75);

    const subRisks: string[] = [];

    if (conducted > 0) {
      if (subAttendancePct < 75) {
        subjectsBelow75++;
        const msg = `Attendance in ${sub.name} is below 75% (${subAttendancePct.toFixed(1)}%).`;
        riskFactors.push(msg);
        subRisks.push(`Low attendance: ${subAttendancePct.toFixed(1)}% (Need ${buffer.needToAttend} consecutive classes).`);
        actionRecommendations.push({
          id: `rec-att-${sub.id || index}`,
          priority: 'high',
          category: 'attendance',
          title: `Attend Next ${buffer.needToAttend || 1} Classes for ${sub.name}`,
          description: `Attendance is currently ${subAttendancePct.toFixed(1)}%. Attending upcoming sessions will pull you above the 75% threshold.`,
          subjectName: sub.name
        });
      } else if (subAttendancePct < 80) {
        subjectsBetween75And80++;
        subRisks.push(`Attendance buffer tight (${subAttendancePct.toFixed(1)}%).`);
        actionRecommendations.push({
          id: `rec-att-warn-${sub.id || index}`,
          priority: 'medium',
          category: 'attendance',
          title: `Maintain Attendance in ${sub.name}`,
          description: `You are near the margin at ${subAttendancePct.toFixed(1)}%. You can only afford to miss ${buffer.canMiss} more classes.`,
          subjectName: sub.name
        });
      }
    }

    // 2. Academic & Prediction Processing
    const marks = sub.marks || [];
    const components = sub.components || [];

    let currentPct = 0;
    let predictedPct = 0;
    let predictedGrade = 'N/A';
    let evaluatedWeight = 0;
    let totalWeight = 0;

    components.forEach(c => {
      totalWeight += c.weight;
      const m = marks.find(mk => mk.componentName === c.name);
      if (m && m.obtainedMarks !== null && m.obtainedMarks !== undefined) {
        evaluatedWeight += c.weight;
      }
    });

    if (sub.savedGrade) {
      predictedGrade = sub.savedGrade;
      const scaleItem = gradeScale.find(g => g.grade === sub.savedGrade);
      if (scaleItem) {
        predictedPct = scaleItem.minPercentage;
        currentPct = scaleItem.minPercentage;
        semSgpaSubs.push({ credits: sub.credits, gpaValue: scaleItem.gpaValue });
      } else {
        semSgpaSubs.push({ credits: sub.credits, percentage: 0 });
      }
    } else {
      const hasAnyMarks = marks.some(m => m.obtainedMarks !== null && m.obtainedMarks !== undefined);
      const prediction = predictGrade(marks, components, gradeScale);
      currentPct = calculateSubjectPercentage(marks, components);
      predictedPct = hasAnyMarks ? prediction.predictedPercentage : (currentPct > 0 ? currentPct : 80);
      predictedGrade = prediction.predictedGrade || getGradeFromPercentage(predictedPct, gradeScale);

      semSgpaSubs.push({ credits: sub.credits, percentage: predictedPct });

      if (prediction.predictedGrade === 'F' || (prediction.worstPossibleGrade === 'F' && predictedPct < 45)) {
        failingSubjects++;
        const msg = `High risk of failing ${sub.name} (Predicted: ${predictedGrade}).`;
        riskFactors.push(msg);
        subRisks.push(`At risk of failing based on current marks.`);
        actionRecommendations.push({
          id: `rec-acad-fail-${sub.id || index}`,
          priority: 'high',
          category: 'academic',
          title: `Focus Revision on ${sub.name}`,
          description: `Current performance projects a ${predictedGrade} grade. Review upcoming weighting and aim for at least 65%+ on remaining assessments.`,
          subjectName: sub.name
        });
      } else if (prediction.bestPossiblePercentage < 60) {
        highRiskSubjects++;
        subRisks.push(`Maximum possible score is capped at ${prediction.bestPossiblePercentage.toFixed(0)}%.`);
        actionRecommendations.push({
          id: `rec-acad-cap-${sub.id || index}`,
          priority: 'medium',
          category: 'strategy',
          title: `Minimize Losses in ${sub.name}`,
          description: `Maximum achievable score is capped at ${prediction.bestPossiblePercentage.toFixed(0)}%. Focus on securing all internal marks.`,
          subjectName: sub.name
        });
      }
    }

    // Determine subject health status
    let subStatus: HealthStatus = 'Excellent';
    if (subRisks.length >= 2 || predictedGrade === 'F' || subAttendancePct < 65) {
      subStatus = 'Critical';
    } else if (subRisks.length > 0 || subAttendancePct < 75 || predictedPct < 55) {
      subStatus = 'Warning';
    } else if (predictedPct < 75 || subAttendancePct < 85) {
      subStatus = 'Good';
    }

    subjectDetails.push({
      id: sub.id,
      name: sub.name,
      code: subCode,
      credits: sub.credits,
      status: subStatus,
      currentPercentage: currentPct,
      predictedPercentage: predictedPct,
      predictedGrade,
      savedGrade: sub.savedGrade,
      evaluatedWeight,
      totalWeight: totalWeight || 100,
      attendancePercent: subAttendancePct,
      attended,
      conducted,
      attendanceBuffer: buffer,
      risks: subRisks
    });
  });

  const overallAttendance = totalClasses > 0 ? (totalAttended / totalClasses) * 100 : 100;
  const predictedSgpa = calculateSGPA(semSgpaSubs, gradeScale);

  // -------------------------------------------------------------
  // PILLAR 1: Academic Standing Score (0 - 100, 45% Weight)
  // -------------------------------------------------------------
  let academicScore = 100;
  const maxGpa = gradeScale[0]?.gpaValue || 10.0;
  const gpaRatio = Math.min(1.0, predictedSgpa / (targetSgpa || maxGpa));
  academicScore = gpaRatio * 100;

  // Deduction for failing subjects proportional to credit weight
  if (failingSubjects > 0 && totalCredits > 0) {
    const failedCredits = subjectDetails.filter(s => s.status === 'Critical' && s.predictedGrade === 'F').reduce((sum, s) => sum + s.credits, 0);
    const failPenalty = (failedCredits / totalCredits) * 50;
    academicScore = Math.max(0, academicScore - failPenalty);
  }
  academicScore = Math.max(0, Math.min(100, Math.round(academicScore)));

  // -------------------------------------------------------------
  // PILLAR 2: Attendance Safety Score (0 - 100, 35% Weight)
  // -------------------------------------------------------------
  let attendanceScore = 100;
  if (overallAttendance >= 85) {
    attendanceScore = 90 + ((overallAttendance - 85) / 15) * 10;
  } else if (overallAttendance >= 75) {
    attendanceScore = 70 + ((overallAttendance - 75) / 10) * 20;
  } else {
    attendanceScore = Math.max(0, (overallAttendance / 75) * 65);
  }

  // Deduct for subjects with individual attendance deficit
  const attendanceDeficitPenalty = (subjectsBelow75 * 12) + (subjectsBetween75And80 * 4);
  attendanceScore = Math.max(0, Math.min(100, Math.round(attendanceScore - attendanceDeficitPenalty)));

  // -------------------------------------------------------------
  // PILLAR 3: Assessment & Workload Risk Score (0 - 100, 20% Weight)
  // -------------------------------------------------------------
  let assessmentRiskScore = 100;
  if (highRiskSubjects > 0) {
    assessmentRiskScore -= (highRiskSubjects * 15);
  }
  if (failingSubjects > 0) {
    assessmentRiskScore -= (failingSubjects * 20);
  }
  assessmentRiskScore = Math.max(20, Math.min(100, Math.round(assessmentRiskScore)));

  // -------------------------------------------------------------
  // Overall Health Score Computation
  // -------------------------------------------------------------
  const finalScore = Math.max(0, Math.min(100, Math.round(
    (academicScore * 0.45) + (attendanceScore * 0.35) + (assessmentRiskScore * 0.20)
  )));

  // Status Classification
  let status: HealthStatus = 'Excellent';
  if (finalScore < 50 || failingSubjects > 0 || subjectsBelow75 >= 2 || overallAttendance < 70) {
    status = 'Critical';
  } else if (finalScore < 75 || subjectsBelow75 > 0 || (targetSgpa && predictedSgpa < targetSgpa - 1.0)) {
    status = 'Warning';
  } else if (finalScore < 90) {
    status = 'Good';
  }

  // Insights construction
  if (overallAttendance >= 85) {
    insights.push(`Strong overall attendance record (${overallAttendance.toFixed(1)}%).`);
  } else if (overallAttendance >= 75) {
    insights.push(`Attendance meets minimum requirement at ${overallAttendance.toFixed(1)}%, but remains near the warning threshold.`);
  } else {
    insights.push(`Overall attendance (${overallAttendance.toFixed(1)}%) is below the statutory 75% cutoff.`);
  }

  if (predictedSgpa >= targetSgpa) {
    insights.push(`Predicted SGPA (${predictedSgpa.toFixed(2)}) is on track to meet or exceed your target of ${targetSgpa.toFixed(2)}.`);
  } else {
    insights.push(`Predicted SGPA (${predictedSgpa.toFixed(2)}) is currently below your target of ${targetSgpa.toFixed(2)}.`);
  }

  if (actionRecommendations.length === 0) {
    actionRecommendations.push({
      id: 'rec-stellar',
      priority: 'low',
      category: 'strategy',
      title: 'Maintain Stellar Pace',
      description: 'All courses and attendance indicators are in great standing. Keep up your current routine!'
    });
  }

  const recommendationsStringList = actionRecommendations.map(r => r.title + ': ' + r.description);

  return {
    status,
    score: finalScore,
    pillarScores: {
      academicScore,
      attendanceScore,
      assessmentRiskScore
    },
    predictedSgpa,
    targetSgpa,
    overallAttendance: Math.round(overallAttendance * 10) / 10,
    totalCredits,
    totalSubjects: data.subjects.length,
    subjectsInDanger: subjectsBelow75 + failingSubjects,
    subjectsBelow75,
    insights,
    recommendations: recommendationsStringList,
    actionRecommendations,
    riskFactors,
    subjectDetails
  };
}
