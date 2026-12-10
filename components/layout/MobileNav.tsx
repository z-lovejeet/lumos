'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GraduationCap, List } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { NAV_GROUPS } from '@/lib/design/navigation';
import { NavIcon } from './NavIcon';

export function MobileNav() {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="shrink-0 md:hidden rounded-xl"
          >
            <List className="size-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        }
      />
      <SheetContent
        side="left"
        className="flex flex-col w-[300px] sm:w-[340px] p-5 bg-sidebar border-r border-sidebar-border"
      >
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <div className="mb-4 flex items-center gap-3 pb-4 border-b border-sidebar-border">
          <span className="clay-surface flex size-10 items-center justify-center rounded-xl text-primary">
            <GraduationCap weight="duotone" className="size-5" />
          </span>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-foreground">
              Lumos
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              Academic Studio
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto space-y-5 pr-1 pb-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.id} className="space-y-1.5">
              <div className="px-2.5 text-xs font-semibold text-muted-foreground">
                {group.label}
              </div>
              <div className="space-y-0.5">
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
                      onClick={() => setOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
                        isActive
                          ? 'clay-surface text-foreground font-semibold'
                          : 'text-muted-foreground font-medium hover:bg-sidebar-accent hover:text-foreground'
                      )}
                    >
                      <NavIcon
                        iconKey={item.iconKey}
                        active={isActive}
                        className={cn(
                          'size-4 shrink-0',
                          isActive ? 'text-primary' : 'text-muted-foreground'
                        )}
                      />
                      <span className="truncate">{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
