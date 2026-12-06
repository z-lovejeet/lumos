import {
  simulateSemesterWhatIf,
  STANDARD_SCENARIOS
} from '@/lib/strategy/what-if-engine'
import { GradeRange } from '@/lib/calculations/sgpa'

describe('What-If Strategy Engine', () => {
  const gradeScale: GradeRange[] = [
    { grade: 'O', minPercentage: 90, maxPercentage: 100, gpaValue: 10 },
    { grade: 'A+', minPercentage: 80, maxPercentage: 89.99, gpaValue: 9 },
    { grade: 'A', minPercentage: 70, maxPercentage: 79.99, gpaValue: 8 },
    { grade: 'B+', minPercentage: 60, maxPercentage: 69.99, gpaValue: 7 },
    { grade: 'B', minPercentage: 50, maxPercentage: 59.99, gpaValue: 6 },
    { grade: 'C', minPercentage: 40, maxPercentage: 49.99, gpaValue: 5 },
    { grade: 'F', minPercentage: 0, maxPercentage: 39.99, gpaValue: 0 }
  ]

  const sampleSubjects = [
    { id: '1', name: 'DSA', code: 'CS101', credits: 4, baselinePercentage: 75 }, // Grade A (8 pts)
    { id: '2', name: 'OS', code: 'CS102', credits: 3, baselinePercentage: 72 },  // Grade A (8 pts)
    { id: '3', name: 'Math', code: 'MA101', credits: 3, baselinePercentage: 65 }  // Grade B+ (7 pts)
  ]

  it('calculates baseline and simulated SGPA with positive delta', () => {
    // Simulated overrides: DSA -> 92 (Grade O), OS -> 82 (Grade A+), Math -> 72 (Grade A)
    const simulated = { '1': 92, '2': 82, '3': 72 }

    const result = simulateSemesterWhatIf(sampleSubjects, simulated, gradeScale)

    expect(result.totalCredits).toBe(10)
    // Baseline points = (8*4) + (8*3) + (7*3) = 32 + 24 + 21 = 77 / 10 = 7.70 SGPA
    expect(result.baselineSgpa).toBe(7.7)
    // Simulated points = (10*4) + (9*3) + (8*3) = 40 + 27 + 24 = 91 / 10 = 9.10 SGPA
    expect(result.simulatedSgpa).toBe(9.1)
    expect(result.sgpaDelta).toBe(1.4)
  })

  it('generates standard preset scenarios properly', () => {
    const deansListPreset = STANDARD_SCENARIOS.find(s => s.id === 'deans-list')!
    const deansPercentages = deansListPreset.generatePercentages(sampleSubjects)

    const result = simulateSemesterWhatIf(sampleSubjects, deansPercentages, gradeScale)
    expect(result.simulatedSgpa).toBe(10)
  })
})
