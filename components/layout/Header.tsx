import { Suspense } from 'react';
import Link from 'next/link';
import { SignOut, UserCircle } from '@phosphor-icons/react/ssr';
import { getAuthUser } from '@/lib/supabase/server';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MobileNav } from './MobileNav';
import { HeaderBreadcrumb, QuickJumpPalette } from './QuickJumpPalette';

async function HeaderUserMenu() {
  const user = await getAuthUser();

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.substring(0, 2).toUpperCase()
    : user?.email?.substring(0, 2).toUpperCase() || 'U';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={buttonVariants({
          variant: 'outline',
          size: 'icon',
          className: 'rounded-xl size-9 p-0',
        })}
      >
        <Avatar className="size-8 rounded-lg">
          <AvatarImage src={user?.user_metadata?.avatar_url} />
          <AvatarFallback className="rounded-lg bg-accent text-accent-foreground text-xs font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="sr-only">Toggle user menu</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <Link href="/profile">
            <DropdownMenuItem className="cursor-pointer gap-2">
              <UserCircle className="size-4" />
              Profile & Baseline
            </DropdownMenuItem>
          </Link>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <form action="/auth/signout" method="post">
          <button className="w-full text-left" type="submit">
            <DropdownMenuItem variant="destructive" className="cursor-pointer gap-2">
              <SignOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </button>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 md:left-64 lg:left-72 z-30 flex h-16 items-center gap-3 border-b border-border/80 bg-background/90 backdrop-blur-md px-4 sm:px-6">
      <MobileNav />

      <div className="flex-1 min-w-0">
        <HeaderBreadcrumb />
      </div>

      <div className="flex items-center gap-2.5">
        <div className="hidden sm:block">
          <QuickJumpPalette />
        </div>
        <ThemeToggle />

        <Suspense fallback={<Skeleton className="size-9 rounded-xl" />}>
          <HeaderUserMenu />
        </Suspense>
      </div>
    </header>
  );
}
