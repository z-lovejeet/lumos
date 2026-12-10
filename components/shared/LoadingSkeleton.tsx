import { Skeleton } from "@/components/ui/skeleton";

interface LoadingSkeletonProps {
  type?: 'card' | 'table' | 'detail' | 'list';
  count?: number;
}

export function LoadingSkeleton({ type = 'card', count = 1 }: LoadingSkeletonProps) {
  const renderItem = (index: number) => {
    switch (type) {
      case 'card':
        return (
          <div key={index} className="clay-surface flex flex-col space-y-3 p-5 rounded-[1.25rem]">
            <Skeleton className="h-36 w-full rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-1/2 rounded-lg" />
            </div>
          </div>
        );
      case 'table':
        return (
          <div key={index} className="flex items-center space-x-4 py-3.5">
            <Skeleton className="size-10 rounded-xl" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-56 rounded-lg" />
              <Skeleton className="h-3.5 w-40 rounded-lg" />
            </div>
          </div>
        );
      case 'detail':
        return (
          <div key={index} className="space-y-6">
            <Skeleton className="h-10 w-1/3 rounded-xl" />
            <Skeleton className="h-4 w-1/4 rounded-lg" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
              <Skeleton className="h-32 w-full rounded-[1.25rem]" />
              <Skeleton className="h-32 w-full rounded-[1.25rem]" />
              <Skeleton className="h-32 w-full rounded-[1.25rem]" />
            </div>
          </div>
        );
      case 'list':
      default:
        return (
          <div key={index} className="space-y-2.5 mb-5">
            <Skeleton className="h-5 w-52 rounded-lg" />
            <Skeleton className="h-4 w-full rounded-lg" />
            <Skeleton className="h-4 w-5/6 rounded-lg" />
          </div>
        );
    }
  };

  return (
    <div className={type === 'card' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : ''}>
      {Array.from({ length: count }).map((_, i) => renderItem(i))}
    </div>
  );
}
