'use client'

import Link from 'next/link'
import { MoreVertical, Pencil, Trash, BookOpen, PenTool, ShieldCheck, AlertTriangle, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface SubjectCardProps {
  subject: any
  onDelete?: (id: string) => void
  isDeleting?: string | null
}

export function SubjectCard({ subject, onDelete, isDeleting }: SubjectCardProps) {
  const currentPct = typeof subject.evaluatedPercentage === 'number' 
    ? subject.evaluatedPercentage 
    : 0

  const grade = subject.savedGrade || subject.predictedGrade || 'N/A'
  const attPct = typeof subject.attendancePercentage === 'number' 
    ? subject.attendancePercentage 
    : 100

  const isAttendanceCritical = attPct < 75

  return (
    <Card className="relative overflow-hidden border bg-card/80 hover:bg-card hover:border-primary/40 transition-all duration-200 shadow-sm flex flex-col justify-between group">
      <div>
        <CardHeader className="p-4 pb-2">
          <div className="flex justify-between items-start gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-base text-foreground tracking-tight group-hover:text-primary transition-colors">
                  {subject.code}
                </span>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-bold">
                  {subject.credits} cr
                </Badge>
                {subject.category && (
                  <Badge variant="secondary" className="text-[9px] px-1.5 py-0 capitalize">
                    {subject.category}
                  </Badge>
                )}
              </div>
              <CardDescription className="text-xs line-clamp-1 mt-0.5 font-normal text-muted-foreground" title={subject.name}>
                {subject.name}
              </CardDescription>
            </div>

            {/* Expected Grade Badge & Dropdown */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Badge 
                variant="outline" 
                className="text-xs font-extrabold px-2 py-0.5 bg-primary/10 text-primary border-primary/30 shadow-xs"
              >
                Grade {grade}
              </Badge>

              <DropdownMenu>
                <DropdownMenuTrigger className="h-7 w-7 p-0 shrink-0 inline-flex items-center justify-center rounded-lg hover:bg-muted outline-none">
                  <span className="sr-only">Open menu</span>
                  <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[150px]">
                  <DropdownMenuItem>
                    <Link href={`/subjects/${subject.id}`} className="flex w-full items-center">
                      <BookOpen className="mr-2 h-3.5 w-3.5" />
                      <span>360° Hub</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Link href={`/marks`} className="flex w-full items-center">
                      <PenTool className="mr-2 h-3.5 w-3.5" />
                      <span>Enter Marks</span>
                    </Link>
                  </DropdownMenuItem>
                  {onDelete && (
                    <DropdownMenuItem 
                      className="text-destructive focus:text-destructive"
                      onClick={() => onDelete(subject.id)}
                      disabled={isDeleting === subject.id}
                    >
                      <Trash className="mr-2 h-3.5 w-3.5" />
                      <span>{isDeleting === subject.id ? 'Deleting...' : 'Delete'}</span>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-1 space-y-3">
          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-muted-foreground">Evaluated Score</span>
              <span className="font-bold text-foreground">{currentPct.toFixed(1)}%</span>
            </div>
            <Progress value={Math.min(100, currentPct)} className="h-1.5 rounded-full" />
          </div>

          {/* Attendance Safety / Faculty row */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/50 text-[11px]">
            <div className="flex items-center gap-1.5">
              {isAttendanceCritical ? (
                <span className="text-destructive font-semibold flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  {attPct.toFixed(0)}% Att.
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  {attPct.toFixed(0)}% Att.
                </span>
              )}
            </div>

            {subject.facultyName && (
              <span className="text-muted-foreground truncate max-w-[120px]" title={subject.facultyName}>
                Prof. {subject.facultyName}
              </span>
            )}
          </div>
        </CardContent>
      </div>

      {/* Action Footer */}
      <CardFooter className="p-3 pt-0 border-t border-border/40 mt-auto">
        <Link href={`/subjects/${subject.id}`} className="w-full">
          <Button size="sm" variant="outline" className="w-full text-xs h-7 font-medium hover:border-primary/40 group-hover:bg-primary/5 transition-colors">
            <span>Course Command Center</span>
            <ArrowRight className="h-3 w-3 ml-1.5 opacity-70" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
