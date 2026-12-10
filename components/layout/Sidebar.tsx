'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CaretDown, GraduationCap } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { NAV_GROUPS } from '@/lib/design/navigation';
import { claySpring } from '@/lib/animations/variants';
import { NavIcon } from './NavIcon';
import { QuickJumpPalette } from './QuickJumpPalette';

export function Sidebar() {
  const pathname = usePathname();
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  return (
    <aside className="hidden md:flex md:fixed md:inset-y-0 md:left-0 md:w-64 lg:w-72 flex-col border-r border-sidebar-border bg-sidebar h-[100dvh] z-40">
      {/* Brand Seal */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border/80 shrink-0">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 font-bold text-lg tracking-tight text-sidebar-foreground group"
        >
          <span className="clay-surface flex size-9 items-center justify-center rounded-xl text-primary transition-transform group-hover:scale-105">
            <GraduationCap weight="duotone" className="size-5" />
          </span>
          <div className="flex flex-col leading-none">
            <span>Lumos</span>
            <span className="text-[11px] font-medium text-muted-foreground mt-0.5">
              Academic Studio
            </span>
          </div>
        </Link>
      </div>

      {/* Quick Jump Search Trigger */}
      <div className="px-4 pt-4 pb-2 shrink-0">
        <QuickJumpPalette compact />
      </div>

      {/* Grouped Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        {NAV_GROUPS.map((group) => {
          const isCollapsed = Boolean(collapsedGroups[group.id]);
          return (
            <div key={group.id} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className="flex w-full items-center justify-between px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors rounded-lg"
                aria-expanded={!isCollapsed}
              >
                <span>{group.label}</span>
                <CaretDown
                  className={cn(
                    'size-3.5 transition-transform duration-200',
                    isCollapsed && '-rotate-90'
                  )}
                />
              </button>

              {!isCollapsed && (
                <nav className="space-y-0.5" aria-label={group.label}>
                  {group.items.map((item) => {
                    const prefixes = item.matchPrefixes ?? [item.href];
                    const isActive = prefixes.some(
                      (prefix) =>
                        pathname === prefix || pathname?.startsWith(`${prefix}/`)
                    );

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
                          isActive
                            ? 'text-accent-foreground font-semibold'
                            : 'text-muted-foreground font-medium hover:text-foreground hover:bg-sidebar-accent/60'
                        )}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="sidebar-nav-pill"
                            className="clay-surface absolute inset-0 rounded-xl bg-card border-primary/25"
                            transition={claySpring}
                          />
                        )}
                        <NavIcon
                          iconKey={item.iconKey}
                          active={isActive}
                          className={cn(
                            'size-4 relative z-10 shrink-0 transition-colors',
                            isActive
                              ? 'text-primary'
                              : 'text-muted-foreground group-hover:text-foreground'
                          )}
                        />
                        <span className="relative z-10 truncate">{item.name}</span>
                      </Link>
                    );
                  })}
                </nav>
              )}
            </div>
          );
        })}
      </div>

      {/* Subtle Footer */}
      <div className="p-3 border-t border-sidebar-border/80 shrink-0 flex items-center justify-between text-xs text-muted-foreground px-4">
        <Link href="/about" className="hover:text-foreground transition-colors">
          About Lumos
        </Link>
        <Link href="/profile" className="hover:text-foreground transition-colors font-medium text-primary">
          Settings
        </Link>
      </div>
    </aside>
  );
}
