import { GradeRange } from '../calculations/sgpa'
import { CalculationComponent } from '../calculations/percentage'

export interface AssessmentMarkInput {
  componentName: string
  maxMarks: number
  weight: number
  obtainedMarks?: number | null
  simulatedMarks?: number | null
}

export interface TargetLadderStep {
  grade: string
  gpaValue: number
  minPercentage: number
  status: 'secured' | 'easy' | 'moderate' | 'challenging' | 'impossible'
  neededWeight: number
  remainingWeight: number
  achievedWeight: number
  requiredRemainingPercentage: number
  distribution: Record<string, number>
}

export interface CourseTargetAnalysis {
  achievedWeight: number
  evaluatedWeight: number
  remainingWeight: number
  currentPercentageOnEvaluated: number
  ladder: TargetLadderStep[]
}

const EPSILON = 0.0001

/**
 * Calculates a comprehensive target grade ladder for a subject across all grades in the grade scale.
 */
export function calculateCourseTargetLadder(
  components: CalculationComponent[],
  marks: { componentName: string; maxMarks: number; obtainedMarks?: number | null }[],
  simulatedMarks: Record<string, number | null | undefined>,
  gradeScale: GradeRange[]
): CourseTargetAnalysis {
  let achievedWeight = 0
  let evaluatedWeight = 0
  let remainingWeight = 0

  const unknownComponents: CalculationComponent[] = []

  components.forEach(comp => {
    if (comp.maxMarks <= 0 || comp.weight <= 0) return

    // Check simulated mark first, then actual logged mark
    const simVal = simulatedMarks[comp.name]
    const actualMark = marks.find(m => m.componentName === comp.name)?.obtainedMarks

    let effectiveMark: number | null = null
    if (simVal !== undefined && simVal !== null && !isNaN(simVal)) {
      effectiveMark = Math.max(0, Math.min(simVal, comp.maxMarks))
    } else if (actualMark !== undefined && actualMark !== null && !isNaN(actualMark)) {
      effectiveMark = Math.max(0, Math.min(actualMark, comp.maxMarks))
    }

    if (effectiveMark !== null) {
      const compWeightAchieved = (effectiveMark / comp.maxMarks) * comp.weight
      achievedWeight += compWeightAchieved
      evaluatedWeight += comp.weight
    } else {
      unknownComponents.push(comp)
      remainingWeight += comp.weight
    }
  })

  const currentPercentageOnEvaluated = evaluatedWeight > 0 
    ? (achievedWeight / evaluatedWeight) * 100 
    : 0

  // Sort grade scale from highest to lowest
  const sortedScale = [...gradeScale].sort((a, b) => b.minPercentage - a.minPercentage)

  const ladder: TargetLadderStep[] = sortedScale.map(g => {
    const targetPercent = g.minPercentage
    const neededWeight = targetPercent - achievedWeight
    const distribution: Record<string, number> = {}

    // 1. Target already secured
    if (neededWeight <= EPSILON) {
      unknownComponents.forEach(c => {
        distribution[c.name] = 0
      })
      return {
        grade: g.grade,
        gpaValue: g.gpaValue,
        minPercentage: g.minPercentage,
        status: 'secured',
        neededWeight: 0,
        remainingWeight,
        achievedWeight,
        requiredRemainingPercentage: 0,
        distribution
      }
    }

    // 2. Target mathematically impossible
    if (remainingWeight <= 0 || neededWeight > remainingWeight + EPSILON) {
      unknownComponents.forEach(c => {
        distribution[c.name] = c.maxMarks
      })
      return {
        grade: g.grade,
        gpaValue: g.gpaValue,
        minPercentage: g.minPercentage,
        status: 'impossible',
        neededWeight,
        remainingWeight,
        achievedWeight,
        requiredRemainingPercentage: remainingWeight > 0 ? (neededWeight / remainingWeight) * 100 : 100,
        distribution
      }
    }

    // 3. Target is feasible: calculate required percentage on remaining weight
    const requiredRemainingPercentage = (neededWeight / remainingWeight) * 100
    const ratio = Math.min(1, Math.max(0, neededWeight / remainingWeight))

    unknownComponents.forEach(c => {
      distribution[c.name] = Math.min(c.maxMarks, Number((c.maxMarks * ratio).toFixed(1)))
    })

    let status: 'easy' | 'moderate' | 'challenging' = 'moderate'
    if (requiredRemainingPercentage <= 60) {
      status = 'easy'
    } else if (requiredRemainingPercentage <= 85) {
      status = 'moderate'
    } else {
      status = 'challenging'
    }

    return {
      grade: g.grade,
      gpaValue: g.gpaValue,
      minPercentage: g.minPercentage,
      status,
      neededWeight,
      remainingWeight,
      achievedWeight,
      requiredRemainingPercentage,
      distribution
    }
  })

  return {
    achievedWeight,
    evaluatedWeight,
    remainingWeight,
    currentPercentageOnEvaluated,
    ladder
  }
}

export interface SemesterSubjectForPlanner {
  id: string
  name: string
  code: string
  credits: number
  category?: string
  currentPercentage: number
  predictedGrade: string
  predictedGpa: number
  markingSchemeAvailable: boolean
}

export interface SemesterSgpaPlan {
  targetSgpa: number
  totalCredits: number
  projectedSgpa: number
  gap: number
  feasible: boolean
  subjectPlans: {
    id: string
    name: string
    code: string
    credits: number
    currentGrade: string
    currentGpa: number
    recommendedGrade: string
    recommendedGpa: number
    pointsDelta: number
    creditWeightFraction: number
  }[]
}

/**
 * Computes optimal credit-weighted grade recommendations across all enrolled courses to achieve a target SGPA.
 */
export function calculateSemesterSgpaTarget(
  subjects: SemesterSubjectForPlanner[],
  targetSgpa: number,
  gradeScale: GradeRange[]
): SemesterSgpaPlan {
  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0)
  if (totalCredits === 0) {
    return {
      targetSgpa,
      totalCredits: 0,
      projectedSgpa: 0,
      gap: 0,
      feasible: true,
      subjectPlans: []
    }
  }

  // Sorted grade scale highest to lowest points
  const sortedScale = [...gradeScale].sort((a, b) => b.gpaValue - a.gpaValue)
  const maxPossiblePoints = sortedScale[0]?.gpaValue || 10
  const minPossiblePoints = sortedScale[sortedScale.length - 1]?.gpaValue || 0

  const totalPointsNeeded = targetSgpa * totalCredits

  // Current projected points
  let currentTotalPoints = 0
  subjects.forEach(s => {
    currentTotalPoints += s.predictedGpa * s.credits
  })

  const currentSgpa = currentTotalPoints / totalCredits
  const gap = Number((targetSgpa - currentSgpa).toFixed(2))

  if (targetSgpa > maxPossiblePoints) {
    return {
      targetSgpa,
      totalCredits,
      projectedSgpa: currentSgpa,
      gap,
      feasible: false,
      subjectPlans: subjects.map(s => ({
        id: s.id,
        name: s.name,
        code: s.code,
        credits: s.credits,
        currentGrade: s.predictedGrade,
        currentGpa: s.predictedGpa,
        recommendedGrade: sortedScale[0]?.grade || 'A+',
        recommendedGpa: maxPossiblePoints,
        pointsDelta: maxPossiblePoints - s.predictedGpa,
        creditWeightFraction: s.credits / totalCredits
      }))
    }
  }

  // Optimize allocation by boosting high-credit courses first
  const sortedByCreditPriority = [...subjects].sort((a, b) => {
    // Prioritize high credit courses that have room to grow
    const aRoom = maxPossiblePoints - a.predictedGpa
    const bRoom = maxPossiblePoints - b.predictedGpa
    return (b.credits * bRoom) - (a.credits * aRoom)
  })

  const allocations: Record<string, number> = {}
  subjects.forEach(s => {
    allocations[s.id] = s.predictedGpa
  })

  let accumulatedPoints = currentTotalPoints

  // If gap > 0, systematically upgrade grades starting with highest-leverage courses
  if (gap > 0) {
    let changed = true
    while (accumulatedPoints < totalPointsNeeded - EPSILON && changed) {
      changed = false
      for (const sub of sortedByCreditPriority) {
        const currentAlloc = allocations[sub.id]
        // Find next grade higher
        const higherGrades = sortedScale.filter(g => g.gpaValue > currentAlloc).sort((a, b) => a.gpaValue - b.gpaValue)
        if (higherGrades.length > 0) {
          const nextGrade = higherGrades[0]
          const pointDiff = nextGrade.gpaValue - currentAlloc
          allocations[sub.id] = nextGrade.gpaValue
          accumulatedPoints += pointDiff * sub.credits
          changed = true
          if (accumulatedPoints >= totalPointsNeeded - EPSILON) break
        }
      }
    }
  }

  const subjectPlans = subjects.map(s => {
    const recommendedGpa = allocations[s.id]
    const matchedGrade = sortedScale.find(g => Math.abs(g.gpaValue - recommendedGpa) < 0.01) || sortedScale[0]

    return {
      id: s.id,
      name: s.name,
      code: s.code,
      credits: s.credits,
      currentGrade: s.predictedGrade,
      currentGpa: s.predictedGpa,
      recommendedGrade: matchedGrade.grade,
      recommendedGpa: matchedGrade.gpaValue,
      pointsDelta: matchedGrade.gpaValue - s.predictedGpa,
      creditWeightFraction: s.credits / totalCredits
    }
  })

  const achievedPlanSgpa = Number((accumulatedPoints / totalCredits).toFixed(2))

  return {
    targetSgpa,
    totalCredits,
    projectedSgpa: achievedPlanSgpa,
    gap,
    feasible: achievedPlanSgpa >= targetSgpa - 0.05,
    subjectPlans
  }
}

export interface DegreeCgpaForecasterResult {
  targetCgpa: number
  currentCgpa: number
  completedCredits: number
  totalDegreeCredits: number
  remainingCredits: number
  requiredRemainingSgpa: number
  feasible: boolean
  marginDifficulty: 'comfortable' | 'moderate' | 'aggressive' | 'impossible'
}

/**
 * Calculates the required future SGPA run-rate needed across remaining degree credits to achieve a target graduation CGPA.
 */
export function calculateDegreeCgpaRequirement(
  currentCgpa: number,
  completedCredits: number,
  totalDegreeCredits: number,
  targetCgpa: number
): DegreeCgpaForecasterResult {
  const remainingCredits = Math.max(0, totalDegreeCredits - completedCredits)

  if (remainingCredits === 0) {
    return {
      targetCgpa,
      currentCgpa,
      completedCredits,
      totalDegreeCredits,
      remainingCredits: 0,
      requiredRemainingSgpa: currentCgpa,
      feasible: currentCgpa >= targetCgpa - 0.01,
      marginDifficulty: currentCgpa >= targetCgpa ? 'comfortable' : 'impossible'
    }
  }

  const targetTotalPoints = targetCgpa * totalDegreeCredits
  const currentTotalPoints = currentCgpa * completedCredits
  const requiredRemainingPoints = targetTotalPoints - currentTotalPoints
  const requiredRemainingSgpa = Number((requiredRemainingPoints / remainingCredits).toFixed(2))

  let feasible = true
  let marginDifficulty: 'comfortable' | 'moderate' | 'aggressive' | 'impossible' = 'comfortable'

  if (requiredRemainingSgpa > 10.0) {
    feasible = false
    marginDifficulty = 'impossible'
  } else if (requiredRemainingSgpa > 9.0) {
    marginDifficulty = 'aggressive'
  } else if (requiredRemainingSgpa > 8.0) {
    marginDifficulty = 'moderate'
  } else {
    marginDifficulty = 'comfortable'
  }

  return {
    targetCgpa,
    currentCgpa,
    completedCredits,
    totalDegreeCredits,
    remainingCredits,
    requiredRemainingSgpa,
    feasible,
    marginDifficulty
  }
}
