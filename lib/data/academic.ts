import { cache } from 'react';
import { unstable_cache, revalidateTag, updateTag } from 'next/cache';
import prisma from '@/lib/prisma';
import defaultGradeScale from '@/data/default-grade-scale.json';
import { GradeRange } from '@/lib/calculations/sgpa';
import { BaselineMetrics } from '@/lib/calculations/cgpa';

export interface RawGradeEntry {
  grade: string;
  minPercent: number;
  point: number;
}

export interface BaselineSettings {
  savedCGPA: number | null;
  savedSGPA: number | null;
  baselineCGPA: number | null;
  baselineCredits: number | null;
  targetSGPA: number;
  targetCGPA: number;
}

const CACHE_TTL_SECONDS = 60;

export function academicTag(userId: string) {
  return `academic:${userId}`;
}

/**
 * Use inside Server Actions for immediate read-your-own-writes invalidation.
 */
export function invalidateAcademicAction(userId: string) {
  updateTag(academicTag(userId));
}

/**
 * Use inside API Route Handlers to purge cached academic snapshots immediately.
 */
export function invalidateAcademicApi(userId: string) {
  revalidateTag(academicTag(userId), { expire: 0 });
}

export function normalizeGradeScale(raw: unknown): {
  rawGradeScale: RawGradeEntry[];
  gradeScale: GradeRange[];
} {
  const rawGradeScale = Array.isArray(raw)
    ? (raw as RawGradeEntry[])
    : (defaultGradeScale as RawGradeEntry[]);

  const gradeScale: GradeRange[] = rawGradeScale.map((g) => ({
    grade: g.grade,
    minPercentage: g.minPercent,
    maxPercentage: 100,
    gpaValue: g.point,
  }));

  gradeScale.sort((a, b) => b.minPercentage - a.minPercentage);
  for (let i = 1; i < gradeScale.length; i++) {
    gradeScale[i].maxPercentage = gradeScale[i - 1].minPercentage - 0.01;
  }
  if (gradeScale.length > 0) {
    gradeScale[0].maxPercentage = 100;
  }

  return { rawGradeScale, gradeScale };
}

export function parseBaselineSettings(settings: unknown): {
  userSettings: Record<string, unknown>;
  baselineSettings: BaselineSettings;
  baseline: BaselineMetrics | null;
} {
  const userSettings =
    settings && typeof settings === 'object' ? (settings as Record<string, unknown>) : {};

  const baselineSettings: BaselineSettings = {
    savedCGPA:
      userSettings.savedCGPA !== undefined && userSettings.savedCGPA !== null
        ? Number(userSettings.savedCGPA)
        : null,
    savedSGPA:
      userSettings.savedSGPA !== undefined && userSettings.savedSGPA !== null
        ? Number(userSettings.savedSGPA)
        : null,
    baselineCGPA: userSettings.baselineCGPA ? Number(userSettings.baselineCGPA) : null,
    baselineCredits: userSettings.baselineCredits ? Number(userSettings.baselineCredits) : null,
    targetSGPA: userSettings.targetSGPA ? Number(userSettings.targetSGPA) : 8.5,
    targetCGPA: userSettings.targetCGPA ? Number(userSettings.targetCGPA) : 8.5,
  };

  const baseline: BaselineMetrics | null =
    baselineSettings.baselineCredits && baselineSettings.baselineCGPA
      ? {
          cgpa: baselineSettings.baselineCGPA,
          credits: baselineSettings.baselineCredits,
        }
      : null;

  return { userSettings, baselineSettings, baseline };
}

function toDateOrNull(v: unknown): Date | null {
  if (!v) return null;
  return v instanceof Date ? v : new Date(String(v));
}

function toDate(v: unknown): Date {
  return v instanceof Date ? v : new Date(String(v));
}

function hydrateSemesterDates<T extends Record<string, unknown>>(semesters: T[]): T[] {
  return semesters.map((sem) => {
    const subjects = Array.isArray(sem.subjects)
      ? sem.subjects.map((sub: Record<string, unknown>) => ({
          ...sub,
          createdAt: toDate(sub.createdAt),
          marks: Array.isArray(sub.marks)
            ? sub.marks.map((m: Record<string, unknown>) => ({
                ...m,
                examDate: toDateOrNull(m.examDate),
                createdAt: toDate(m.createdAt),
              }))
            : sub.marks,
          attendance: Array.isArray(sub.attendance)
            ? sub.attendance.map((a: Record<string, unknown>) => ({
                ...a,
                classDate: toDate(a.classDate),
                createdAt: toDate(a.createdAt),
              }))
            : sub.attendance,
          markingScheme:
            sub.markingScheme && typeof sub.markingScheme === 'object'
              ? {
                  ...(sub.markingScheme as Record<string, unknown>),
                  createdAt: toDate((sub.markingScheme as Record<string, unknown>).createdAt),
                }
              : sub.markingScheme,
        }))
      : sem.subjects;

    return {
      ...sem,
      startDate: toDateOrNull(sem.startDate),
      endDate: toDateOrNull(sem.endDate),
      createdAt: toDate(sem.createdAt),
      subjects,
    };
  });
}

async function fetchGradeScaleAndSettingsRaw(userId: string) {
  const [gradeScaleRecord, dbUser] = await Promise.all([
    prisma.gradeScale.findFirst({
      where: { userId, isActive: true },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      select: { settings: true },
    }),
  ]);
  return { gradeScaleRecord, settings: dbUser?.settings ?? {} };
}

export const getGradeScaleAndSettings = cache(async (userId: string) => {
  const cachedFetch = unstable_cache(
    () => fetchGradeScaleAndSettingsRaw(userId),
    ['grade-scale-settings', userId],
    { tags: [academicTag(userId)], revalidate: CACHE_TTL_SECONDS }
  );
  const { gradeScaleRecord, settings } = await cachedFetch();
  const { rawGradeScale, gradeScale } = normalizeGradeScale(gradeScaleRecord?.grades);
  const { userSettings, baselineSettings, baseline } = parseBaselineSettings(settings);

  return {
    gradeScaleRecord,
    rawGradeScale,
    gradeScale,
    userSettings,
    baselineSettings,
    baseline,
  };
});

async function fetchSemestersWithMarksRaw(userId: string) {
  return prisma.semester.findMany({
    where: { userId },
    include: {
      subjects: {
        include: {
          marks: true,
          markingScheme: true,
        },
        orderBy: { code: 'asc' },
      },
    },
    orderBy: { number: 'asc' },
  });
}

export const getSemestersWithMarks = cache(async (userId: string) => {
  const cachedFetch = unstable_cache(
    () => fetchSemestersWithMarksRaw(userId),
    ['semesters-marks', userId],
    { tags: [academicTag(userId)], revalidate: CACHE_TTL_SECONDS }
  );
  const rows = await cachedFetch();
  return hydrateSemesterDates(rows as unknown as Record<string, unknown>[]) as unknown as Awaited<
    ReturnType<typeof fetchSemestersWithMarksRaw>
  >;
});

async function fetchSemestersWithAttendanceRaw(userId: string) {
  return prisma.semester.findMany({
    where: { userId },
    include: {
      subjects: {
        include: {
          attendance: true,
        },
        orderBy: { code: 'asc' },
      },
    },
    orderBy: { number: 'asc' },
  });
}

export const getSemestersWithAttendance = cache(async (userId: string) => {
  const cachedFetch = unstable_cache(
    () => fetchSemestersWithAttendanceRaw(userId),
    ['semesters-attendance', userId],
    { tags: [academicTag(userId)], revalidate: CACHE_TTL_SECONDS }
  );
  const rows = await cachedFetch();
  return hydrateSemesterDates(rows as unknown as Record<string, unknown>[]) as unknown as Awaited<
    ReturnType<typeof fetchSemestersWithAttendanceRaw>
  >;
});

async function fetchSemestersFullRaw(userId: string) {
  return prisma.semester.findMany({
    where: { userId },
    include: {
      subjects: {
        include: {
          marks: true,
          markingScheme: true,
          attendance: true,
        },
        orderBy: { code: 'asc' },
      },
    },
    orderBy: { number: 'asc' },
  });
}

export const getSemestersFull = cache(async (userId: string) => {
  const cachedFetch = unstable_cache(
    () => fetchSemestersFullRaw(userId),
    ['semesters-full', userId],
    { tags: [academicTag(userId)], revalidate: CACHE_TTL_SECONDS }
  );
  const rows = await cachedFetch();
  return hydrateSemesterDates(rows as unknown as Record<string, unknown>[]) as unknown as Awaited<
    ReturnType<typeof fetchSemestersFullRaw>
  >;
});
