import { 
  calculateAttendancePercent, 
  predictAttendanceBuffer, 
  calculateAttendanceMarks,
  calculateSubjectAttendanceMetrics,
  simulateAttendanceForecast
} from '../../../lib/calculations/attendance'

describe('attendance calculations', () => {
  it('calculates attendance percent correctly', () => {
    expect(calculateAttendancePercent(15, 20)).toBe(75)
    expect(calculateAttendancePercent(0, 0)).toBe(100)
  })

  it('calculates full subject attendance metrics with safe missable classes', () => {
    // 30 attended out of 32 delivered (93.75%). Target 75%.
    // safeMissable = floor((30 - 0.75*32)/0.75) = floor((30 - 24)/0.75) = floor(6/0.75) = 8 classes!
    const metrics = calculateSubjectAttendanceMetrics(30, 32, 40, 75)
    expect(metrics.currentPercentage).toBeCloseTo(93.8, 1)
    expect(metrics.safeMissable).toBe(8)
    expect(metrics.needToAttend).toBe(0)
    expect(metrics.status).toBe('safe')
  })

  it('calculates required consecutive recovery classes when below target', () => {
    // 10 attended out of 20 delivered (50%). Target 75%.
    // needToAttend = ceil((0.75*20 - 10)/(1 - 0.75)) = ceil((15 - 10)/0.25) = ceil(5/0.25) = 20 classes!
    const metrics = calculateSubjectAttendanceMetrics(10, 20, 30, 75)
    expect(metrics.currentPercentage).toBe(50)
    expect(metrics.safeMissable).toBe(0)
    expect(metrics.needToAttend).toBe(20)
    expect(metrics.status).toBe('critical')
  })

  it('simulates future attendance properly', () => {
    // 15 attended / 20 delivered -> future: +5 attended, +1 missed -> 20 attended / 26 delivered (76.9%)
    const sim = simulateAttendanceForecast(15, 20, 5, 1)
    expect(sim.projectedAttended).toBe(20)
    expect(sim.projectedDelivered).toBe(26)
    expect(sim.projectedPercentage).toBeCloseTo(76.9, 1)
  })

  it('predicts attendance buffer safely above target', () => {
    const result = predictAttendanceBuffer(18, 20, 20, 75)
    expect(result.canMiss).toBe(4) // floor((18-15)/0.75) = 4
    expect(result.needToAttend).toBe(0)
    expect(result.status).toBe('safe')
  })

  it('predicts attendance buffer correctly for zero total classes (edge case)', () => {
    const result = predictAttendanceBuffer(0, 0, 0, 75)
    expect(result.canMiss).toBe(0)
    expect(result.needToAttend).toBe(0)
    expect(result.status).toBe('safe')
  })

  it('calculates attendance marks based on scale', () => {
    const scale = [
      { min: 95, max: 100, marks: 5 },
      { min: 90, max: 94.99, marks: 4 },
      { min: 85, max: 89.99, marks: 3 },
      { min: 80, max: 84.99, marks: 2 },
      { min: 75, max: 79.99, marks: 1 },
      { min: 0, max: 74.99, marks: 0 }
    ]
    
    expect(calculateAttendanceMarks(96, 5, scale)).toBe(5)
    expect(calculateAttendanceMarks(86, 5, scale)).toBe(3)
    expect(calculateAttendanceMarks(70, 5, scale)).toBe(0)
  })
})
