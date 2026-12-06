import {
  analyzeSubjectPrediction,
  analyzeSemesterHolisticPrediction
} from '@/lib/predictions/holistic-engine'
import { GradeRange } from '@/lib/calculations/sgpa'

describe('Holistic Prediction Engine', () => {
  const gradeScale: GradeRange[] = [
    { grade: 'O', minPercentage: 90, maxPercentage: 100, gpaValue: 10 },
    { grade: 'A+', minPercentage: 80, maxPercentage: 89.99, gpaValue: 9 },
    { grade: 'A', minPercentage: 70, maxPercentage: 79.99, gpaValue: 8 },
    { grade: 'B+', minPercentage: 60, maxPercentage: 69.99, gpaValue: 7 },
    { grade: 'B', minPercentage: 50, maxPercentage: 59.99, gpaValue: 6 },
    { grade: 'C', minPercentage: 40, maxPercentage: 49.99, gpaValue: 5 },
    { grade: 'F', minPercentage: 0, maxPercentage: 39.99, gpaValue: 0 }
  ]

  it('accurately predicts expected grade, best/worst bounds, and confidence score', () => {
    const subject = {
      id: 'sub-1',
      name: 'Data Structures & Algorithms',
      code: 'CSE202',
      credits: 4,
      category: 'core',
      difficulty: 'medium',
      markingScheme: {
        name: 'Standard Scheme',
        components: [
          { name: 'Midterm', maxMarks: 50, weight: 30 },
          { name: 'Assignments', maxMarks: 20, weight: 20 },
          { name: 'Endterm', maxMarks: 100, weight: 50 }
        ]
      },
      marks: [
        { componentName: 'Midterm', maxMarks: 50, obtainedMarks: 44 }, // 88% -> 26.4 weight
        { componentName: 'Assignments', maxMarks: 20, obtainedMarks: 18 } // 90% -> 18 weight
      ],
      attendance: { attended: 26, total: 30 } // 86.6% attendance
    }

    const prediction = analyzeSubjectPrediction(subject, gradeScale)

    expect(prediction.evaluatedWeight).toBe(50)
    expect(prediction.remainingWeight).toBe(50)
    expect(prediction.achievedWeight).toBeCloseTo(44.4, 1)
    expect(prediction.expectedGrade).toBe('A+')
    expect(prediction.expectedGpa).toBe(9)
    expect(prediction.confidenceScore).toBeGreaterThanOrEqual(50)
    expect(prediction.bestPossibleGrade).toBe('O')
    expect(prediction.worstPossibleGrade).toBe('C')
  })

  it('detects upgrade opportunity when student is close to a higher grade boundary', () => {
    const subject = {
      id: 'sub-2',
      name: 'Computer Networks',
      code: 'CSE301',
      credits: 4,
      category: 'core',
      markingScheme: {
        components: [
          { name: 'Continuous Assessment', maxMarks: 40, weight: 40 },
          { name: 'Endterm', maxMarks: 60, weight: 60 }
        ]
      },
      marks: [
        { componentName: 'Continuous Assessment', maxMarks: 40, obtainedMarks: 35 } // 87.5%
      ]
    }

    const prediction = analyzeSubjectPrediction(subject, gradeScale)

    expect(prediction.expectedGrade).toBe('A+')
    expect(prediction.nextGradeOpportunity).not.toBeNull()
    expect(prediction.nextGradeOpportunity?.targetGrade).toBe('O')
    expect(prediction.nextGradeOpportunity?.isAchievable).toBe(true)
    expect(prediction.nextGradeOpportunity?.isClose).toBe(true)
  })

  it('aggregates semester predictions with credit weighting and generates recommendations', () => {
    const subjects = [
      {
        id: 'sub-1',
        name: 'DSA',
        code: 'CS101',
        credits: 4,
        markingScheme: {
          components: [
            { name: 'CA', maxMarks: 50, weight: 50 },
            { name: 'Endterm', maxMarks: 50, weight: 50 }
          ]
        },
        marks: [{ componentName: 'CA', maxMarks: 50, obtainedMarks: 46 }], // 92% -> Grade O
        attendance: { attended: 20, total: 20 }
      },
      {
        id: 'sub-2',
        name: 'OS',
        code: 'CS102',
        credits: 3,
        markingScheme: {
          components: [
            { name: 'CA', maxMarks: 50, weight: 50 },
            { name: 'Endterm', maxMarks: 50, weight: 50 }
          ]
        },
        marks: [{ componentName: 'CA', maxMarks: 50, obtainedMarks: 36 }], // 72% -> Grade A
        attendance: { attended: 12, total: 20 } // 60% low attendance
      }
    ]

    const analysis = analyzeSemesterHolisticPrediction('sem-1', 'Term 1', subjects, gradeScale)

    expect(analysis.totalCredits).toBe(7)
    expect(analysis.expectedSgpa).toBeGreaterThan(8.0)
    expect(analysis.subjectPredictions.length).toBe(2)
    expect(analysis.recommendations.length).toBeGreaterThan(0)
    expect(analysis.recommendations.some(r => r.type === 'attendance')).toBe(true)
  })
})
