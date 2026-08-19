export interface SubjectAttendanceMetrics {
  attended: number
  delivered: number
  totalInSemester: number
  currentPercentage: number
  safeMissable: number // how many current classes can be missed while staying >= targetPercent
  needToAttend: number // consecutive classes needed to reach targetPercent if currently below
  classesRemainingInSemester: number
  semesterCanMiss: number // out of future scheduled classes in term
  status: 'safe' | 'warning' | 'danger' | 'critical'
}

export function calculateAttendancePercent(attended: number, total: number): number {
  if (total === 0) return 100
  return Math.round(((attended / total) * 100) * 10) / 10
}

/**
 * Computes full attendance buffer, margin safety, and recovery streak metrics.
 */
export function calculateSubjectAttendanceMetrics(
  attended: number,
  delivered: number,
  totalInSemester: number = 0,
  targetPercent: number = 75
): SubjectAttendanceMetrics {
  const targetRatio = targetPercent / 100
  const currentPercentage = delivered === 0 ? 100 : Math.round(((attended / delivered) * 100) * 10) / 10

  // 1. Safe missable classes right now
  let safeMissable = 0
  if (delivered > 0 && currentPercentage >= targetPercent) {
    safeMissable = Math.max(0, Math.floor((attended - (targetRatio * delivered)) / targetRatio))
  }

  // 2. Consecutive recovery classes needed
  let needToAttend = 0
  if (delivered > 0 && currentPercentage < targetPercent) {
    needToAttend = Math.max(0, Math.ceil(((targetRatio * delivered) - attended) / (1 - targetRatio)))
  }

  // 3. Semester overall schedule buffer
  const classesRemainingInSemester = Math.max(0, totalInSemester - delivered)
  let semesterCanMiss = 0
  if (totalInSemester > 0) {
    const requiredTotalInTerm = Math.ceil(targetRatio * totalInSemester)
    const stillNeededInTerm = Math.max(0, requiredTotalInTerm - attended)
    semesterCanMiss = Math.max(0, classesRemainingInSemester - stillNeededInTerm)
  } else {
    semesterCanMiss = safeMissable
  }

  // 4. Status determination
  let status: 'safe' | 'warning' | 'danger' | 'critical' = 'safe'
  if (currentPercentage < 65) {
    status = 'critical'
  } else if (currentPercentage < 75) {
    status = 'danger'
  } else if (currentPercentage < 80) {
    status = 'warning'
  } else {
    status = 'safe'
  }

  return {
    attended,
    delivered,
    totalInSemester,
    currentPercentage,
    safeMissable,
    needToAttend,
    classesRemainingInSemester,
    semesterCanMiss,
    status
  }
}

/**
 * Simulates future attendance scenario (+X attended, +Y missed).
 */
export function simulateAttendanceForecast(
  attended: number,
  delivered: number,
  futureAttended: number = 0,
  futureMissed: number = 0
): { projectedAttended: number; projectedDelivered: number; projectedPercentage: number } {
  const projectedAttended = attended + futureAttended
  const projectedDelivered = delivered + futureAttended + futureMissed
  const projectedPercentage = projectedDelivered === 0 
    ? 100 
    : Math.round(((projectedAttended / projectedDelivered) * 100) * 10) / 10

  return {
    projectedAttended,
    projectedDelivered,
    projectedPercentage
  }
}

/**
 * Legacy buffer helper for backward compatibility
 */
export function predictAttendanceBuffer(
  attended: number, 
  delivered: number, 
  totalInSemester: number, 
  targetPercent: number = 75
): { canMiss: number; needToAttend: number; status: 'safe' | 'danger' | 'critical' } {
  const metrics = calculateSubjectAttendanceMetrics(attended, delivered, totalInSemester, targetPercent)
  return {
    canMiss: metrics.safeMissable,
    needToAttend: metrics.needToAttend,
    status: metrics.status === 'warning' ? 'safe' : metrics.status === 'danger' ? 'danger' : metrics.status
  }
}

export function calculateAttendanceMarks(
  attendancePercent: number, 
  totalAttendanceMarks: number, 
  scale: { min: number; max: number; marks: number }[]
): number {
  for (const bracket of scale) {
    if (attendancePercent >= bracket.min && attendancePercent <= bracket.max) {
      return Math.min(bracket.marks, totalAttendanceMarks)
    }
  }
  return 0
}
