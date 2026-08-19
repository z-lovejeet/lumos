import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { BookOpen, User, Calendar, Trophy, ShieldCheck, Layers, Award } from "lucide-react"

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
      <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Evaluated Score
            </CardDescription>
            <Trophy className="h-4 w-4 text-blue-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight">
            {percentage.toFixed(1)}%
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5 pt-0">
          <Progress value={Math.min(100, percentage)} className="h-1.5 rounded-full" />
        </CardContent>
      </Card>
      
      {/* 2. Projected / Saved Grade */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Current Grade
            </CardDescription>
            <Award className="h-4 w-4 text-violet-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-primary">
            Grade {grade}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          {subject.savedGrade ? 'Manual grade override' : 'Calculated from continuous marks'}
        </CardContent>
      </Card>

      {/* 3. Attendance Compliance */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Attendance
            </CardDescription>
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
          </div>
          <CardTitle className={`text-4xl font-extrabold tracking-tight ${
            isAttendanceSafe ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'
          }`}>
            {attendanceStr}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          {conducted > 0 ? `${attended} of ${conducted} lectures attended` : 'No logs recorded'}
        </CardContent>
      </Card>

      {/* 4. Course Credits & Workload */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Curriculum Weight
            </CardDescription>
            <Layers className="h-4 w-4 text-amber-500" />
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground">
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
