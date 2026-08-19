import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { SubjectForm } from '@/components/subjects/SubjectForm'
import { MarksTable } from '@/components/subjects/MarksTable'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { 
  ArrowLeft, 
  BookOpen, 
  PenTool, 
  CalendarCheck, 
  FileText, 
  Database, 
  Target, 
  Settings2,
  User
} from 'lucide-react'
import { SubjectOverview } from '@/components/subjects/SubjectOverview'
import { AttendanceTab } from '@/components/subjects/AttendanceTab'
import { NotesTab } from '@/components/subjects/NotesTab'
import { PredictionTab } from '@/components/subjects/PredictionTab'
import { PYQsTab } from '@/components/subjects/PYQsTab'
import { calculateSubjectPercentage } from '@/lib/calculations/percentage'
import { getGradeFromPercentage, GradeRange } from '@/lib/calculations/sgpa'
import defaultGradeScale from '@/data/default-grade-scale.json'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function SubjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [subject, semesters, markingSchemes, gradeScaleRecord] = await Promise.all([
    prisma.subject.findFirst({
      where: { id: id, userId: user.id },
      include: {
        marks: true,
        markingScheme: true,
        attendance: true,
        semester: {
          select: { name: true, number: true, status: true }
        }
      }
    }),
    prisma.semester.findMany({
      where: { userId: user.id },
      orderBy: { number: 'asc' }
    }),
    prisma.markingScheme.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.gradeScale.findFirst({
      where: { userId: user.id, isActive: true }
    })
  ])

  if (!subject) {
    return (
      <div className="flex-1 space-y-4 p-8 text-center">
        <Card className="border-dashed border-2 p-12 max-w-md mx-auto space-y-3">
          <BookOpen className="h-10 w-10 text-muted-foreground mx-auto" />
          <h2 className="text-xl font-bold">Subject Not Found</h2>
          <p className="text-xs text-muted-foreground">The requested subject was deleted or belongs to another user.</p>
          <div className="pt-2">
            <Link href="/subjects" className={buttonVariants({ size: "sm" })}>
              Return to Subjects
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  // Parse grade scale
  const rawGradeScale = (gradeScaleRecord && gradeScaleRecord.grades) 
    ? (gradeScaleRecord.grades as any[]) 
    : defaultGradeScale

  const gradeScale: GradeRange[] = rawGradeScale.map((g) => ({
    grade: g.grade,
    minPercentage: g.minPercent,
    maxPercentage: 100,
    gpaValue: g.point
  }))
  gradeScale.sort((a, b) => b.minPercentage - a.minPercentage)
  for (let i = 1; i < gradeScale.length; i++) {
    gradeScale[i].maxPercentage = gradeScale[i - 1].minPercentage - 0.01
  }
  if (gradeScale.length > 0) {
    gradeScale[0].maxPercentage = 100
  }

  // Calculate percentage & grade
  let percentage = 0
  if (subject.markingScheme) {
    const components = subject.markingScheme.components as any[]
    percentage = calculateSubjectPercentage(subject.marks, components)
  }
  const grade = subject.savedGrade || getGradeFromPercentage(percentage, gradeScale)

  let conducted = subject.totalClassesConducted || 0
  let attended = subject.totalClassesAttended || 0
  if (subject.attendance && subject.attendance.length > 0) {
    conducted += subject.attendance.length
    attended += subject.attendance.filter((a: any) => a.attended).length
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border bg-card/60 shadow-xs">
        <div className="flex items-center gap-3">
          <Link href="/subjects">
            <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Subjects
            </Button>
          </Link>
          <div className="h-5 w-[1px] bg-border/60" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-black tracking-tight text-foreground">
                {subject.code} — {subject.name}
              </h1>
              <Badge variant="outline" className="text-xs font-bold px-2 py-0.5">
                {subject.credits} Credits
              </Badge>
              <Badge variant="secondary" className="text-xs font-semibold px-2 py-0.5 capitalize">
                {subject.category}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {subject.semester?.name} {subject.facultyName ? `• Instructor: ${subject.facultyName}` : ''}
            </p>
          </div>
        </div>

        <Badge 
          variant="outline" 
          className="text-sm font-extrabold px-3 py-1 bg-primary/10 text-primary border-primary/30 shadow-xs self-start md:self-auto"
        >
          Grade {grade}
        </Badge>
      </div>

      {/* Hero Barometer */}
      <SubjectOverview 
        subject={subject} 
        percentage={percentage} 
        grade={grade} 
      />

      {/* 360° Command Center Tabs */}
      <Tabs defaultValue="marks" className="w-full space-y-4">
        <TabsList className="bg-muted/60 p-1 rounded-xl flex flex-wrap h-auto gap-1">
          <TabsTrigger value="marks" className="text-xs font-semibold py-1.5 px-3">
            <PenTool className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
            Marks & Tests ({subject.marks.length})
          </TabsTrigger>
          <TabsTrigger value="attendance" className="text-xs font-semibold py-1.5 px-3">
            <CalendarCheck className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
            Attendance & Bunk
          </TabsTrigger>
          <TabsTrigger value="notes" className="text-xs font-semibold py-1.5 px-3">
            <FileText className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
            Notes & Formulas
          </TabsTrigger>
          <TabsTrigger value="prediction" className="text-xs font-semibold py-1.5 px-3">
            <Target className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
            Target Ladder
          </TabsTrigger>
          <TabsTrigger value="pyqs" className="text-xs font-semibold py-1.5 px-3">
            <Database className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
            PYQs
          </TabsTrigger>
          <TabsTrigger value="config" className="text-xs font-semibold py-1.5 px-3">
            <Settings2 className="h-3.5 w-3.5 mr-1.5 hidden sm:inline" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Marks Entry */}
        <TabsContent value="marks" className="space-y-4 pt-1">
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <PenTool className="h-4 w-4 text-primary" />
                Continuous Assessment & Test Marks
              </CardTitle>
              <CardDescription className="text-xs">
                Enter your obtained scores per assessment component. Calculations update and persist automatically.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <MarksTable 
                subject={subject} 
                gradeScaleRanges={rawGradeScale} 
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Attendance Tracker */}
        <TabsContent value="attendance" className="space-y-4 pt-1">
          <AttendanceTab 
            subjectId={subject.id}
            initialAttended={attended}
            initialConducted={conducted}
            totalInSemester={subject.totalClassesInSemester || 40}
          />
        </TabsContent>

        {/* Tab 3: Notes & Formulas */}
        <TabsContent value="notes" className="space-y-4 pt-1">
          <NotesTab subjectId={subject.id} />
        </TabsContent>

        {/* Tab 4: Target Prediction Ladder */}
        <TabsContent value="prediction" className="space-y-4 pt-1">
          <PredictionTab 
            subject={subject} 
            gradeScale={rawGradeScale} 
          />
        </TabsContent>

        {/* Tab 5: PYQ Analyzer */}
        <TabsContent value="pyqs" className="space-y-4 pt-1">
          <PYQsTab />
        </TabsContent>

        {/* Tab 6: Configuration / Edit */}
        <TabsContent value="config" className="space-y-4 pt-1">
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Edit Course Metadata</CardTitle>
              <CardDescription className="text-xs">
                Update course name, code, credit weighting, category, and marking scheme.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <SubjectForm 
                subject={subject} 
                semesters={semesters} 
                markingSchemes={markingSchemes} 
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
