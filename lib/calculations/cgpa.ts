export interface SemesterForCGPA {
  totalCredits: number;
  sgpa: number;
}

export interface BaselineMetrics {
  cgpa: number;
  credits: number;
}

/**
 * Calculates the cumulative GPA (CGPA) across multiple semesters,
 * with optional prior baseline CGPA and transfer credits blending.
 */
export function calculateCGPA(semesters: SemesterForCGPA[], baseline?: BaselineMetrics | null): number {
  let totalCredits = 0;
  let totalPoints = 0;

  if (baseline && baseline.credits > 0 && baseline.cgpa > 0) {
    totalCredits += baseline.credits;
    totalPoints += baseline.cgpa * baseline.credits;
  }

  for (const sem of semesters) {
    if (sem.totalCredits > 0) {
      totalCredits += sem.totalCredits;
      totalPoints += sem.sgpa * sem.totalCredits;
    }
  }

  if (totalCredits === 0) return 0;
  return Math.round((totalPoints / totalCredits) * 100) / 100;
}

/**
 * Predicts new CGPA based on current CGPA and a hypothetical new semester SGPA.
 */
export function predictCGPA(currentCgpa: number, currentCredits: number, newSgpa: number, newCredits: number): number {
  if (currentCredits + newCredits === 0) return 0;
  
  const currentPoints = currentCgpa * currentCredits;
  const newPoints = newSgpa * newCredits;
  
  const totalPoints = currentPoints + newPoints;
  const totalCredits = currentCredits + newCredits;
  
  return Math.round((totalPoints / totalCredits) * 100) / 100;
}

/**
 * Calculates CGPA factoring in backlog replacements (if implemented).
 * Currently falls back to standard CGPA.
 */
export function calculateCGPAWithBacklogs(semesters: SemesterForCGPA[], baseline?: BaselineMetrics | null): number {
  return calculateCGPA(semesters, baseline);
}
