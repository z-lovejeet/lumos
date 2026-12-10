import Link from "next/link";
import { headers } from "next/headers";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { cn } from "@/lib/utils";

export default async function CareerLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const currentPath = headersList.get('x-invoke-path') || '';

  const navItems = [
    { name: 'Overview', href: '/career' },
    { name: 'MS Abroad', href: '/career/ms-abroad' },
    { name: 'TUM Planner', href: '/career/tum' },
    { name: 'Internships', href: '/career/internships' },
    { name: 'Projects', href: '/career/projects' },
  ];

  return (
    <div className="flex-1 space-y-5">
      <PageHeader
        title="Career & Future Planning"
        description="Track internships, evaluate graduate readiness, map TUM curriculum requirements, and explore aligned projects."
      />

      <div className="clay-well inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl max-w-full overflow-x-auto">
        {navItems.map(item => {
          const isActive = currentPath === item.href || (item.name === 'Overview' && currentPath === '/career');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                buttonVariants({ variant: isActive ? "default" : "ghost", size: "sm" }),
                "h-8 px-3.5 text-xs shrink-0"
              )}
            >
              {item.name}
            </Link>
          );
        })}
      </div>

      <div>
        {children}
      </div>
    </div>
  );
}
