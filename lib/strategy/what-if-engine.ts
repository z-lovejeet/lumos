import { GradeRange, calculateSGPA, getGradeFromPercentage, SubjectForSGPA } from '../calculations/sgpa'
import { calculateCGPA, SemesterForCGPA, BaselineMetrics } from '../calculations/cgpa'

export interface WhatIfSubject {
  id: string
  name: string
  code: string
  credits: number
  category?: string
  baselinePercentage: number
  baselineGrade: string
  baselineGpa: number
  simulatedPercentage: number
  simulatedGrade: string
  simulatedGpa: number
  pointsDelta: number
  roiScore: number // Points gained per percentage unit
}

export interface WhatIfScenarioResult {
  scenarioName: string
  totalCredits: number
  baselineSgpa: number
  simulatedSgpa: number
  sgpaDelta: number
  forecastedCgpa: number
  cgpaDelta: number
  subjects: WhatIfSubject[]
}

export interface PresetScenario {
  id: string
  name: string
  description: string
  badge: string
  generatePercentages: (subjects: { id: string; baselinePercentage: number; credits: number }[]) => Record<string, number>
}

/**
 * Simulates the semester SGPA, CGPA impact, and subject breakdown for a given set of percentage overrides.
 */
export function simulateSemesterWhatIf(
  subjects: {
    id: string
    name: string
    code: string
    credits: number
    category?: string
    baselinePercentage: number
  }[],
  simulatedPercentages: Record<string, number>,
  gradeScale: GradeRange[],
  otherSemesters: SemesterForCGPA[] = [],
  baseline: BaselineMetrics | null = null
): WhatIfScenarioResult {
  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0)
  
  // 1. Baseline calculation
  const baselineSubs: SubjectForSGPA[] = subjects.map(s => ({
    credits: s.credits,
    percentage: s.baselinePercentage
  }))
  const baselineSgpa = calculateSGPA(baselineSubs, gradeScale)

  // 2. Simulated calculation
  const simulatedSubs: SubjectForSGPA[] = subjects.map(s => ({
    credits: s.credits,
    percentage: simulatedPercentages[s.id] !== undefined ? simulatedPercentages[s.id] : s.baselinePercentage
  }))
  const simulatedSgpa = calculateSGPA(simulatedSubs, gradeScale)
  const sgpaDelta = Number((simulatedSgpa - baselineSgpa).toFixed(2))

  // 3. CGPA forecasting
  const baselineAllSemesters = [...otherSemesters, { sgpa: baselineSgpa, totalCredits }]
  const currentCgpa = calculateCGPA(baselineAllSemesters, baseline)

  const simulatedAllSemesters = [...otherSemesters, { sgpa: simulatedSgpa, totalCredits }]
  const forecastedCgpa = calculateCGPA(simulatedAllSemesters, baseline)
  const cgpaDelta = Number((forecastedCgpa - currentCgpa).toFixed(2))

  // 4. Detailed subject breakdown & ROI
  const detailedSubjects: WhatIfSubject[] = subjects.map(s => {
    const simPct = simulatedPercentages[s.id] !== undefined ? simulatedPercentages[s.id] : s.baselinePercentage
    const baseGrade = getGradeFromPercentage(s.baselinePercentage, gradeScale)
    const simGrade = getGradeFromPercentage(simPct, gradeScale)

    const baseGpa = gradeScale.find(g => g.grade === baseGrade)?.gpaValue || 0
    const simGpa = gradeScale.find(g => g.grade === simGrade)?.gpaValue || 0
    const pointsDelta = simGpa - baseGpa

    const pctDiff = Math.abs(simPct - s.baselinePercentage)
    const roiScore = pctDiff > 0 ? (pointsDelta * s.credits) / pctDiff : 0

    return {
      id: s.id,
      name: s.name,
      code: s.code,
      credits: s.credits,
      category: s.category,
      baselinePercentage: Math.round(s.baselinePercentage * 10) / 10,
      baselineGrade: baseGrade,
      baselineGpa: baseGpa,
      simulatedPercentage: Math.round(simPct * 10) / 10,
      simulatedGrade: simGrade,
      simulatedGpa: simGpa,
      pointsDelta,
      roiScore: Math.round(roiScore * 100) / 100
    }
  })

  return {
    scenarioName: 'Custom What-If Scenario',
    totalCredits,
    baselineSgpa,
    simulatedSgpa,
    sgpaDelta,
    forecastedCgpa,
    cgpaDelta,
    subjects: detailedSubjects
  }
}

/**
 * Standard predefined strategy scenarios.
 */
export const STANDARD_SCENARIOS: PresetScenario[] = [
  {
    id: 'deans-list',
    name: "Dean's List / Perfect Run",
    description: 'Simulates 95% (Grade O) across all enrolled courses in this term.',
    badge: '10.00 SGPA Target',
    generatePercentages: (subjects) => {
      const result: Record<string, number> = {}
      subjects.forEach(s => { result[s.id] = 95 })
      return result
    }
  },
  {
    id: 'honors-lift',
    name: 'Honors Target (+1 Grade Lift)',
    description: 'Boosts every course by +10% to jump into the next higher grade bracket.',
    badge: '+10% All Courses',
    generatePercentages: (subjects) => {
      const result: Record<string, number> = {}
      subjects.forEach(s => { result[s.id] = Math.min(100, s.baselinePercentage + 10) })
      return result
    }
  },
  {
    id: 'high-credit-focus',
    name: 'High-Credit Concentration',
    description: 'Focuses maximum study effort (92%) on high-credit courses (≥3 cr) while maintaining standard marks in others.',
    badge: 'ROI Maximizer',
    generatePercentages: (subjects) => {
      const result: Record<string, number> = {}
      subjects.forEach(s => {
        result[s.id] = s.credits >= 3 ? 92 : s.baselinePercentage
      })
      return result
    }
  },
  {
    id: 'stress-test',
    name: 'Stress Test (-15% Worst Case)',
    description: 'Simulates a drop of 15% across all courses to test your academic standing safety floor.',
    badge: 'Risk Analysis',
    generatePercentages: (subjects) => {
      const result: Record<string, number> = {}
      subjects.forEach(s => { result[s.id] = Math.max(0, s.baselinePercentage - 15) })
      return result
    }
  }
]
