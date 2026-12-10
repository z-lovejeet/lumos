'use client';

import { motion } from 'framer-motion';
import { claySpring, staggerItemVariants } from '@/lib/animations/variants';

export function AnimatedCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={staggerItemVariants}
      className={className}
      whileHover={{ y: -2 }}
      transition={claySpring}
    >
      {children}
    </motion.div>
  );
}
