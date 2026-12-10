'use client'

import { useState, useMemo } from 'react'
import { ListChecks, DotsThreeVertical, PencilSimple, Trash, MagnifyingGlass } from '@phosphor-icons/react'
import { MarkingSchemeDialog } from './MarkingSchemeDialog'
import { MarkingSchemeHeroBarometer } from './MarkingSchemeHeroBarometer'
import { deleteMarkingScheme } from '@/app/(app)/marking-schemes/actions'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'

interface MarkingSchemeClientProps {
  initialSchemes: any[]
}

const COMPONENT_COLORS = [
  'bg-[var(--chart-1)]',
  'bg-[var(--chart-2)]',
  'bg-[var(--chart-3)]',
  'bg-[var(--chart-4)]',
  'bg-[var(--chart-5)]',
]

export function MarkingSchemeClient({ initialSchemes }: MarkingSchemeClientProps) {
  const [schemes, setSchemes] = useState(initialSchemes)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [editingScheme, setEditingScheme] = useState<any | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this marking scheme? Any subjects mapped to this scheme will lose their evaluation structure.")) {
      return
    }
    
    setIsDeleting(id)
    try {
      const res = await deleteMarkingScheme(id)
      if (res?.success) {
        setSchemes(prev => prev.filter(s => s.id !== id))
        toast.success("Marking scheme deleted")
      } else {
        toast.error(res?.error || "Failed to delete scheme")
      }
    } finally {
      setIsDeleting(null)
    }
  }

  const filteredSchemes = useMemo(() => {
    if (!searchQuery.trim()) return schemes
    const q = searchQuery.toLowerCase()
    return schemes.filter(s => 
      s.name.toLowerCase().includes(q) ||
      (s.components || []).some((c: any) => c.name.toLowerCase().includes(q))
    )
  }, [schemes, searchQuery])

  // Summary Metrics
  const summaryMetrics = useMemo(() => {
    const totalSchemes = schemes.length
    let connectedSubjectsCount = 0
    let totalComponents = 0
    let allValid = true

    schemes.forEach(s => {
      connectedSubjectsCount += (s._count?.subjects || s.subjects?.length || 0)
      const comps = s.components || []
      totalComponents += comps.length
      const sumWeight = comps.reduce((acc: number, c: any) => acc + (c.weight || 0), 0)
      if (sumWeight !== 100) allValid = false
    })

    const avgComponentsCount = totalSchemes > 0 ? totalComponents / totalSchemes : 0

    return {
      totalSchemes,
      connectedSubjectsCount,
      avgComponentsCount,
      allValid
    }
  }, [schemes])

  return (
    <div className="space-y-6">
      {/* 1. Hero Schema Barometer */}
      <MarkingSchemeHeroBarometer
        totalSchemes={summaryMetrics.totalSchemes}
        connectedSubjectsCount={summaryMetrics.connectedSubjectsCount}
        avgComponentsCount={summaryMetrics.avgComponentsCount}
        allValid={summaryMetrics.allValid}
      />

      {/* 2. Toolbar */}
      <div className="clay-surface flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-4 rounded-3xl">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-primary" weight="duotone" />
          <span className="font-bold text-sm text-foreground tabular-nums">
            Evaluation Schemes ({schemes.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-52">
            <MagnifyingGlass className="h-4 w-4 absolute left-3 top-2.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search scheme..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 text-xs pl-9"
            />
          </div>
          <MarkingSchemeDialog onSuccess={() => window.location.reload()} />
        </div>
      </div>

      {editingScheme && (
        <MarkingSchemeDialog
          scheme={editingScheme}
          open={true}
          onOpenChange={(open) => {
            if (!open) setEditingScheme(null)
          }}
          onSuccess={() => {
            setEditingScheme(null)
            window.location.reload()
          }}
        />
      )}

      {/* 3. Scheme Cards Grid */}
      {filteredSchemes.length === 0 ? (
        <Card className="clay-surface p-12 text-center space-y-4">
          <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
            <ListChecks className="h-7 w-7" weight="duotone" />
          </div>
          <div className="space-y-1.5">
            <CardTitle className="text-xl">No Marking Schemes Found</CardTitle>
            <CardDescription className="max-w-md mx-auto">
              {schemes.length === 0
                ? 'Create your first marking scheme to structure grading across course assessments.'
                : 'No schemes match your search criteria.'}
            </CardDescription>
          </div>
          {schemes.length === 0 && (
            <div className="pt-2">
              <MarkingSchemeDialog onSuccess={() => window.location.reload()} />
            </div>
          )}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSchemes.map((scheme) => {
            const comps = (scheme.components || []) as any[]
            const connectedCount = scheme._count?.subjects || scheme.subjects?.length || 0

            return (
              <Card
                key={scheme.id}
                className="clay-surface-interactive flex flex-col justify-between"
              >
                <div>
                  <CardHeader className="p-5 pb-3 flex flex-row items-start justify-between space-y-0 gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-base font-bold tracking-tight truncate">
                        {scheme.name}
                      </CardTitle>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <Badge variant="outline" className="text-[11px] tabular-nums">
                          {comps.length} Components
                        </Badge>
                        <Badge variant="secondary" className="text-[11px] tabular-nums">
                          {connectedCount} Courses Attached
                        </Badge>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger className="h-8 w-8 p-0 shrink-0 inline-flex items-center justify-center rounded-full hover:bg-muted/80 outline-none text-muted-foreground">
                        <span className="sr-only">Open menu</span>
                        <DotsThreeVertical className="h-4 w-4" weight="bold" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[155px]">
                        <DropdownMenuItem onClick={() => setEditingScheme(scheme)} className="gap-2">
                          <PencilSimple className="h-4 w-4" />
                          <span>Edit Scheme</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive gap-2"
                          onClick={() => handleDelete(scheme.id)}
                          disabled={isDeleting === scheme.id}
                        >
                          <Trash className="h-4 w-4" />
                          <span>{isDeleting === scheme.id ? 'Deleting...' : 'Delete'}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardHeader>

                  <CardContent className="px-5 pb-4 pt-1 space-y-3.5">
                    {/* Visual Multi-Color Weight Bar */}
                    <div className="space-y-1.5">
                      <div className="h-2.5 w-full flex rounded-full overflow-hidden clay-well">
                        {comps.map((comp, idx) => (
                          <div
                            key={comp.name || idx}
                            className={`h-full ${COMPONENT_COLORS[idx % COMPONENT_COLORS.length]}`}
                            style={{ width: `${comp.weight}%` }}
                            title={`${comp.name}: ${comp.weight}%`}
                          />
                        ))}
                      </div>
                      <div className="flex justify-between text-[11px] text-muted-foreground pt-0.5">
                        <span>Distribution</span>
                        <span className="font-semibold tabular-nums text-foreground">100% Total</span>
                      </div>
                    </div>

                    {/* Component List */}
                    <div className="space-y-2 pt-1">
                      {comps.map((comp, idx) => (
                        <div
                          key={comp.name || idx}
                          className="clay-well px-3 py-2 rounded-xl flex justify-between items-center text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className={`h-2.5 w-2.5 rounded-full ${COMPONENT_COLORS[idx % COMPONENT_COLORS.length]} shrink-0`} />
                            <span className="font-medium text-foreground truncate max-w-[140px]">{comp.name}</span>
                          </div>
                          <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 shrink-0 tabular-nums">
                            <span className="font-bold text-foreground">{comp.weight}%</span>
                            <span>({comp.maxMarks}m)</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </div>

                {/* Footer */}
                <CardFooter className="px-5 py-3.5 pt-2 mt-auto">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingScheme(scheme)}
                    className="w-full text-xs gap-1.5 font-medium"
                  >
                    <PencilSimple className="h-3.5 w-3.5" />
                    Configure Scheme
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
