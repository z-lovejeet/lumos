import Image from 'next/image';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'size-9 rounded-xl',
  md: 'size-10 rounded-xl',
  lg: 'size-12 rounded-2xl',
} as const;

const PIXEL_SIZES = {
  sm: 36,
  md: 40,
  lg: 48,
} as const;

export function BrandLogo({ size = 'md', className }: BrandLogoProps) {
  const px = PIXEL_SIZES[size];
  return (
    <span
      className={cn(
        'clay-surface inline-flex shrink-0 items-center justify-center overflow-hidden bg-[#E8E3D6]',
        SIZE_CLASSES[size],
        className
      )}
    >
      <Image
        src="/logo.png"
        alt="Lumos logo"
        width={px}
        height={px}
        priority
        className="size-full object-cover"
      />
    </span>
  );
}
