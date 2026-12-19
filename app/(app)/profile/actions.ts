'use server';

import { createClient } from '@/lib/supabase/server';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { invalidateAcademicAction } from '@/lib/data/academic';
import { z } from 'zod';

const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name is too long').optional().or(z.literal('')),
  university: z.string().max(100, 'University name is too long').optional().or(z.literal('')),
  major: z.string().max(100, 'Major name is too long').optional().or(z.literal('')),
  graduationYear: z.coerce.number().min(2000, 'Invalid year').max(2100, 'Invalid year').optional().or(z.literal('')).transform(v => v === '' ? null : Number(v)),
  bio: z.string().max(500, 'Bio is too long').optional().or(z.literal('')),
});

export async function updateProfile(formData: FormData) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return { error: 'Unauthorized. Please log in.' };
    }

    const rawData = {
      name: formData.get('name'),
      university: formData.get('university'),
      major: formData.get('major'),
      graduationYear: formData.get('graduationYear'),
      bio: formData.get('bio'),
    };

    const validatedData = updateProfileSchema.safeParse(rawData);

    if (!validatedData.success) {
      return { error: validatedData.error.issues[0].message };
    }

    const dataToUpdate: any = {
      ...(validatedData.data.name ? { name: validatedData.data.name } : {}),
      university: validatedData.data.university || null,
      major: validatedData.data.major || null,
      graduationYear: validatedData.data.graduationYear || null,
      bio: validatedData.data.bio || null,
    };

    const dbUser = await prisma.user.findFirst({
      where: {
        OR: [
          { id: user.id },
          ...(user.email ? [{ email: user.email }] : [])
        ]
      },
      select: { id: true }
    });

    if (!dbUser) {
      return { error: 'User not found in database.' };
    }

    await prisma.user.update({
      where: { id: dbUser.id },
      data: dataToUpdate,
    });

    revalidatePath('/profile');
    revalidatePath('/dashboard');
    invalidateAcademicAction(user.id);
    return { success: true };
  } catch (error: any) {
    console.error('Failed to update profile:', error);
    return { error: error?.message || 'Failed to update profile. Please try again.' };
  }
}

/**
 * Updates or clears a single subject's manual grade override (e.g. 'A+', 'B', or null for Auto).
 */
export async function updateSubjectSavedGrade(subjectId: string, grade: string | null) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: 'Unauthorized. Please log in.' };
    }

    const dbUser = await prisma.user.findFirst({
      where: {
        OR: [
          { id: user.id },
          ...(user.email ? [{ email: user.email }] : [])
        ]
      },
      select: { id: true }
    });

    if (!dbUser) {
      return { error: 'User not found' };
    }

    const normalizedGrade = grade === 'auto' || !grade ? null : grade;

    // Secure update checking subject ownership
    await prisma.subject.updateMany({
      where: { id: subjectId, userId: dbUser.id },
      data: { savedGrade: normalizedGrade }
    });

    revalidatePath('/dashboard');
    revalidatePath('/calculator');
    revalidatePath('/health');
    revalidatePath('/compare');
    revalidatePath('/marks');
    invalidateAcademicAction(user.id);
    return { success: true, savedGrade: normalizedGrade };
  } catch (error: any) {
    console.error('Failed to update subject grade override:', error);
    return { error: error?.message || 'Failed to update grade override.' };
  }
}

/**
 * Batch updates manual grade overrides for multiple subjects at once.
 */
export async function batchUpdateSubjectGrades(overrides: Record<string, string | null>) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: 'Unauthorized. Please log in.' };
    }

    const dbUser = await prisma.user.findFirst({
      where: {
        OR: [
          { id: user.id },
          ...(user.email ? [{ email: user.email }] : [])
        ]
      },
      select: { id: true }
    });

    if (!dbUser) {
      return { error: 'User not found' };
    }

    const entries = Object.entries(overrides);
    if (entries.length === 0) {
      return { success: true };
    }

    const promises = entries.map(([subjectId, grade]) => {
      const normalizedGrade = grade === 'auto' || !grade ? null : grade;
      return prisma.subject.updateMany({
        where: { id: subjectId, userId: dbUser.id },
        data: { savedGrade: normalizedGrade }
      });
    });

    await Promise.all(promises);

    revalidatePath('/dashboard');
    revalidatePath('/calculator');
    revalidatePath('/health');
    revalidatePath('/compare');
    revalidatePath('/marks');
    invalidateAcademicAction(user.id);
    return { success: true };
  } catch (error: any) {
    console.error('Failed to batch update subject grades:', error);
    return { error: error?.message || 'Failed to update grades.' };
  }
}

/**
 * Updates academic target and prior baseline credits / CGPA in user settings.
 */
export async function updateAcademicBaseline(data: {
  baselineCGPA?: number | null;
  baselineCredits?: number | null;
  targetSGPA?: number | null;
  targetCGPA?: number | null;
}) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: 'Unauthorized. Please log in.' };
    }

    const dbUser = await prisma.user.findFirst({
      where: {
        OR: [
          { id: user.id },
          ...(user.email ? [{ email: user.email }] : [])
        ]
      },
      select: { id: true, settings: true }
    });

    if (!dbUser) return { error: 'User not found' };

    const currentSettings = typeof dbUser?.settings === 'object' && dbUser.settings !== null 
      ? (dbUser.settings as Record<string, any>) 
      : {};

    const updatedSettings = {
      ...currentSettings,
      ...(data.baselineCGPA !== undefined ? { baselineCGPA: data.baselineCGPA } : {}),
      ...(data.baselineCredits !== undefined ? { baselineCredits: data.baselineCredits } : {}),
      ...(data.targetSGPA !== undefined ? { targetSGPA: data.targetSGPA } : {}),
      ...(data.targetCGPA !== undefined ? { targetCGPA: data.targetCGPA } : {})
    };

    await prisma.user.update({
      where: { id: dbUser.id },
      data: { settings: updatedSettings }
    });

    revalidatePath('/dashboard');
    revalidatePath('/calculator');
    revalidatePath('/health');
    revalidatePath('/profile');
    invalidateAcademicAction(user.id);
    return { success: true };
  } catch (error: any) {
    console.error('Failed to update academic baseline:', error);
    return { error: error?.message || 'Failed to update settings.' };
  }
}

export async function saveCGPA(cgpa: number) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: 'Unauthorized. Please log in.' };
    }

    const dbUser = await prisma.user.findFirst({
      where: {
        OR: [
          { id: user.id },
          ...(user.email ? [{ email: user.email }] : [])
        ]
      },
      select: { id: true, settings: true }
    });

    if (!dbUser) return { error: 'User not found' };

    const settings = typeof dbUser.settings === 'object' && dbUser.settings !== null 
      ? dbUser.settings 
      : {};

    await prisma.user.update({
      where: { id: dbUser.id },
      data: {
        settings: {
          ...(settings as any),
          savedCGPA: cgpa
        }
      }
    });

    revalidatePath('/calculator');
    revalidatePath('/profile');
    revalidatePath('/dashboard');
    invalidateAcademicAction(user.id);
    return { success: true };
  } catch (error: any) {
    console.error('Failed to save CGPA:', error);
    return { error: error?.message || 'Failed to save CGPA. Please try again.' };
  }
}

export async function saveSGPA(sgpa: number, manualOverrides?: Record<string, string>) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: 'Unauthorized. Please log in.' };
    }

    const dbUser = await prisma.user.findFirst({
      where: {
        OR: [
          { id: user.id },
          ...(user.email ? [{ email: user.email }] : [])
        ]
      },
      select: { id: true, settings: true }
    });

    if (dbUser) {
      const settings = typeof dbUser.settings === 'object' && dbUser.settings !== null 
        ? dbUser.settings 
        : {};

      await prisma.user.update({
        where: { id: dbUser.id },
        data: {
          settings: {
            ...(settings as any),
            savedSGPA: sgpa
          }
        }
      });

      if (manualOverrides && Object.keys(manualOverrides).length > 0) {
        const updatePromises = Object.entries(manualOverrides).map(([subjectId, grade]) => {
          const normalizedGrade = grade === 'auto' || !grade ? null : grade;
          return prisma.subject.updateMany({
            where: { id: subjectId, userId: dbUser.id },
            data: { savedGrade: normalizedGrade }
          });
        });
        await Promise.all(updatePromises);
      }
    }

    revalidatePath('/calculator');
    revalidatePath('/profile');
    revalidatePath('/dashboard');
    invalidateAcademicAction(user.id);
    return { success: true };
  } catch (error: any) {
    console.error('Failed to save SGPA:', error);
    return { error: error?.message || 'Failed to save SGPA. Please try again.' };
  }
}
