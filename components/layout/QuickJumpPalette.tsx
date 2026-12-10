'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CaretRight, Command, MagnifyingGlass } from '@phosphor-icons/react';
import {
  ALL_NAV_ITEMS,
  NAV_GROUPS,
  findNavItemByPath,
} from '@/lib/design/navigation';
import { NavIcon } from './NavIcon';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export function HeaderBreadcrumb() {
  const pathname = usePathname();
  const match = findNavItemByPath(pathname);

  if (!match) {
    return (
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <span>Lumos Studio</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-sm min-w-0">
      <span className="hidden sm:inline text-muted-foreground font-medium truncate">
        {match.group.label}
      </span>
      <CaretRight className="hidden sm:inline size-3.5 text-muted-foreground/70 shrink-0" />
      <span className="font-semibold text-foreground truncate">
        {match.item.name}
      </span>
    </div>
  );
}

export function QuickJumpPalette({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return ALL_NAV_ITEMS;
    return ALL_NAV_ITEMS.filter((item) => {
      const haystack = [
        item.name,
        item.description,
        item.href,
        ...(item.keywords ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [query]);

  const safeActiveIndex =
    filteredItems.length === 0
      ? 0
      : Math.min(activeIndex, filteredItems.length - 1);

  const navigateTo = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setQuery('');
          setActiveIndex(0);
          setOpen(true);
        }}
        className={cn(
          'clay-well inline-flex items-center justify-between gap-2 rounded-full text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          compact ? 'h-9 w-full px-3.5' : 'h-9 px-3.5 w-44 sm:w-56 md:w-64'
        )}
        aria-label="Open quick jump navigation"
      >
        <span className="inline-flex items-center gap-2 truncate">
          <MagnifyingGlass className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">Quick jump...</span>
        </span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-full bg-card px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground border border-border">
          <Command className="size-2.5" />K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg p-0 overflow-hidden gap-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Quick Jump Navigation</DialogTitle>
            <DialogDescription>
              Search and jump directly to any Lumos workspace page.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2.5 border-b border-border px-4 py-3 bg-card">
            <MagnifyingGlass className="size-4 text-primary shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActiveIndex((prev) =>
                    filteredItems.length === 0
                      ? 0
                      : (prev + 1) % filteredItems.length
                  );
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActiveIndex((prev) =>
                    filteredItems.length === 0
                      ? 0
                      : (prev - 1 + filteredItems.length) % filteredItems.length
                  );
                } else if (e.key === 'Enter' && filteredItems[safeActiveIndex]) {
                  e.preventDefault();
                  navigateTo(filteredItems[safeActiveIndex].href);
                }
              }}
              placeholder="Jump to dashboard, marks, attendance, predictions..."
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
            />
          </div>

          <div className="max-h-80 overflow-y-auto p-2 space-y-3 bg-background/50">
            {filteredItems.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No routes matched &ldquo;{query}&rdquo;.
              </div>
            ) : query.trim() ? (
              <div className="space-y-1">
                {filteredItems.map((item, index) => {
                  const isCurrent =
                    pathname === item.href ||
                    pathname?.startsWith(`${item.href}/`);
                  const isHighlighted = index === safeActiveIndex;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => navigateTo(item.href)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={cn(
                        'w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors',
                        isHighlighted
                          ? 'bg-accent text-accent-foreground'
                          : 'hover:bg-muted/70'
                      )}
                    >
                      <div className="flex size-8 items-center justify-center rounded-lg bg-card border border-border shrink-0">
                        <NavIcon
                          iconKey={item.iconKey}
                          active={isCurrent || isHighlighted}
                          className="size-4 text-primary"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-foreground truncate">
                          {item.name}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {item.description}
                        </div>
                      </div>
                      {isCurrent && (
                        <span className="text-[11px] font-medium text-primary shrink-0">
                          Current
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              NAV_GROUPS.map((group) => (
                <div key={group.id} className="space-y-1">
                  <div className="px-2.5 pt-1 text-[11px] font-semibold text-muted-foreground">
                    {group.label}
                  </div>
                  {group.items.map((item) => {
                    const isCurrent =
                      pathname === item.href ||
                      pathname?.startsWith(`${item.href}/`);
                    const itemIndex = filteredItems.findIndex(
                      (candidate) => candidate.href === item.href
                    );
                    const isHighlighted = itemIndex === safeActiveIndex;
                    return (
                      <button
                        key={item.href}
                        type="button"
                        onClick={() => navigateTo(item.href)}
                        onMouseEnter={() => setActiveIndex(itemIndex)}
                        className={cn(
                          'w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors',
                          isHighlighted
                            ? 'bg-accent text-accent-foreground'
                            : 'hover:bg-muted/70'
                        )}
                      >
                        <div className="flex size-8 items-center justify-center rounded-lg bg-card border border-border shrink-0">
                          <NavIcon
                            iconKey={item.iconKey}
                            active={isCurrent || isHighlighted}
                            className="size-4 text-primary"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-foreground truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">
                            {item.description}
                          </div>
                        </div>
                        {isCurrent && (
                          <span className="text-[11px] font-medium text-primary shrink-0">
                            Current
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
