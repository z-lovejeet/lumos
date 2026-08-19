import { GradeRange, getGradeFromPercentage } from '../calculations/sgpa'
import { CalculationComponent } from '../calculations/percentage'
import { BaselineMetrics } from '../calculations/cgpa'

export interface SubjectInputForPrediction {
  id: string
  name: string
  code: string
  credits: number
  category?: string
  difficulty?: string // 'easy' | 'medium' | 'hard'
  savedGrade?: string | null
  markingScheme?: {
    name?: string
    components: CalculationComponent[]
  } | null
  marks: {
    componentName: string
    maxMarks: number
    obtainedMarks?: number | null
  }[]
  attendance?: {
    attended: number
    total: number
  } | null
}

export interface BoundaryJump {
  targetGrade: string
  targetGpa: number
  targetPercentage: number
  distancePercentage: number
  rawMarksNeededInRemaining: number
  isAchievable: boolean
  isClose: boolean // within 5%
}

export interface SubjectHolisticPrediction {
  id: string
  name: string
  code: string
  credits: number
  category: string
  difficulty: string
  savedGrade?: string | null

  // Weight & Marks
  totalWeight: number
  evaluatedWeight: number
  remainingWeight: number
  achievedWeight: number
  currentEvaluatedPercentage: number

  // Core Predictions
  expectedPercentage: number
  expectedGrade: string
  expectedGpa: number

  // Scenarios
  bestPossiblePercentage: number
  bestPossibleGrade: string
  worstPossiblePercentage: number
  worstPossibleGrade: string

  // Confidence & Range
  confidenceScore: number // 0 - 100
  confidenceRating: 'high' | 'moderate' | 'preliminary'
  realisticLowPercentage: number
  realisticHighPercentage: number

  // Boundaries & Leverage
  nextGradeOpportunity: BoundaryJump | null
  lowerGradeRisk: {
    gradeBelow: string
    dropPercentage: number
    isAtRisk: boolean // within 3% of dropping
  } | null
  leverageScore: number // credit * potential SGPA impact

  // Component Breakdowns
  evaluatedComponents: {
    name: string
    maxMarks: number
    obtainedMarks: number
    weight: number
    percentage: number
  }[]
  remainingComponents: {
    name: string
    maxMarks: number
    weight: number
    projectedMarks: number
  }[]
}

export interface StrategicRecommendation {
  type: 'opportunity' | 'risk' | 'attendance' | 'priority'
  priority: 'high' | 'medium' | 'low'
  subjectCode: string
  subjectName: string
  title: string
  description: string
  metricBadge: string
  actionableTip: string
}

export interface SemesterHolisticAnalysis {
  semesterId: string
  semesterName: string
  totalCredits: number
  evaluatedCurriculumPercentage: number
  overallConfidence: number

  // SGPA Forecasting
  expectedSgpa: number
  bestPossibleSgpa: number
  worstPossibleSgpa: number
  realisticSgpaRange: {
    low: number
    high: number
  }

  // Grade Distribution Forecast
  gradeDistribution: {
    grade: string
    count: number
    gpaValue: number
  }[]

  // Subjects
  subjectPredictions: SubjectHolisticPrediction[]

  // Strategic Insights
  recommendations: StrategicRecommendation[]
}

const EPSILON = 0.0001

/**
 * Analyzes a single course using continuous assessment marks, attendance modifiers, and difficulty drag.
 */
export function analyzeSubjectPrediction(
  subject: SubjectInputForPrediction,
  gradeScale: GradeRange[]
): SubjectHolisticPrediction {
  const components = (subject.markingScheme?.components || []) as CalculationComponent[]
  const marks = subject.marks || []
  const category = subject.category || 'core'
  const difficulty = subject.difficulty || 'medium'

  // Sorted scale from highest to lowest percentage
  const sortedScale = [...gradeScale].sort((a, b) => b.minPercentage - a.minPercentage)

  let achievedWeight = 0
  let evaluatedWeight = 0
  let totalWeight = 0

  const evaluatedComponents: SubjectHolisticPrediction['evaluatedComponents'] = []
  const remainingComponentsList: { name: string; maxMarks: number; weight: number }[] = []

  components.forEach(comp => {
    totalWeight += comp.weight
    const mark = marks.find(m => m.componentName === comp.name)

    if (mark && mark.obtainedMarks !== null && mark.obtainedMarks !== undefined && !isNaN(mark.obtainedMarks)) {
      const clamped = Math.max(0, Math.min(mark.obtainedMarks, mark.maxMarks))
      const compAchieved = (clamped / comp.maxMarks) * comp.weight
      achievedWeight += compAchieved
      evaluatedWeight += comp.weight
      evaluatedComponents.push({
        name: comp.name,
        maxMarks: comp.maxMarks,
        obtainedMarks: clamped,
        weight: comp.weight,
        percentage: (clamped / comp.maxMarks) * 100
      })
    } else {
      remainingComponentsList.push({
        name: comp.name,
        maxMarks: comp.maxMarks,
        weight: comp.weight
      })
    }
  })

  // Fallback if no marking scheme
  if (totalWeight === 0) {
    totalWeight = 100
    let totalObt = 0
    let totalMax = 0
    marks.forEach(m => {
      if (m.obtainedMarks !== null && m.obtainedMarks !== undefined && !isNaN(m.obtainedMarks)) {
        totalObt += m.obtainedMarks
        totalMax += m.maxMarks
      }
    })
    const rawPct = totalMax > 0 ? (totalObt / totalMax) * 100 : 75
    const fallbackGrade = getGradeFromPercentage(rawPct, gradeScale)
    const scaleItem = gradeScale.find(g => g.grade === fallbackGrade)

    return {
      id: subject.id,
      name: subject.name,
      code: subject.code,
      credits: subject.credits,
      category,
      difficulty,
      savedGrade: subject.savedGrade,
      totalWeight: 100,
      evaluatedWeight: totalMax > 0 ? 50 : 0,
      remainingWeight: totalMax > 0 ? 50 : 100,
      achievedWeight: (rawPct / 100) * 50,
      currentEvaluatedPercentage: rawPct,
      expectedPercentage: rawPct,
      expectedGrade: fallbackGrade,
      expectedGpa: scaleItem?.gpaValue || 8,
      bestPossiblePercentage: Math.min(100, rawPct + 25),
      bestPossibleGrade: getGradeFromPercentage(Math.min(100, rawPct + 25), gradeScale),
      worstPossiblePercentage: Math.max(0, rawPct - 25),
      worstPossibleGrade: getGradeFromPercentage(Math.max(0, rawPct - 25), gradeScale),
      confidenceScore: 50,
      confidenceRating: 'preliminary',
      realisticLowPercentage: Math.max(0, rawPct - 5),
      realisticHighPercentage: Math.min(100, rawPct + 5),
      nextGradeOpportunity: null,
      lowerGradeRisk: null,
      leverageScore: subject.credits * 0.5,
      evaluatedComponents: [],
      remainingComponents: []
    }
  }

  const remainingWeight = Math.max(0, totalWeight - evaluatedWeight)
  const currentEvaluatedPercentage = evaluatedWeight > 0 
    ? (achievedWeight / evaluatedWeight) * 100 
    : 80 // optimistic default if un-evaluated

  // Attendance modifier
  let attendanceMultiplier = 1.0
  if (subject.attendance && subject.attendance.total > 0) {
    const attPct = (subject.attendance.attended / subject.attendance.total) * 100
    if (attPct < 75) {
      attendanceMultiplier = 0.92 // 8% drag for low attendance risk
    } else if (attPct >= 90) {
      attendanceMultiplier = 1.02 // slight boost
    }
  }

  // Difficulty adjustment
  let difficultyModifier = 0
  if (difficulty === 'hard') difficultyModifier = -1.5
  if (difficulty === 'easy') difficultyModifier = +1.5

  // Expected percentage calculation
  let expectedRemainingPct = currentEvaluatedPercentage * attendanceMultiplier + difficultyModifier
  expectedRemainingPct = Math.max(0, Math.min(100, expectedRemainingPct))

  const projectedRemainingWeight = (expectedRemainingPct / 100) * remainingWeight
  const rawExpectedTotal = achievedWeight + projectedRemainingWeight
  const expectedPercentage = Math.round(Math.min(100, Math.max(0, (rawExpectedTotal / totalWeight) * 100)) * 100) / 100

  // Absolute Best & Worst Possible
  const bestPossiblePercentage = Math.round(Math.min(100, ((achievedWeight + remainingWeight) / totalWeight) * 100) * 100) / 100
  const worstPossiblePercentage = Math.round(Math.max(0, (achievedWeight / totalWeight) * 100) * 100) / 100

  // If user saved a manual grade, respect it as the expected baseline
  const expectedGrade = subject.savedGrade || getGradeFromPercentage(expectedPercentage, gradeScale)
  const expectedScaleItem = gradeScale.find(g => g.grade === expectedGrade)
  const expectedGpa = expectedScaleItem?.gpaValue || 8

  const bestPossibleGrade = getGradeFromPercentage(bestPossiblePercentage, gradeScale)
  const worstPossibleGrade = getGradeFromPercentage(worstPossiblePercentage, gradeScale)

  // Confidence Calculation based on evaluated weight, consistency, and component count
  const weightFraction = evaluatedWeight / totalWeight
  let baseConfidence = weightFraction * 75 // up to 75 pts from syllabus progress

  // Consistency bonus/penalty
  if (evaluatedComponents.length > 1) {
    const pcts = evaluatedComponents.map(c => c.percentage)
    const avg = pcts.reduce((sum, p) => sum + p, 0) / pcts.length
    const variance = pcts.reduce((sum, p) => sum + Math.pow(p - avg, 2), 0) / pcts.length
    const stdDev = Math.sqrt(variance)
    if (stdDev < 8) baseConfidence += 15 // high consistency
    else if (stdDev < 15) baseConfidence += 10
    else baseConfidence += 5
  } else if (evaluatedComponents.length === 1) {
    baseConfidence += 8
  }

  // Attendance confidence factor
  if (subject.attendance && subject.attendance.total >= 10) {
    baseConfidence += 10
  } else {
    baseConfidence += 5
  }

  const confidenceScore = Math.min(98, Math.max(20, Math.round(baseConfidence)))
  const confidenceRating: 'high' | 'moderate' | 'preliminary' = 
    confidenceScore >= 75 ? 'high' : confidenceScore >= 50 ? 'moderate' : 'preliminary'

  // Realistic bounds (standard error estimate based on confidence)
  const errorMargin = (100 - confidenceScore) * 0.15
  const realisticLowPercentage = Math.max(worstPossiblePercentage, Math.round((expectedPercentage - errorMargin) * 10) / 10)
  const realisticHighPercentage = Math.min(bestPossiblePercentage, Math.round((expectedPercentage + errorMargin) * 10) / 10)

  // Remaining component projected breakdown
  const remainingComponents = remainingComponentsList.map(rc => ({
    name: rc.name,
    maxMarks: rc.maxMarks,
    weight: rc.weight,
    projectedMarks: Math.round(((expectedRemainingPct / 100) * rc.maxMarks) * 10) / 10
  }))

  // Boundary Proximity & High-Leverage Jump Analysis
  let nextGradeOpportunity: BoundaryJump | null = null
  let lowerGradeRisk: SubjectHolisticPrediction['lowerGradeRisk'] = null

  // Find next higher grade in scale
  const currentGradeIndex = sortedScale.findIndex(g => g.grade === expectedGrade)
  if (currentGradeIndex > 0) {
    const higherGrade = sortedScale[currentGradeIndex - 1]
    const distancePercentage = Math.max(0, Math.round((higherGrade.minPercentage - expectedPercentage) * 10) / 10)
    const weightGap = (higherGrade.minPercentage / 100 * totalWeight) - achievedWeight
    const rawMarksNeeded = remainingWeight > 0 ? (weightGap / remainingWeight) * 100 : 100

    nextGradeOpportunity = {
      targetGrade: higherGrade.grade,
      targetGpa: higherGrade.gpaValue,
      targetPercentage: higherGrade.minPercentage,
      distancePercentage,
      rawMarksNeededInRemaining: Math.round(rawMarksNeeded * 10) / 10,
      isAchievable: higherGrade.minPercentage <= bestPossiblePercentage + EPSILON,
      isClose: distancePercentage <= 5.0 && higherGrade.minPercentage <= bestPossiblePercentage + EPSILON
    }
  }

  // Find lower grade boundary
  if (currentGradeIndex >= 0 && currentGradeIndex < sortedScale.length - 1) {
    const currentGradeObj = sortedScale[currentGradeIndex]
    const lowerGradeObj = sortedScale[currentGradeIndex + 1]
    const dropPercentage = Math.max(0, Math.round((expectedPercentage - currentGradeObj.minPercentage) * 10) / 10)

    lowerGradeRisk = {
      gradeBelow: lowerGradeObj.grade,
      dropPercentage,
      isAtRisk: dropPercentage <= 3.0 && remainingWeight > 0
    }
  }

  const leverageScore = Math.round((subject.credits * (nextGradeOpportunity?.isClose ? 1.5 : 1.0)) * 10) / 10

  return {
    id: subject.id,
    name: subject.name,
    code: subject.code,
    credits: subject.credits,
    category,
    difficulty,
    savedGrade: subject.savedGrade,
    totalWeight,
    evaluatedWeight,
    remainingWeight,
    achievedWeight,
    currentEvaluatedPercentage,
    expectedPercentage,
    expectedGrade,
    expectedGpa,
    bestPossiblePercentage,
    bestPossibleGrade,
    worstPossiblePercentage,
    worstPossibleGrade,
    confidenceScore,
    confidenceRating,
    realisticLowPercentage,
    realisticHighPercentage,
    nextGradeOpportunity,
    lowerGradeRisk,
    leverageScore,
    evaluatedComponents,
    remainingComponents
  }
}

/**
 * Aggregates all subjects in a semester to forecast SGPA, credit-weighted distribution, and strategic recommendations.
 */
export function analyzeSemesterHolisticPrediction(
  semesterId: string,
  semesterName: string,
  subjects: SubjectInputForPrediction[],
  gradeScale: GradeRange[]
): SemesterHolisticAnalysis {
  const subjectPredictions = subjects.map(s => analyzeSubjectPrediction(s, gradeScale))

  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0)
  if (totalCredits === 0) {
    return {
      semesterId,
      semesterName,
      totalCredits: 0,
      evaluatedCurriculumPercentage: 0,
      overallConfidence: 0,
      expectedSgpa: 0,
      bestPossibleSgpa: 0,
      worstPossibleSgpa: 0,
      realisticSgpaRange: { low: 0, high: 0 },
      gradeDistribution: [],
      subjectPredictions: [],
      recommendations: []
    }
  }

  let totalEvaluatedWeightAccum = 0
  let totalWeightAccum = 0
  let totalConfidenceWeighted = 0

  let expectedPoints = 0
  let bestPoints = 0
  let worstPoints = 0
  let realisticLowPoints = 0
  let realisticHighPoints = 0

  const gradeDistMap: Record<string, { count: number; gpaValue: number }> = {}

  subjectPredictions.forEach(pred => {
    totalEvaluatedWeightAccum += pred.evaluatedWeight * pred.credits
    totalWeightAccum += pred.totalWeight * pred.credits
    totalConfidenceWeighted += pred.confidenceScore * pred.credits

    // Points
    expectedPoints += pred.expectedGpa * pred.credits

    const bestScale = gradeScale.find(g => g.grade === pred.bestPossibleGrade)
    bestPoints += (bestScale?.gpaValue || pred.expectedGpa) * pred.credits

    const worstScale = gradeScale.find(g => g.grade === pred.worstPossibleGrade)
    worstPoints += (worstScale?.gpaValue || Math.max(0, pred.expectedGpa - 3)) * pred.credits

    const lowScaleGrade = getGradeFromPercentage(pred.realisticLowPercentage, gradeScale)
    const lowGpa = gradeScale.find(g => g.grade === lowScaleGrade)?.gpaValue || pred.expectedGpa
    realisticLowPoints += lowGpa * pred.credits

    const highScaleGrade = getGradeFromPercentage(pred.realisticHighPercentage, gradeScale)
    const highGpa = gradeScale.find(g => g.grade === highScaleGrade)?.gpaValue || pred.expectedGpa
    realisticHighPoints += highGpa * pred.credits

    // Grade dist
    if (!gradeDistMap[pred.expectedGrade]) {
      gradeDistMap[pred.expectedGrade] = { count: 0, gpaValue: pred.expectedGpa }
    }
    gradeDistMap[pred.expectedGrade].count += 1
  })

  const evaluatedCurriculumPercentage = totalWeightAccum > 0 
    ? Math.round((totalEvaluatedWeightAccum / totalWeightAccum) * 100) 
    : 0

  const overallConfidence = Math.round(totalConfidenceWeighted / totalCredits)
  const expectedSgpa = Math.round((expectedPoints / totalCredits) * 100) / 100
  const bestPossibleSgpa = Math.round((bestPoints / totalCredits) * 100) / 100
  const worstPossibleSgpa = Math.round((worstPoints / totalCredits) * 100) / 100
  const realisticLowSgpa = Math.round((realisticLowPoints / totalCredits) * 100) / 100
  const realisticHighSgpa = Math.round((realisticHighPoints / totalCredits) * 100) / 100

  const gradeDistribution = Object.entries(gradeDistMap).map(([grade, data]) => ({
    grade,
    count: data.count,
    gpaValue: data.gpaValue
  })).sort((a, b) => b.gpaValue - a.gpaValue)

  // Generate Strategic Action Recommendations
  const recommendations: StrategicRecommendation[] = []

  // 1. High-leverage boundary opportunities
  const closeOpportunities = subjectPredictions
    .filter(p => p.nextGradeOpportunity && p.nextGradeOpportunity.isClose)
    .sort((a, b) => (b.credits * (6 - (b.nextGradeOpportunity?.distancePercentage || 0))) - (a.credits * (6 - (a.nextGradeOpportunity?.distancePercentage || 0))))

  closeOpportunities.forEach(opp => {
    const jump = opp.nextGradeOpportunity!
    const sgpaLift = Number(((jump.targetGpa - opp.expectedGpa) * opp.credits / totalCredits).toFixed(2))

    recommendations.push({
      type: 'opportunity',
      priority: 'high',
      subjectCode: opp.code,
      subjectName: opp.name,
      title: `Upgrade Opportunity: Grade ${jump.targetGrade} in ${opp.code}`,
      description: `You are only ${jump.distancePercentage}% away from Grade ${jump.targetGrade}. Scoring ${jump.rawMarksNeededInRemaining}% in remaining exams lifts your term SGPA by +${sgpaLift}.`,
      metricBadge: `+${sgpaLift} SGPA Lift`,
      actionableTip: `Focus your study schedule on upcoming assessments in ${opp.name} for the highest GPA payoff.`
    })
  })

  // 2. Boundary slippage risks
  const atRiskSubjects = subjectPredictions
    .filter(p => p.lowerGradeRisk && p.lowerGradeRisk.isAtRisk)
    .sort((a, b) => b.credits - a.credits)

  atRiskSubjects.forEach(risk => {
    const riskData = risk.lowerGradeRisk!
    const sgpaDrop = Number(((risk.expectedGpa - (risk.expectedGpa - 1)) * risk.credits / totalCredits).toFixed(2))

    recommendations.push({
      type: 'risk',
      priority: 'high',
      subjectCode: risk.code,
      subjectName: risk.name,
      title: `Boundary Alert: ${risk.code} is near Grade ${riskData.gradeBelow}`,
      description: `You are only ${riskData.dropPercentage}% above the cutoff for Grade ${risk.expectedGrade}. A small slip on the final exam will lower your grade and cost -${sgpaDrop} SGPA.`,
      metricBadge: `-${sgpaDrop} SGPA Risk`,
      actionableTip: `Secure your continuous assessment submissions and review core topics to protect your grade.`
    })
  })

  // 3. Attendance Warnings
  subjects.forEach(s => {
    if (s.attendance && s.attendance.total >= 5) {
      const attPct = Math.round((s.attendance.attended / s.attendance.total) * 100)
      if (attPct < 75) {
        recommendations.push({
          type: 'attendance',
          priority: 'high',
          subjectCode: s.code,
          subjectName: s.name,
          title: `Attendance Warning: ${s.code} at ${attPct}%`,
          description: `Your attendance is below the mandatory 75% threshold, putting you at risk of debarment or internal mark penalties.`,
          metricBadge: `${attPct}% Attendance`,
          actionableTip: `Attend the next upcoming classes without missing any sessions to restore compliance.`
        })
      }
    }
  })

  return {
    semesterId,
    semesterName,
    totalCredits,
    evaluatedCurriculumPercentage,
    overallConfidence,
    expectedSgpa,
    bestPossibleSgpa,
    worstPossibleSgpa,
    realisticSgpaRange: {
      low: realisticLowSgpa,
      high: realisticHighSgpa
    },
    gradeDistribution,
    subjectPredictions,
    recommendations
  }
}
