import { analyzeSemesterHealth, SemesterData } from '../lib/analysis/semester-health';
import { GradeRange } from '../lib/calculations/sgpa';

describe('Semester Health Analysis Engine', () => {
  const mockGradeScale: GradeRange[] = [
    { grade: 'A', minPercentage: 80, maxPercentage: 100, gpaValue: 4.0 },
    { grade: 'B', minPercentage: 60, maxPercentage: 79.99, gpaValue: 3.0 },
    { grade: 'C', minPercentage: 40, maxPercentage: 59.99, gpaValue: 2.0 },
    { grade: 'F', minPercentage: 0, maxPercentage: 39.99, gpaValue: 0.0 }
  ];

  const components = [
    { name: 'Midterm', weight: 40, maxMarks: 100 },
    { name: 'Final', weight: 60, maxMarks: 100 }
  ];

  it('should return Excellent for high attendance and strong grades', () => {
    const data: SemesterData = {
      gradeScale: mockGradeScale,
      targetSgpa: 3.5,
      subjects: [
        {
          id: '1',
          name: 'Computer Networks',
          code: 'CS301',
          credits: 4,
          components,
          attendance: { attended: 28, total: 30 },
          marks: [
            { componentName: 'Midterm', obtainedMarks: 92, maxMarks: 100 },
            { componentName: 'Final', obtainedMarks: 88, maxMarks: 100 }
          ]
        }
      ]
    };
    const health = analyzeSemesterHealth(data);
    expect(health.status).toBe('Excellent');
    expect(health.score).toBeGreaterThanOrEqual(90);
    expect(health.pillarScores.academicScore).toBeGreaterThanOrEqual(90);
    expect(health.pillarScores.attendanceScore).toBeGreaterThanOrEqual(90);
    expect(health.subjectDetails[0].status).toBe('Excellent');
  });

  it('should return Critical for failing grades', () => {
    const data: SemesterData = {
      gradeScale: mockGradeScale,
      targetSgpa: 3.5,
      subjects: [
        {
          id: '1',
          name: 'Operating Systems',
          code: 'CS302',
          credits: 4,
          components,
          attendance: { attended: 25, total: 30 },
          marks: [
            { componentName: 'Midterm', obtainedMarks: 15, maxMarks: 100 },
            { componentName: 'Final', obtainedMarks: 20, maxMarks: 100 }
          ]
        }
      ]
    };
    const health = analyzeSemesterHealth(data);
    expect(health.status).toBe('Critical');
    expect(health.score).toBeLessThan(60);
    expect(health.riskFactors.length).toBeGreaterThan(0);
    expect(health.subjectDetails[0].predictedGrade).toBe('F');
  });

  it('should return Warning or Critical for poor attendance below 75%', () => {
    const data: SemesterData = {
      gradeScale: mockGradeScale,
      targetSgpa: 3.0,
      subjects: [
        {
          id: '1',
          name: 'Linear Algebra',
          code: 'MATH201',
          credits: 3,
          components,
          attendance: { attended: 15, total: 30 }, // 50%
          marks: [{ componentName: 'Midterm', obtainedMarks: 85, maxMarks: 100 }]
        }
      ]
    };
    const health = analyzeSemesterHealth(data);
    expect(['Warning', 'Critical']).toContain(health.status);
    expect(health.score).toBeLessThan(80);
    expect(health.subjectsBelow75).toBe(1);
    expect(health.subjectDetails[0].attendanceBuffer.needToAttend).toBeGreaterThan(0);
  });

  it('should handle un-evaluated future marks without treating them as 0% failures', () => {
    const data: SemesterData = {
      gradeScale: mockGradeScale,
      targetSgpa: 3.5,
      subjects: [
        {
          id: '1',
          name: 'Algorithms',
          code: 'CS303',
          credits: 4,
          components,
          attendance: { attended: 20, total: 20 },
          marks: [
            { componentName: 'Midterm', obtainedMarks: 90, maxMarks: 100 },
            { componentName: 'Final', obtainedMarks: null, maxMarks: 100 } // un-evaluated
          ]
        }
      ]
    };
    const health = analyzeSemesterHealth(data);
    expect(health.status).toBe('Excellent');
    expect(health.subjectDetails[0].predictedGrade).not.toBe('F');
    expect(health.subjectDetails[0].evaluatedWeight).toBe(40);
  });

  it('should correctly respect savedGrade manual overrides', () => {
    const data: SemesterData = {
      gradeScale: mockGradeScale,
      targetSgpa: 3.5,
      subjects: [
        {
          id: '1',
          name: 'Database Systems',
          code: 'CS304',
          credits: 4,
          savedGrade: 'A',
          components,
          attendance: { attended: 25, total: 25 },
          marks: []
        }
      ]
    };
    const health = analyzeSemesterHealth(data);
    expect(health.predictedSgpa).toBe(4.0);
    expect(health.subjectDetails[0].predictedGrade).toBe('A');
    expect(health.status).toBe('Excellent');
  });

  it('should generate prioritized action recommendations', () => {
    const data: SemesterData = {
      gradeScale: mockGradeScale,
      targetSgpa: 3.8,
      subjects: [
        {
          id: '1',
          name: 'Physics',
          code: 'PHY101',
          credits: 4,
          components,
          attendance: { attended: 18, total: 30 }, // 60%
          marks: [{ componentName: 'Midterm', obtainedMarks: 30, maxMarks: 100 }]
        }
      ]
    };
    const health = analyzeSemesterHealth(data);
    expect(health.actionRecommendations.length).toBeGreaterThan(0);
    const highPriority = health.actionRecommendations.find(r => r.priority === 'high');
    expect(highPriority).toBeDefined();
  });
});
