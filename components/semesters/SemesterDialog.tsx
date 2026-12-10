'use client'

import * as React from 'react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import { CalendarBlank as CalendarIcon, CircleNotch, Plus, Sparkle } from '@phosphor-icons/react'
import { semesterSchema, type SemesterFormValues } from '@/lib/validators'
import { createSemester, updateSemester } from '@/app/(app)/semesters/actions'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'

interface SemesterDialogProps {
  semester?: any // If provided, it's edit mode
  trigger?: React.ReactElement
  onSuccess?: () => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const NAME_PRESETS = [
  'Semester 1', 'Semester 2', 'Semester 3', 'Semester 4',
  'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8',
  'Fall 2026', 'Spring 2026', 'Summer 2026'
]

export function SemesterDialog({ 
  semester, 
  trigger, 
  onSuccess, 
  open: externalOpen, 
  onOpenChange: externalOnOpenChange 
}: SemesterDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = externalOpen !== undefined
  const open = isControlled ? externalOpen : internalOpen
  const setOpen = isControlled ? externalOnOpenChange! : setInternalOpen
  
  const [isPending, setIsPending] = useState(false)
  const isEdit = !!semester

  const [{ defaultStartDate, defaultEndDate }] = useState(() => {
    const now = Date.now()
    return {
      defaultStartDate: new Date(now),
      defaultEndDate: new Date(now + 120 * 24 * 60 * 60 * 1000),
    }
  })

  const form = useForm<SemesterFormValues>({
    resolver: zodResolver(semesterSchema) as any,
    defaultValues: {
      name: semester?.name || '',
      startDate: semester ? new Date(semester.startDate) : defaultStartDate,
      endDate: semester ? new Date(semester.endDate) : defaultEndDate,
    },
  })

  async function onSubmit(data: z.infer<typeof semesterSchema>) {
    setIsPending(true)
    const formData = new FormData()
    formData.append('name', data.name)
    formData.append('startDate', data.startDate.toISOString())
    formData.append('endDate', data.endDate.toISOString())

    try {
      const res = isEdit && semester.id 
        ? await updateSemester(semester.id, formData)
        : await createSemester(formData)

      if (res?.error) {
        form.setError('root', { message: res.error })
      } else {
        setOpen(false)
        form.reset()
        if (onSuccess) onSuccess()
      }
    } catch {
      form.setError('root', { message: 'An unexpected error occurred' })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogTrigger render={trigger} />
      ) : !isControlled ? (
        <DialogTrigger render={
          <Button className="font-semibold shadow-xs">
            <Plus className="h-4 w-4 mr-1.5" />
            Add Semester
          </Button>
        } />
      ) : null}
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Academic Semester' : 'Add New Semester'}</DialogTitle>
          <DialogDescription>
            {isEdit 
              ? 'Update your semester timeline and metadata.' 
              : 'Create a new semester term to organize your courses and grades.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold">Semester Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Semester 4 (Spring 2026)" {...field} className="text-sm" />
                  </FormControl>
                  
                  {/* Preset quick selection */}
                  {!isEdit && (
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Sparkle className="size-3 text-primary" />
                        Presets:
                      </span>
                      {NAME_PRESETS.slice(0, 6).map((preset) => (
                        <Badge
                          key={preset}
                          variant="outline"
                          onClick={() => form.setValue('name', preset)}
                          className="text-[10px] px-1.5 py-0 cursor-pointer hover:bg-primary/10 hover:border-primary/30 transition-colors"
                        >
                          {preset}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-xs font-semibold">Start Date</FormLabel>
                    <Popover>
                      <PopoverTrigger render={
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal text-xs h-9",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "MMM d, yyyy")
                            ) : (
                              <span>Pick date</span>
                            )}
                            <CalendarIcon className="ml-auto h-3.5 w-3.5 opacity-50" />
                          </Button>
                        </FormControl>
                      } />
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date("1900-01-01")}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-xs font-semibold">End Date</FormLabel>
                    <Popover>
                      <PopoverTrigger render={
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal text-xs h-9",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "MMM d, yyyy")
                            ) : (
                              <span>Pick date</span>
                            )}
                            <CalendarIcon className="ml-auto h-3.5 w-3.5 opacity-50" />
                          </Button>
                        </FormControl>
                      } />
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date("1900-01-01")}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {form.formState.errors.root && (
              <p className="text-[0.8rem] font-medium text-destructive">
                {form.formState.errors.root.message}
              </p>
            )}

            <DialogFooter className="pt-2">
              <Button type="submit" disabled={isPending} className="w-full sm:w-auto font-semibold">
                {isPending && <CircleNotch className="size-4 animate-spin" />}
                {isEdit ? 'Save changes' : 'Create semester'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
