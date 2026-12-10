'use client'

import * as React from 'react'
import { useState, useMemo } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { CircleNotch, PenNib, Sparkle } from '@phosphor-icons/react'
import { upsertMarks } from '@/app/(app)/marks/actions'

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
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'

interface MarksDialogProps {
  subject: any
  trigger?: React.ReactElement
  onSuccess?: () => void
}

const marksFormSchema = z.object({
  marks: z.array(z.object({
    componentName: z.string(),
    maxMarks: z.number(),
    obtainedMarks: z.number().nullable(),
    examDate: z.string().optional()
  }))
})

type MarksFormValues = z.infer<typeof marksFormSchema>

export function MarksDialog({ subject, trigger, onSuccess }: MarksDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  const schemeComponents = useMemo(
    () => subject.markingScheme?.components || [],
    [subject.markingScheme?.components]
  )
  
  const defaultMarks = useMemo(() => {
    return schemeComponents.map((comp: any) => {
      const existingMark = subject.marks?.find((m: any) => m.componentName === comp.name)
      return {
        componentName: comp.name,
        maxMarks: comp.maxMarks || 100,
        obtainedMarks: existingMark?.obtainedMarks ?? null,
        examDate: existingMark?.examDate ? new Date(existingMark.examDate).toISOString().split('T')[0] : ''
      }
    })
  }, [schemeComponents, subject.marks])

  const form = useForm<MarksFormValues>({
    resolver: zodResolver(marksFormSchema),
    defaultValues: {
      marks: defaultMarks
    },
  })

  const { fields } = useFieldArray({
    control: form.control,
    name: 'marks',
  })

  const watchMarks = form.watch('marks')

  // Live preview percentage
  const previewPercentage = useMemo(() => {
    let earnedWeighted = 0
    let evaluatedWeight = 0

    schemeComponents.forEach((comp: any) => {
      const currentMark = watchMarks.find(m => m.componentName === comp.name)
      if (currentMark && currentMark.obtainedMarks !== null && !isNaN(currentMark.obtainedMarks)) {
        const ratio = currentMark.obtainedMarks / (comp.maxMarks || 100)
        earnedWeighted += ratio * comp.weight
        evaluatedWeight += comp.weight
      }
    })

    return {
      percentage: evaluatedWeight > 0 ? (earnedWeighted / evaluatedWeight) * 100 : 0,
      evaluatedWeight,
      totalEarned: earnedWeighted
    }
  }, [watchMarks, schemeComponents])

  async function onSubmit(data: MarksFormValues) {
    setIsPending(true)
    
    const cleanData = data.marks.map(m => ({
      ...m,
      obtainedMarks: isNaN(m.obtainedMarks as any) || m.obtainedMarks === null ? null : Number(m.obtainedMarks),
      examDate: m.examDate || null
    }))

    try {
      const res = await upsertMarks(subject.id, cleanData)

      if (res?.error) {
        form.setError('root', { message: res.error })
        toast.error(res.error)
      } else {
        setOpen(false)
        toast.success(`Marks saved for ${subject.code}`)
        if (onSuccess) onSuccess()
      }
    } catch {
      form.setError('root', { message: 'An unexpected error occurred' })
      toast.error('Failed to save marks')
    } finally {
      setIsPending(false)
    }
  }

  React.useEffect(() => {
    if (open) {
      form.reset({ marks: defaultMarks })
    }
  }, [open, defaultMarks, form])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger || (
        <Button size="sm" variant="outline" className="w-full text-xs gap-1.5 font-medium">
          <PenNib className="h-3.5 w-3.5" />
          Enter Marks
        </Button>
      )} />
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle className="text-lg font-bold">
              {subject.code}: Marks Entry
            </DialogTitle>
            <Badge variant="outline" className="text-[10px] font-semibold tabular-nums">
              {subject.credits} Credits
            </Badge>
          </div>
          <DialogDescription className="text-xs">
            {subject.markingScheme
              ? `Scheme: ${subject.markingScheme.name}`
              : 'No marking scheme attached.'}
          </DialogDescription>
        </DialogHeader>

        {!subject.markingScheme || schemeComponents.length === 0 ? (
          <div className="clay-well rounded-2xl py-8 px-4 text-center text-xs text-muted-foreground space-y-2">
            <p>Please attach a Marking Scheme to this course before logging marks.</p>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Live Preview Header */}
              <div className="clay-well p-3.5 rounded-2xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-foreground flex items-center gap-1.5">
                    <Sparkle className="h-3.5 w-3.5 text-primary" weight="duotone" />
                    Live Evaluated Score:
                  </span>
                  <span className="font-bold text-primary text-sm tabular-nums">
                    {previewPercentage.percentage.toFixed(1)}%
                    <span className="text-[11px] font-normal text-muted-foreground ml-1">
                      ({previewPercentage.totalEarned.toFixed(1)} / {previewPercentage.evaluatedWeight}% weight)
                    </span>
                  </span>
                </div>
                <Progress value={previewPercentage.evaluatedWeight} className="h-2 rounded-full" />
              </div>

              {/* Assessment Rows */}
              <div className="space-y-2.5">
                {fields.map((field, index) => {
                  const compConfig = schemeComponents.find((c: any) => c.name === field.componentName)
                  const weight = compConfig?.weight || 0

                  return (
                    <div key={field.id} className="clay-well p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-xs text-foreground truncate">
                          {field.componentName}
                        </div>
                        <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 tabular-nums">
                          <span>Weight: <strong>{weight}%</strong></span>
                          <span>·</span>
                          <span>Max: <strong>{field.maxMarks} marks</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <FormField
                          control={form.control}
                          name={`marks.${index}.obtainedMarks`}
                          render={({ field: inputField }) => (
                            <FormItem className="w-24">
                              <FormControl>
                                <Input
                                  type="number"
                                  step="0.5"
                                  placeholder="Score"
                                  className="text-xs h-9 tabular-nums"
                                  value={inputField.value ?? ''}
                                  onChange={e => {
                                    const val = e.target.value === '' ? null : parseFloat(e.target.value)
                                    inputField.onChange(val)
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`marks.${index}.examDate`}
                          render={({ field: inputField }) => (
                            <FormItem className="w-34">
                              <FormControl>
                                <Input
                                  type="date"
                                  className="text-xs h-9"
                                  {...inputField}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>

              {form.formState.errors.root && (
                <p className="text-[0.8rem] font-medium text-destructive">
                  {form.formState.errors.root.message}
                </p>
              )}

              <DialogFooter className="pt-2">
                <Button type="submit" disabled={isPending} className="w-full sm:w-auto font-semibold">
                  {isPending && <CircleNotch className="mr-2 h-4 w-4 animate-spin" />}
                  Save Assessment Marks
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
