'use client'

import * as React from 'react'
import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Plus, Trash2, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react'
import { markingSchemeSchema, type MarkingSchemeFormValues } from '@/lib/validators'
import { createMarkingScheme, updateMarkingScheme } from '@/app/(app)/marking-schemes/actions'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'

interface MarkingSchemeDialogProps {
  scheme?: any
  trigger?: React.ReactElement
  onSuccess?: () => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const PRESETS = {
  theory: {
    name: 'Standard Theory (25-25-50)',
    components: [
      { id: '1', name: 'Continuous Assessment (CA)', weight: 25, maxMarks: 100 },
      { id: '2', name: 'Midterm Examination', weight: 25, maxMarks: 100 },
      { id: '3', name: 'End Semester Examination', weight: 50, maxMarks: 100 }
    ]
  },
  lab: {
    name: 'Practical & Lab Course',
    components: [
      { id: '1', name: 'Lab Records & Daily Experiments', weight: 40, maxMarks: 100 },
      { id: '2', name: 'Viva Voce & Quiz', weight: 20, maxMarks: 100 },
      { id: '3', name: 'Final Practical Exam', weight: 40, maxMarks: 100 }
    ]
  },
  continuous: {
    name: 'Continuous Heavy (40-30-30)',
    components: [
      { id: '1', name: 'Quizzes & Assignments', weight: 40, maxMarks: 100 },
      { id: '2', name: 'Midterm Test', weight: 30, maxMarks: 100 },
      { id: '3', name: 'Final Exam', weight: 30, maxMarks: 100 }
    ]
  },
  project: {
    name: 'Project & Capstone',
    components: [
      { id: '1', name: 'Internal Progress Review', weight: 30, maxMarks: 100 },
      { id: '2', name: 'Project Report / Thesis', weight: 30, maxMarks: 100 },
      { id: '3', name: 'Final Defense & Presentation', weight: 40, maxMarks: 100 }
    ]
  }
}

export function MarkingSchemeDialog({ 
  scheme, 
  trigger, 
  onSuccess, 
  open: externalOpen, 
  onOpenChange: externalOnOpenChange 
}: MarkingSchemeDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = externalOpen !== undefined
  const open = isControlled ? externalOpen : internalOpen
  const setOpen = isControlled ? externalOnOpenChange! : setInternalOpen

  const [isPending, setIsPending] = useState(false)
  const isEdit = !!scheme

  const form = useForm<MarkingSchemeFormValues>({
    resolver: zodResolver(markingSchemeSchema),
    defaultValues: {
      name: scheme?.name || '',
      components: scheme?.components?.length > 0 
        ? scheme.components 
        : PRESETS.theory.components,
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'components',
  })

  const watchedComponents = form.watch('components') || []
  const totalWeight = watchedComponents.reduce((sum, c) => sum + (Number(c?.weight) || 0), 0)
  const isWeightValid = totalWeight === 100

  async function onSubmit(data: MarkingSchemeFormValues) {
    if (totalWeight !== 100) {
      toast.error(`Total weight must equal 100% (currently ${totalWeight}%)`)
      return
    }

    setIsPending(true)
    const formData = new FormData()
    formData.append('data', JSON.stringify(data))

    try {
      const res = isEdit && scheme.id 
        ? await updateMarkingScheme(scheme.id, formData)
        : await createMarkingScheme(formData)

      if (res?.error) {
        form.setError('root', { message: res.error })
        toast.error(res.error)
      } else {
        setOpen(false)
        form.reset()
        toast.success(isEdit ? 'Marking scheme updated' : 'Marking scheme created')
        if (onSuccess) onSuccess()
      }
    } catch (error) {
      form.setError('root', { message: 'An unexpected error occurred' })
      toast.error('Failed to save scheme')
    } finally {
      setIsPending(false)
    }
  }

  const applyPreset = (preset: typeof PRESETS.theory) => {
    form.setValue('name', preset.name)
    form.setValue('components', preset.components.map(c => ({
      id: crypto.randomUUID(),
      name: c.name,
      weight: c.weight,
      maxMarks: c.maxMarks
    })))
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogTrigger render={trigger} />
      ) : !isControlled ? (
        <DialogTrigger render={
          <Button className="font-semibold shadow-xs">
            <Plus className="h-4 w-4 mr-1.5" />
            Create Marking Scheme
          </Button>
        } />
      ) : null}
      <DialogContent className="sm:max-w-[580px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            {isEdit ? 'Edit Marking Scheme' : 'Create Marking Scheme'}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Define continuous assessment components and final exam weights.
          </DialogDescription>
        </DialogHeader>
        
        {/* Preset Chips */}
        {!isEdit && (
          <div className="space-y-1.5 p-3 rounded-lg border bg-muted/20">
            <span className="text-[11px] text-muted-foreground font-semibold flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-primary" />
              1-Click Grading Presets:
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              <Badge
                variant="outline"
                onClick={() => applyPreset(PRESETS.theory)}
                className="text-[10px] px-2 py-0.5 cursor-pointer hover:bg-primary/10 hover:border-primary/40 transition-colors"
              >
                Theory (25-25-50)
              </Badge>
              <Badge
                variant="outline"
                onClick={() => applyPreset(PRESETS.lab)}
                className="text-[10px] px-2 py-0.5 cursor-pointer hover:bg-primary/10 hover:border-primary/40 transition-colors"
              >
                Lab & Practical (40-20-40)
              </Badge>
              <Badge
                variant="outline"
                onClick={() => applyPreset(PRESETS.continuous)}
                className="text-[10px] px-2 py-0.5 cursor-pointer hover:bg-primary/10 hover:border-primary/40 transition-colors"
              >
                Continuous Heavy
              </Badge>
              <Badge
                variant="outline"
                onClick={() => applyPreset(PRESETS.project)}
                className="text-[10px] px-2 py-0.5 cursor-pointer hover:bg-primary/10 hover:border-primary/40 transition-colors"
              >
                Project / Capstone
              </Badge>
            </div>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Scheme Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Standard Theory (30-50-20)" {...field} className="text-xs h-8" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Weight Integrity Gauge */}
            <div className={`p-3 rounded-lg border space-y-1.5 ${
              isWeightValid 
                ? 'bg-emerald-500/5 border-emerald-500/20' 
                : 'bg-destructive/5 border-destructive/20'
            }`}>
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  {isWeightValid ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                  )}
                  Total Allocated Weight:
                </span>
                <span className={`font-extrabold text-sm ${
                  isWeightValid ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'
                }`}>
                  {totalWeight}% / 100%
                </span>
              </div>
              <Progress value={Math.min(100, totalWeight)} className="h-1.5 rounded-full" />
            </div>

            {/* Component Rows */}
            <div className="space-y-2.5">
              <FormLabel className="text-xs font-semibold">Assessment Components</FormLabel>

              {fields.map((field, index) => (
                <div key={field.id} className="p-3 rounded-lg border bg-card/60 flex items-center gap-2 shadow-2xs">
                  <FormField
                    control={form.control}
                    name={`components.${index}.name`}
                    render={({ field: inputField }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder="Component Name (e.g. Midterm)" {...inputField} className="text-xs h-8" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`components.${index}.weight`}
                    render={({ field: inputField }) => (
                      <FormItem className="w-24">
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="Weight %"
                            className="text-xs h-8"
                            {...inputField} 
                            onChange={e => inputField.onChange(parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`components.${index}.maxMarks`}
                    render={({ field: inputField }) => (
                      <FormItem className="w-24">
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="Max"
                            className="text-xs h-8"
                            {...inputField} 
                            onChange={e => inputField.onChange(parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm"
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive shrink-0"
                    onClick={() => remove(index)}
                    disabled={fields.length <= 1}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
              
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full text-xs h-8 font-semibold shadow-xs"
                onClick={() => append({ id: crypto.randomUUID(), name: '', weight: 0, maxMarks: 100 })}
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Assessment Component
              </Button>
            </div>

            {form.formState.errors.root && (
              <p className="text-[0.8rem] font-medium text-destructive">
                {form.formState.errors.root.message}
              </p>
            )}

            <DialogFooter className="pt-2">
              <Button type="submit" disabled={isPending || !isWeightValid} className="w-full sm:w-auto font-semibold">
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEdit ? 'Save Scheme Changes' : 'Create Marking Scheme'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
