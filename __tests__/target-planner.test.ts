import {
  calculateCourseTargetLadder,
  calculateSemesterSgpaTarget,
  calculateDegreeCgpaRequirement
} from '@/lib/predictions/target-planner'
import { GradeRange } from '@/lib/calculations/sgpa'

describe('Target Planner Algorithms', () => {
  const gradeScale: GradeRange[] = [
    { grade: 'O', minPercentage: 90, maxPercentage: 100, gpaValue: 10 },
    { grade: 'A+', minPercentage: 80, maxPercentage: 89.99, gpaValue: 9 },
    { grade: 'A', minPercentage: 70, maxPercentage: 79.99, gpaValue: 8 },
    { grade: 'B+', minPercentage: 60, maxPercentage: 69.99, gpaValue: 7 },
    { grade: 'B', minPercentage: 50, maxPercentage: 59.99, gpaValue: 6 },
    { grade: 'C', minPercentage: 40, maxPercentage: 49.99, gpaValue: 5 },
    { grade: 'F', minPercentage: 0, maxPercentage: 39.99, gpaValue: 0 }
  ]

  describe('calculateCourseTargetLadder', () => {
    const components = [
      { name: 'Midterm', maxMarks: 50, weight: 30 },
      { name: 'Quiz', maxMarks: 20, weight: 20 },
      { name: 'Endterm', maxMarks: 100, weight: 50 }
    ]

    it('calculates secured, feasible, and impossible target grades accurately', () => {
      // User scored 45/50 in Midterm (27% weight) and 18/20 in Quiz (18% weight) -> 45% achieved out of 50% evaluated
      // 50% remaining weight (Endterm)
      const marks = [
        { componentName: 'Midterm', maxMarks: 50, obtainedMarks: 45 },
        { componentName: 'Quiz', maxMarks: 20, obtainedMarks: 18 }
      ]

      const analysis = calculateCourseTargetLadder(components, marks, {}, gradeScale)

      expect(analysis.achievedWeight).toBe(45)
      expect(analysis.evaluatedWeight).toBe(50)
      expect(analysis.remainingWeight).toBe(50)

      // Grade C (min 40%) -> Achieved 45% -> should be 'secured'
      const gradeC = analysis.ladder.find(l => l.grade === 'C')
      expect(gradeC?.status).toBe('secured')
      expect(gradeC?.distribution['Endterm']).toBe(0)

      // Grade A+ (min 80%) -> Needed = 80 - 45 = 35% out of 50% remaining -> 70% required -> 'moderate'
      const gradeAPlus = analysis.ladder.find(l => l.grade === 'A+')
      expect(gradeAPlus?.status).toBe('moderate')
      expect(gradeAPlus?.requiredRemainingPercentage).toBe(70)
      expect(gradeAPlus?.distribution['Endterm']).toBe(70) // 70% of 100 maxMarks = 70

      // Grade O (min 90%) -> Needed = 90 - 45 = 45% out of 50% remaining -> 90% required -> 'challenging'
      const gradeO = analysis.ladder.find(l => l.grade === 'O')
      expect(gradeO?.status).toBe('challenging')
      expect(gradeO?.distribution['Endterm']).toBe(90)
    })

    it('handles interactive simulated marks over actual marks', () => {
      const marks = [
        { componentName: 'Midterm', maxMarks: 50, obtainedMarks: 30 } // 18% weight
      ]
      // Simulated Quiz = 20/20 (20% weight) -> total achieved = 38%
      const simulated = { Quiz: 20 }

      const analysis = calculateCourseTargetLadder(components, marks, simulated, gradeScale)
      expect(analysis.achievedWeight).toBe(38)
      expect(analysis.evaluatedWeight).toBe(50)
      expect(analysis.remainingWeight).toBe(50)
    })
  })

  describe('calculateSemesterSgpaTarget', () => {
    it('allocates required grades to achieve target SGPA based on course credits', () => {
      const subjects = [
        { id: '1', name: 'DSA', code: 'CS101', credits: 4, currentPercentage: 75, predictedGrade: 'A', predictedGpa: 8, markingSchemeAvailable: true },
        { id: '2', name: 'OS', code: 'CS102', credits: 3, currentPercentage: 72, predictedGrade: 'A', predictedGpa: 8, markingSchemeAvailable: true },
        { id: '3', name: 'Math', code: 'MA101', credits: 3, currentPercentage: 65, predictedGrade: 'B+', predictedGpa: 7, markingSchemeAvailable: true },
        { id: '4', name: 'DSA Lab', code: 'CS101L', credits: 1, currentPercentage: 85, predictedGrade: 'A+', predictedGpa: 9, markingSchemeAvailable: true }
      ]
      // Current points: (8*4) + (8*3) + (7*3) + (9*1) = 32 + 24 + 21 + 9 = 86 / 11 = 7.82 SGPA
      // Target SGPA = 8.50 -> Needs 8.50 * 11 = 93.5 points (delta = 7.5 points)
      const plan = calculateSemesterSgpaTarget(subjects, 8.5, gradeScale)

      expect(plan.feasible).toBe(true)
      expect(plan.projectedSgpa).toBeGreaterThanOrEqual(8.45)
    })
  })

  describe('calculateDegreeCgpaRequirement', () => {
    it('calculates required future SGPA run-rate correctly', () => {
      // Completed 60 credits with 8.0 CGPA (480 points)
      // Total degree credits = 160 credits
      // Target CGPA = 8.50 -> Total points needed = 160 * 8.5 = 1360
      // Remaining points = 1360 - 480 = 880 points over 100 remaining credits
      // Required SGPA = 880 / 100 = 8.80
      const result = calculateDegreeCgpaRequirement(8.0, 60, 160, 8.5)

      expect(result.remainingCredits).toBe(100)
      expect(result.requiredRemainingSgpa).toBe(8.8)
      expect(result.feasible).toBe(true)
      expect(result.marginDifficulty).toBe('moderate')
    })

    it('flags mathematically impossible CGPA targets', () => {
      // Completed 140 of 160 credits with 7.0 CGPA (980 points)
      // Target CGPA = 9.0 -> Needs 160 * 9.0 = 1440 points
      // Remaining points = 1440 - 980 = 460 points over 20 credits -> requires 23.0 SGPA (impossible)
      const result = calculateDegreeCgpaRequirement(7.0, 140, 160, 9.0)

      expect(result.requiredRemainingSgpa).toBe(23.0)
      expect(result.feasible).toBe(false)
      expect(result.marginDifficulty).toBe('impossible')
    })
  })
})
