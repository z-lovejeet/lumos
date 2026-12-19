'use server'

import { revalidatePath } from 'next/cache'
import { createClient, getAuthUser } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { invalidateAcademicAction } from '@/lib/data/academic'
import { gradeScaleSchema } from '@/lib/validators'
import { z } from 'zod'

export async function getGradeScales() {
  const user = await getAuthUser()
  
  if (!user) {
    throw new Error('Unauthorized')
  }

  const scales = await prisma.gradeScale.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' }
  })

  return { scales }
}

export async function createGradeScale(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('Unauthorized')
  }

  try {
    const rawDataStr = formData.get('data') as string
    if (!rawDataStr) throw new Error('Missing data')
    
    const rawData = JSON.parse(rawDataStr)
    const validatedData = gradeScaleSchema.parse(rawData)

    const newScale = await prisma.gradeScale.create({
      data: {
        userId: user.id,
        name: validatedData.name,
        grades: validatedData.ranges
      }
    })

    invalidateAcademicAction(user.id)
    revalidatePath('/grade-scales')
    return { success: true, scale: newScale }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: 'Failed to create grade scale' }
  }
}

export async function updateGradeScale(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('Unauthorized')
  }

  try {
    const rawDataStr = formData.get('data') as string
    if (!rawDataStr) throw new Error('Missing data')
      
    const rawData = JSON.parse(rawDataStr)
    const validatedData = gradeScaleSchema.parse(rawData)

    const existing = await prisma.gradeScale.findUnique({ where: { id } })
    if (!existing || existing.userId !== user.id) {
      return { success: false, error: 'Scale not found or unauthorized' }
    }

    const updated = await prisma.gradeScale.update({
      where: { id },
      data: {
        name: validatedData.name,
        grades: validatedData.ranges
      }
    })

    invalidateAcademicAction(user.id)
    revalidatePath('/grade-scales')
    return { success: true, scale: updated }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: 'Failed to update grade scale' }
  }
}

export async function deleteGradeScale(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('Unauthorized')
  }

  try {
    const existing = await prisma.gradeScale.findUnique({ where: { id } })
    if (!existing || existing.userId !== user.id) {
      return { success: false, error: 'Scale not found or unauthorized' }
    }

    await prisma.gradeScale.delete({ where: { id } })

    invalidateAcademicAction(user.id)
    revalidatePath('/grade-scales')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'Failed to delete grade scale' }
  }
}
