import type { ComponentType } from 'react';
import type { IconProps } from '@phosphor-icons/react';
import { Button, buttonVariants } from '@/components/ui/button';
import Link from 'next/link';

interface EmptyStateProps {
  icon: ComponentType<IconProps>;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  actionOnClick?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  actionOnClick,
}: EmptyStateProps) {
  return (
    <div className="clay-surface flex flex-col items-center justify-center py-14 px-6 text-center rounded-3xl">
      <div className="clay-well p-4 rounded-2xl mb-4 text-primary">
        <Icon weight="duotone" className="size-8" />
      </div>
      <h3 className="text-xl font-semibold tracking-tight text-foreground mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6 leading-relaxed">
        {description}
      </p>

      {actionLabel &&
        (actionHref ? (
          <Link href={actionHref} className={buttonVariants({ size: 'lg' })}>
            {actionLabel}
          </Link>
        ) : (
          <Button size="lg" onClick={actionOnClick}>
            {actionLabel}
          </Button>
        ))}
    </div>
  );
}
