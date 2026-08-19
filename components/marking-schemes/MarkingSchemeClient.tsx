'use client'

import { useState, useMemo } from 'react'
import { ListChecks, MoreVertical, Pencil, Trash, Search, Plus, BookOpen, Layers, CheckCircle2 } from 'lucide-react'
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
  'bg-blue-500',
  'bg-violet-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-cyan-500',
  'bg-indigo-500',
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
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-3.5 rounded-xl border bg-card/60 shadow-xs">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-primary" />
          <span className="font-bold text-sm text-foreground">
            Evaluation Schemes ({schemes.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-48">
            <Search className="h-3.5 w-3.5 absolute left-2.5 top-2 text-muted-foreground" />
            <Input
              placeholder="Search scheme..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-7 text-xs pl-8"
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
        <Card className="border-dashed border-2 bg-muted/10 p-12 text-center space-y-3">
          <ListChecks className="h-10 w-10 text-muted-foreground mx-auto" />
          <CardTitle>No Marking Schemes Found</CardTitle>
          <CardDescription>
            {schemes.length === 0 
              ? "Create your first marking scheme to structure grading across course assessments." 
              : "No schemes match your search criteria."}
          </CardDescription>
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
                className="relative overflow-hidden border bg-card/80 hover:bg-card hover:border-primary/40 transition-all duration-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between space-y-0 gap-2">
                    <div>
                      <CardTitle className="text-base font-extrabold tracking-tight truncate">
                        {scheme.name}
                      </CardTitle>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-bold">
                          {comps.length} Components
                        </Badge>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          {connectedCount} Courses Attached
                        </Badge>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger className="h-8 w-8 p-0 shrink-0 inline-flex items-center justify-center rounded-lg hover:bg-muted outline-none">
                        <span className="sr-only">Open menu</span>
                        <MoreVertical className="h-4 w-4 text-muted-foreground" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[150px]">
                        <DropdownMenuItem onClick={() => setEditingScheme(scheme)}>
                          <Pencil className="mr-2 h-3.5 w-3.5" />
                          <span>Edit Scheme</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive focus:text-destructive"
                          onClick={() => handleDelete(scheme.id)}
                          disabled={isDeleting === scheme.id}
                        >
                          <Trash className="mr-2 h-3.5 w-3.5" />
                          <span>{isDeleting === scheme.id ? 'Deleting...' : 'Delete'}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardHeader>

                  <CardContent className="p-4 pt-2 space-y-3">
                    {/* Visual Multi-Color Weight Bar */}
                    <div className="space-y-1">
                      <div className="h-2 w-full flex rounded-full overflow-hidden bg-muted">
                        {comps.map((comp, idx) => (
                          <div
                            key={comp.name || idx}
                            className={`h-full ${COMPONENT_COLORS[idx % COMPONENT_COLORS.length]}`}
                            style={{ width: `${comp.weight}%` }}
                            title={`${comp.name}: ${comp.weight}%`}
                          />
                        ))}
                      </div>
                      <div className="flex justify-between text-[10px] text-muted-foreground pt-0.5">
                        <span>Distribution</span>
                        <span className="font-bold text-foreground">100% Total</span>
                      </div>
                    </div>

                    {/* Component List */}
                    <div className="space-y-1.5 pt-1">
                      {comps.map((comp, idx) => (
                        <div 
                          key={comp.name || idx} 
                          className="p-2 rounded-lg bg-muted/40 border border-border/40 flex justify-between items-center text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <div className={`h-2.5 w-2.5 rounded-full ${COMPONENT_COLORS[idx % COMPONENT_COLORS.length]} shrink-0`} />
                            <span className="font-semibold text-foreground truncate max-w-[140px]">{comp.name}</span>
                          </div>
                          <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                            <span className="font-extrabold text-foreground">{comp.weight}%</span>
                            <span className="text-[10px]">({comp.maxMarks} marks)</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </div>

                {/* Footer */}
                <CardFooter className="p-3 pt-0 border-t border-border/40 mt-auto flex justify-between items-center">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => setEditingScheme(scheme)}
                    className="w-full text-xs h-7 font-medium"
                  >
                    <Pencil className="h-3 w-3 mr-1.5" />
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
