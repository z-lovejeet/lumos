import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Trophy, Medal, ShieldCheck, Stack } from "@phosphor-icons/react/ssr"

interface SubjectOverviewProps {
  subject: any
  percentage: number
  grade: string
}

export function SubjectOverview({ subject, percentage, grade }: SubjectOverviewProps) {
  let attendanceStr = 'N/A'
  let attendanceNum = 0

  let conducted = subject.totalClassesConducted || 0
  let attended = subject.totalClassesAttended || 0
  if (subject.attendance && subject.attendance.length > 0) {
    conducted += subject.attendance.length
    attended += subject.attendance.filter((a: any) => a.attended).length
  }

  if (conducted > 0) {
    attendanceNum = (attended / conducted) * 100
    attendanceStr = `${attendanceNum.toFixed(1)}%`
  }

  const isAttendanceSafe = conducted === 0 || attendanceNum >= 75

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Evaluated Score % */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Evaluated Score
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <Trophy className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums pt-1">
            {percentage.toFixed(1)}%
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0">
          <Progress value={Math.min(100, percentage)} className="h-2 rounded-full" />
        </CardContent>
      </Card>

      {/* 2. Projected / Saved Grade */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Current Grade
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <Medal className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-primary pt-1">
            Grade {grade}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          {subject.savedGrade ? 'Manual grade override' : 'Calculated from continuous marks'}
        </CardContent>
      </Card>

      {/* 3. Attendance Compliance */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Attendance
            </CardDescription>
            <div className={`clay-well h-7 w-7 rounded-xl flex items-center justify-center ${
              isAttendanceSafe ? 'text-primary' : 'text-destructive'
            }`}>
              <ShieldCheck className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className={`text-3xl font-bold tracking-tight tabular-nums pt-1 ${
            isAttendanceSafe ? 'text-primary' : 'text-destructive'
          }`}>
            {attendanceStr}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0 tabular-nums">
          {conducted > 0 ? `${attended} of ${conducted} lectures attended` : 'No logs recorded'}
        </CardContent>
      </Card>

      {/* 4. Course Credits & Workload */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Curriculum Weight
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-secondary-accent">
              <Stack className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums text-foreground pt-1">
            {subject.credits} Credits
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0 capitalize">
          Category: <strong className="text-foreground">{subject.category}</strong>
        </CardContent>
      </Card>
    </div>
  )
}
