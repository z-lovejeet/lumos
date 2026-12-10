'use client'

import { useState } from 'react'
import { Scales, DotsThreeVertical, PencilSimple, Trash } from '@phosphor-icons/react'
import { GradeScaleDialog } from './GradeScaleDialog'
import { deleteGradeScale } from '@/app/(app)/grade-scales/actions'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface GradeScaleClientProps {
  initialScales: any[]
}

export function GradeScaleClient({ initialScales }: GradeScaleClientProps) {
  const [scales, setScales] = useState(initialScales)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this grade scale?")) {
      return
    }

    setIsDeleting(id)
    try {
      await deleteGradeScale(id)
      setScales(prev => prev.filter(s => s.id !== id))
    } finally {
      setIsDeleting(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <GradeScaleDialog onSuccess={() => window.location.reload()} />
      </div>

      {scales.length === 0 ? (
        <Card className="clay-surface p-12 text-center space-y-4">
          <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
            <Scales className="h-7 w-7" weight="duotone" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-lg font-semibold">No grade scales</h3>
            <p className="text-sm text-muted-foreground">
              Create a grade scale to define how percentages map to grades (for example, A = 90 to 100%).
            </p>
          </div>
          <div>
            <GradeScaleDialog onSuccess={() => window.location.reload()} />
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {scales.map((scale) => (
            <Card key={scale.id} className="clay-surface-interactive">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle className="text-lg font-bold truncate pr-2">
                  {scale.name}
                </CardTitle>
                <DropdownMenu>
                  <DropdownMenuTrigger render={
                    <Button variant="ghost" className="h-8 w-8 p-0 text-muted-foreground">
                      <span className="sr-only">Open menu</span>
                      <DotsThreeVertical className="h-4 w-4" weight="bold" />
                    </Button>
                  } />
                  <DropdownMenuContent align="end">
                    <GradeScaleDialog
                      scale={scale}
                      trigger={
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="gap-2">
                          <PencilSimple className="h-4 w-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                      }
                      onSuccess={() => window.location.reload()}
                    />
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive gap-2"
                      onClick={() => handleDelete(scale.id)}
                      disabled={isDeleting === scale.id}
                    >
                      <Trash className="h-4 w-4" />
                      <span>{isDeleting === scale.id ? 'Deleting...' : 'Delete'}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent>
                <div className="clay-well rounded-2xl overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-border/60 text-muted-foreground text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="px-3.5 py-2.5 font-semibold">Grade</th>
                        <th className="px-3.5 py-2.5 font-semibold">Range (%)</th>
                        <th className="px-3.5 py-2.5 font-semibold">GPA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {scale.grades.map((range: any) => (
                        <tr key={range.id || range.grade} className="hover:bg-card/60 transition-colors">
                          <td className="px-3.5 py-2 font-bold">{range.grade}</td>
                          <td className="px-3.5 py-2 tabular-nums">{range.minPercentage} - {range.maxPercentage}</td>
                          <td className="px-3.5 py-2 tabular-nums text-muted-foreground">{range.gpaValue}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
