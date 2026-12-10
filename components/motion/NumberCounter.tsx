'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';

const emptySubscribe = () => () => {};

interface NumberCounterProps {
  value: number;
  decimals?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export function NumberCounter({
  value,
  decimals = 0,
  className,
  prefix = '',
  suffix = '',
}: NumberCounterProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const spring = useSpring(0, { stiffness: 120, damping: 24, mass: 0.8 });
  const display = useTransform(spring, (current) => {
    return prefix + current.toFixed(decimals) + suffix;
  });

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  if (!mounted) {
    return (
      <span className={cn('tabular-nums font-mono', className)}>
        {prefix}
        {(0).toFixed(decimals)}
        {suffix}
      </span>
    );
  }

  return (
    <motion.span className={cn('tabular-nums font-mono', className)}>
      {display}
    </motion.span>
  );
}
