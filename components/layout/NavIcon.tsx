'use client';

import type { ComponentType } from 'react';
import type { IconProps } from '@phosphor-icons/react';
import {
  BookOpen,
  Books,
  Briefcase,
  Calculator,
  CalendarCheck,
  Export,
  GraduationCap,
  Heartbeat,
  ListChecks,
  MagnifyingGlass,
  NotePencil,
  PenNib,
  Robot,
  Scales,
  Scan,
  Sliders,
  SlidersHorizontal,
  Sparkle,
  SquaresFour,
  Target,
  Trophy,
  UserCircle,
} from '@phosphor-icons/react';
import type { NavIconKey } from '@/lib/design/navigation';

const ICON_MAP: Record<NavIconKey, ComponentType<IconProps>> = {
  dashboard: SquaresFour,
  health: Heartbeat,
  compare: Scales,
  semesters: Books,
  subjects: BookOpen,
  marks: PenNib,
  attendance: CalendarCheck,
  notes: NotePencil,
  predictions: Sparkle,
  target: Target,
  strategy: Sliders,
  calculator: Calculator,
  chat: Robot,
  scanner: Scan,
  transcript: GraduationCap,
  pyq: MagnifyingGlass,
  schemes: ListChecks,
  scales: SlidersHorizontal,
  career: Briefcase,
  achievements: Trophy,
  export: Export,
  profile: UserCircle,
};

export function NavIcon({
  iconKey,
  active = false,
  className,
}: {
  iconKey: NavIconKey;
  active?: boolean;
  className?: string;
}) {
  const IconComponent = ICON_MAP[iconKey] ?? SquaresFour;
  return (
    <IconComponent
      weight={active ? 'duotone' : 'regular'}
      className={className}
      aria-hidden="true"
    />
  );
}
